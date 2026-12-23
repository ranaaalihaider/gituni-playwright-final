// Standalone usage from Run: node case.cjs U01
const path=require('node:path'),cp=require('node:child_process'),net=require('node:net')
const readline=require('node:readline'),fs=require('node:fs')
const cases=require('../05-Automated/catalog.cjs'),settings=require('./settings.cjs')
const id=process.argv[2]?.toUpperCase(),row=cases.find(c=>c.id===id)
let socket,child,finished=false,stopping=false
if(!row||row.planned){console.error('Supply one executable test ID, e.g. node case.cjs U01');process.exit(2)}
process.title='GitUni   '+id+'   '+row.title
function stop(){
 if(finished||stopping)return
 stopping=true
 if(!child)return process.exit(2)
 if(process.platform==='win32')cp.execFile('taskkill.exe',['/pid',String(child.pid),'/t','/f'],{windowsHide:true},()=>{})
 else child.kill()
}
process.on('SIGINT',stop)
function run(job){
 if(job.ids.length!==1||job.ids[0]!==id||!/^run-\d+$/.test(job.folder))throw Error('Invalid run')
 const resultDir=path.resolve(__dirname,'../Reports',job.folder)
 console.log('\n  GitUni   /   '+row.type+'   /   '+row.env+'\n')
 console.log('  > node case.cjs '+id+'\n\n  '+id+'   '+row.title)
 console.log('  '+row.module+'\n  '+row.fr+'   |   '+row.scenario+'   |   '+row.runner)
 const sheet=require('../05-Automated/worksheet.cjs')(row)
 console.log('\n  Script     '+row.file+'\n  Input      '+sheet.input+'\n  Expected   '+row.expected+'\n')
 if(sheet.meaning)console.log('  Reference  '+sheet.meaning+'\n')
 let result
 const env={...process.env};delete env.GITUNI_PIPE
 child=cp.fork(path.resolve(__dirname,'../05-Automated/run.cjs'),[],{env,windowsHide:true})
 function log(msg){
  if(socket?.writable)socket.write(JSON.stringify(msg)+'\n')
  if(msg.error)console.error('  '+msg.error)
  else if(msg.status==='Running')console.log('  Running    '+msg.actual)
  else{result=msg;console.log('\n  Actual     '+msg.actual+'\n  Status     '+msg.status+'   ('+msg.ms+' ms)')}
 }
 child.on('message',log)
 child.on('error',()=>log({error:'Could not launch test worker.'}))
 child.once('close',()=>{
  finished=true
  if(!result)log({id,status:stopping?'Skipped':'Blocked',actual:stopping?'Stopped by operator':'Worker ended without a result.'})
  if(!socket){
   fs.mkdirSync(resultDir,{recursive:true})
   fs.writeFileSync(path.join(resultDir,'cli-result.json'),JSON.stringify(result,null,2))
  }
  console.log('\n  Evidence   '+resultDir+'\n')
  process.exitCode=result.status==='Passed'?0:result.status==='Failed'?1:2
  if(socket){
   socket.end('{"done":true}\n')
   if(process.stdin.isTTY&&!stopping){
    const prompt=readline.createInterface({input:process.stdin,output:process.stdout})
    prompt.question('  Press Enter to close this terminal.',()=>prompt.close())
   }
  }
 })
 child.send(job)
}
if(process.argv[3]==='--dashboard'){
 socket=net.connect(process.env.GITUNI_PIPE)
 delete process.env.GITUNI_PIPE
 socket.on('error',stop);socket.on('close',stop)
 readline.createInterface({input:socket}).on('line',line=>line==='stop'?stop():run(JSON.parse(line)))
}else{
 const project=row.env==='Local'?settings.selected():''
 if(row.env==='Local'&&!settings.check(project,cases).ready){console.error('Validate the GitUni project in Settings first.');process.exit(2)}
 const opts=row.role&&row.role!=='guest'?{[row.role]:{saved:true}}:{}
 run({ids:[id],project,opts,folder:'run-'+Date.now()})
}
