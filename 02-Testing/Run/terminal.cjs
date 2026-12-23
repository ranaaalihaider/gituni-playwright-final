// Single-use pipe keeps browser credentials out of arguments, logs and files.
const cp=require('node:child_process'),net=require('node:net'),crypto=require('node:crypto')
const {EventEmitter}=require('node:events')
module.exports=function terminal(){
 const bridge=new EventEmitter()
 bridge.send=job=>{
  const [id]=job.ids
  if(!/^[A-Z]\d\d$/.test(id))throw Error('Invalid case ID')
  const address='\\\\.\\pipe\\gituni-'+crypto.randomUUID()
  let socket,closed=false
  const listener=net.createServer(client=>{
   socket=client
   listener.close()
   clearTimeout(timer)
   let buf=''
   client.setEncoding('utf8')
   client.on('data',part=>{
    buf+=part
    let end
    while((end=buf.indexOf('\n'))>=0){
     let v
     try{v=JSON.parse(buf.slice(0,end))}catch{return finish('Invalid runner output')}
     buf=buf.slice(end+1)
     if(v.done)return finish()
     if(v.id===id||v.error)bridge.emit('message',v)
    }
   })
   client.on('error',()=>finish('Terminal disconnected'))
   client.on('close',()=>finish('Terminal closed before completion'))
   client.write(JSON.stringify(job)+'\n')
  })
  function finish(error){
   if(closed)return
   closed=true
   clearTimeout(timer)
   if(listener.listening)listener.close()
   socket?.end()
   if(error)bridge.emit('message',{error})
   bridge.emit('exit')
  }
  const timer=setTimeout(()=>finish('Terminal did not connect within 25 seconds.'),25000)
  listener.on('error',()=>finish('Cannot open local runner channel'))
  listener.listen(address,()=>{
   if(closed)return listener.close()
   const child=cp.spawn('powershell.exe',['-NoProfile','-NonInteractive','-Command',
    "$ErrorActionPreference='Stop'; Start-Process -FilePath $env:GITUNI_NODE -WorkingDirectory (Get-Location).Path -ArgumentList @('case.cjs',$env:GITUNI_CASE,'--dashboard') -Wait"],
    {cwd:__dirname,windowsHide:true,stdio:'ignore',env:{...process.env,GITUNI_PIPE:address,GITUNI_NODE:process.execPath,GITUNI_CASE:id}})
   bridge.pid=child.pid
   child.on('error',()=>finish('Cannot open Windows terminal'))
   child.once('exit',()=>finish('Terminal closed before completion'))
  })
  bridge.cancel=()=>{if(!socket)finish();else socket.write('stop\n')}
 }
 return bridge
}
