const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..')
let git=''
const cases=require('./catalog.cjs')
const safe=s=>(git?String(s).replaceAll(git,'Gituni'):String(s)).slice(0,300)
const save=(name,data)=>fs.writeFileSync(path.join(out,name),JSON.stringify(data,null,2))
let out
function emit(r,status,actual,ms=0,file){
 const item={id:r.id,status,actual:safe(actual),ms,file}
 if(process.send)process.send(item);else console.log(item.id,status,actual)
}
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
function execute(args,cwd){
 return new Promise((resolve,reject)=>{
 let child=cp.spawn(process.execPath,args,{cwd:path.join(git,cwd),windowsHide:true,timeout:150000,env:{...process.env,NO_COLOR:'1'}})
 let stdout='',stderr=''
 child.stdout.on('data',a=>stdout+=a);child.stderr.on('data',a=>stderr+=a)
 child.on('error',reject);child.on('close',code=>resolve({stdout,stderr,code}))
 })
}
async function run({ids,opts={},folder,project}){
 if(project){git=project;process.chdir(git)}
 out=path.join(root,'Reports',folder);fs.mkdirSync(out,{recursive:true})
 let rows=cases.filter(c=>ids.includes(c.id))
 for(let r of rows.filter(r=>r.test)){
 emit(r,'Running',r.input)
 let t=Date.now()
 try{let actual=r.test();let value=Array.isArray(actual)?JSON.stringify(actual):String(actual)
 emit(r,value===r.expected?'Passed':'Failed',value,Date.now()-t)}
 catch(e){emit(r,'Failed',e.message,Date.now()-t)}
 }
 for(let runner of ['Jest','node:test']){
 const group=rows.filter(r=>r.runner===runner)
 if(!group.length)continue
 for(let r of group)emit(r,'Running',runner+' • '+r.file)
 let jest=runner==='Jest',prefix=jest?'apps/web':'services/worker'
 const files=[...new Set(group.map(r=>r.file.slice(prefix.length+1)))]
 const pattern='(?:'+group.map(r=>escape(r.name)).join('|')+')$'
 const args=jest?['../../node_modules/jest/bin/jest.js','--runInBand','--json','--testNamePattern='+pattern,'--runTestsByPath',...files]:['--test','--test-reporter=tap','--test-name-pattern='+pattern,...files]
 let results=[]
 try{
 const {stdout,code}=await execute(args,prefix)
 if(jest){
 for(const t of JSON.parse(stdout).testResults)for(const a of t.assertionResults)if(a.status!=='pending')results.push({name:a.fullName,file:path.relative(git,t.name).split(path.sep).join('/'),pass:a.status==='passed',ms:a.duration})
 }else{
 for(const m of stdout.matchAll(/^    (ok|not ok) \d+ - (.+)\r?\n\s+---\s+duration_ms: ([\d.]+)/gm))results.push({name:m[2].trim(),pass:m[1]==='ok',ms:Math.ceil(+m[3])})
 }
 save(jest?'jest.json':'worker.json',{code,results})
 for(const r of group){
 let matches=results.filter(x=>x.name===r.name&&(!jest||x.file===r.file))
 let a=matches[0]
 if(matches.length!==1)emit(r,'Blocked','Runner did not return a unique result. Check project dependencies and title.')
 else if(code!==0&&results.every(x=>x.pass))emit(r,'Blocked','Runner exited with '+code)
 else emit(r,a.pass?'Passed':'Failed',(a.pass?'Assertion passed • ':'Assertion failed • ')+r.name,a.ms)
 }
 }catch(e){for(let r of group)emit(r,'Blocked',runner+' output unavailable. Check installed dependencies and version.')}
 }
 const live=rows.filter(r=>r.env==='Live')
 if(live.length)await require('../02-Functional/browser.cjs').run(live,opts,emit,out)
}
process.once('message',async x=>{try{await run(x)}catch(e){process.send({error:(x.project?'Local runner unavailable. Validate your project in Settings. ':'Browser runner unavailable. Check Edge, recorder and Setup.bat. ')+e.name})}finally{process.disconnect()}})
