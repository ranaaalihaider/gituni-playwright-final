const fs=require('fs'),http=require('http'),path=require('path'),cp=require('child_process'),crypto=require('crypto')
const base=path.resolve(__dirname,'..'),reports=path.join(base,'Reports'),cases=require('../05-Automated/catalog.cjs')
const port=41779,host='127.0.0.1:'+port,url='http://'+host,token=crypto.randomUUID()
const settings=require('./settings.cjs')
const sheet=require('../05-Automated/worksheet.cjs')
for(const c of cases)c.sheet=sheet(c)
let overlay,active,worker,stop=false,closing=false
function stopWorker(){
 const child=worker
 if(!child)return Promise.resolve()
 stop=true
 return new Promise((resolve,reject)=>{
  const done=()=>{clearTimeout(timer);resolve()}
  const timer=setTimeout(()=>{child.off('exit',done);stop=false;reject(Error('Could not stop the active run. Please try again.'))},12000)
  child.once('exit',done)
  if(child.cancel)return child.cancel()
  cp.execFile('taskkill.exe',['/pid',String(child.pid),'/t','/f'],{windowsHide:true,timeout:10000},()=>{})
 })
}
fs.mkdirSync(reports,{recursive:true})
const report=require('./report.cjs')
const session=process.argv.find(x=>/^--resume=session-\d+$/.test(x))?.slice(9)||'session-'+Date.now()
const sessionPath=path.join(reports,session+'.json')
const sessionRuns=fs.existsSync(sessionPath)?JSON.parse(fs.readFileSync(sessionPath,'utf8')):[]
function sessions(h){
 const known=new Set(h)
 const out={}
 for(const f of fs.readdirSync(reports).filter(f=>/^session-\d+\.json$/.test(f)).sort().reverse()){
  const ids=JSON.parse(fs.readFileSync(path.join(reports,f),'utf8'))
  const valid=ids.filter(id=>known.has(id))
  if(valid.length)out[f.slice(0,-5)]=valid
 }
 return out
}
const file=id=>path.join(reports,id,'run.json')
const history=()=>fs.readdirSync(reports).filter(x=>/^run-\d+$/.test(x)&&fs.existsSync(file(x))).sort().reverse()
const load=id=>JSON.parse(fs.readFileSync(file(id)))
const key=p=>p?crypto.createHash('sha256').update(p.toLowerCase()).digest('hex').slice(0,16):'live'
const same=(record,project)=>record.projectKey?record.projectKey===key(project):project===path.resolve(base,'../Gituni')
const persist=()=>fs.writeFileSync(file(active.folder),JSON.stringify(active,null,2))
function launch(ids,opts,project,terminal){
 const folder='run-'+Date.now()
 fs.mkdirSync(path.join(reports,folder))
 stop=false
 active={folder,terminal,projectKey:key(project),time:new Date().toISOString(),finished:false,log:[],items:cases.filter(r=>ids.includes(r.id)).map(({id,title,env,type,module,fr,input,expected,scenario})=>({id,title,env,type,module,fr,input,expected,scenario,status:'Queued',actual:''}))}
 persist()
 sessionRuns.push(folder)
 fs.writeFileSync(sessionPath,JSON.stringify(sessionRuns))
 worker=terminal?require('./terminal.cjs')():cp.fork(path.join(base,'05-Automated/run.cjs'),[],{windowsHide:true})
 worker.on('message',v=>{
 if(v.error)active.log.push(v.error)
 else{
 let item=active.items.find(x=>x.id===v.id)
 if(!item)return
 Object.assign(item,v);active.log.push(v.id+'  '+v.status+'  '+v.actual)
 }
 persist()
 })
 worker.once('exit',()=>{
 for(const i of active.items)if(['Running','Queued'].includes(i.status)){i.status=stop?'Skipped':'Blocked';i.actual=stop?'Stopped by operator':active.log.at(-1)||'Runner unavailable'}
 active.finished=true;active.ended=new Date().toISOString();active.video=fs.existsSync(path.join(reports,folder,'Guest.webm'));persist();worker=null
 })
 worker.send({ids,opts,folder,project})
}
const server=http.createServer(async(q,s)=>{
 s.setHeader('Cache-Control','no-store');s.setHeader('X-Frame-Options','DENY');s.setHeader('X-Content-Type-Options','nosniff')
 const send=(x,code=200,type='application/json')=>{s.writeHead(code,{'Content-Type':type});s.end(type==='application/json'?JSON.stringify(x):x)}
 if(q.headers.host!==host||q.headers.origin&&q.headers.origin!==url)return send({},403)
 try{
 let u=new URL(q.url,url),p=u.pathname,id=u.searchParams.get('id')
 if(q.method==='GET'&&p==='/')return send(fs.readFileSync(path.join(__dirname,'index.html'),'utf8').replace('__TOKEN__',token),200,'text/html; charset=utf-8')
 if(q.method==='GET'&&['/sheet.js','/sheet.css'].includes(p))return send(fs.readFileSync(path.join(__dirname,p.slice(1))),200,p.endsWith('.css')?'text/css':'application/javascript')
 if(p==='/settings'&&q.method==='GET')return send(settings.check(settings.selected(),cases))
 if(p==='/catalog'){
 const latest={},h=history()
 const current=settings.selected()
 for(const folder of h){const record=load(folder)
 for(const item of record.items)if((item.env==='Live'||same(record,current))&&!latest[item.id]&&!['Running','Queued'].includes(item.status))latest[item.id]={...item,folder}}
 return send({cases,history:h,latest,session,sessions:sessions(h)})
 }
 if(p==='/status')return send(id&&history().includes(id)?load(id):active||null)
 if(p==='/media'&&history().includes(id)){
 const n=u.searchParams.get('name')
 if(/^(F\d\d\.png|Guest\.webm)$/.test(n)){s.writeHead(200,{'Content-Type':n.endsWith('png')?'image/png':'video/webm'});fs.createReadStream(path.join(reports,id,n)).on('error',()=>s.end()).pipe(s);return}
 }
 if(q.method!=='POST'||q.headers['x-run-token']!==token||q.headers.origin!==url)return send({},403)
 if(closing)return send({error:'Dashboard is closing.'},409)
 if(p==='/source'){
  const row=cases.find(r=>r.id===id&&!r.planned)
  if(!row)return send({error:'No executable case for this ID.'},404)
  return send(require('./source.cjs')(row,settings.selected()))
 }
 if(p==='/report'){
  const h=history()
  const selected=id||session
  const ids=h.includes(selected)?[selected]:sessions(h)[selected]
  if(!Array.isArray(ids)||!ids.length)return send({error:'Select a saved run or start a new session.'},400)
  const records=ids.map(load)
  if(records.some(r=>!r.finished))return send({error:'Wait for the run to finish or stop it before exporting.'},409)
  const pdf=u.searchParams.get('format')==='pdf'
  let bytes
  try{bytes=pdf?await report.pdf(records):report.csv(records)}
  catch{return send({error:'Export unavailable. Check Microsoft Edge and Playwright for PDF export.'},500)}
  s.setHeader('Content-Disposition','attachment; filename="GitUni-'+selected+(pdf?'.pdf':'.csv')+'"')
  s.writeHead(200,{'Content-Type':pdf?'application/pdf':'text/csv; charset=utf-8'})
  return s.end(bytes)
 }
 if(p==='/shutdown'){
  closing=true
  try{
   await stopWorker()
   if(overlay&&overlay.exitCode===null)overlay.kill()
   s.setHeader('Connection','close')
   s.once('finish',()=>{
    server.close(()=>process.exit(0))
    setTimeout(()=>process.exit(0),1500).unref()
   })
   return send({closed:true})
  }catch(e){closing=false;return send({error:'Unable to close the test runner. Try again.'},500)}
 }
 if(p==='/accounts'){
  const vault=require('../06-Tools/accounts.cjs')
  let raw='';q.setEncoding('utf8')
  for await(const chunk of q){raw+=chunk;if(raw.length>8192)return send({error:'Account input too long.'},400)}
  const {action,accounts}=JSON.parse(raw)
  try{
   if(action==='clear'){vault.clear();return send({})}
   const saved=vault.read()
   if(action==='save'){
    let changed=false
    for(const role of ['user','admin']){
     const a=accounts?.[role]
     if(!a)continue
     if(typeof a.email!=='string'||!/^\S+@\S+\.\S+$/.test(a.email.trim())||typeof a.password!=='string'||!a.password)return send({error:'Enter both email and password for '+role+'.'},400)
     saved[role]={email:a.email.trim(),password:a.password};changed=true
    }
    if(!changed)return send({error:'Enter a new account first.'},400)
    vault.save(saved)
   }
   return send({user:saved.user?.email,admin:saved.admin?.email})
  }catch{return send({error:'Cannot access saved accounts for this Windows profile.'},500)}
 }
 if(p==='/overlay'){
 if(!overlay){overlay=cp.spawn(path.join(__dirname,'Progress.exe'),[],{stdio:'ignore'})
 overlay.on('error',()=>{overlay=null});overlay.on('exit',()=>{overlay=null})}
 return send({ok:true})
 }
 if(p==='/stop'&&worker){await stopWorker();return send({})}
 if(p==='/browse')return send(await settings.browse())
 if(p!=='/run'&&p!=='/settings'&&p!=='/validate'||worker)return send({error:'A run is already active.'},409)
 let raw='';q.setEncoding('utf8');for await(const a of q){raw+=a;if(raw.length>16000)return send({},413)}
 if(closing||worker)return send({error:"Runner unavailable."},409)
 let {ids,opts,project,terminal}=JSON.parse(raw)
 if(p==='/settings'||p==='/validate'){
 if(typeof project!=='string')return send({error:'Missing folder selection.'},400)
 const info=settings.check(project,cases)
 if(p==='/settings'){
 if(info.project&&!info.ready)return send(info,400)
 try{settings.save(info.project)}catch{return send({error:'Cannot write Testing/06-Tools/settings.local.json.'},500)}
 info.saved=true;active=null
 }
 return send(info)
 }
 if(!Array.isArray(ids)||!ids.length||ids.some(i=>!cases.some(c=>c.id===i)))return send({},400)
 const chosen=cases.filter(r=>ids.includes(r.id))
 if(chosen.some(r=>r.planned)||new Set(chosen.map(r=>r.env)).size!==1)return send({error:'Choose one executable environment.'},400)
 let local=''
 if(chosen[0].env==='Local'){
 const state=settings.check(settings.selected(),cases)
 if(!state.ready)return send({error:'Local source unavailable. Choose Settings to validate the project folder.'},400)
 if(project!==state.project)return send({error:'Project changed. Refresh before running local tests.'},409)
 local=state.project
 }
 if(terminal===true&&ids.length!==1)return send({error:'Select one test case.'},400)
 launch(ids,opts,local,terminal===true);return send(active)
 }catch{if(!s.headersSent)send({error:'Request could not be processed.'},400)}
})
server.on('error',e=>{if(e.code==='EADDRINUSE'&&process.argv.includes('--open')){cp.spawn('explorer.exe',[url],{windowsHide:true})}else{console.error(e.message);process.exitCode=1}})
if(history().length){
 const prev=load(history()[0])
 if(prev.finished&&(prev.items.every(i=>i.env==='Live')||same(prev,settings.selected())))active=prev
}
server.listen(port,'127.0.0.1',()=>{console.log('GitUni test dashboard '+url);if(process.argv.includes('--open'))cp.spawn('explorer.exe',[url],{windowsHide:true})})

