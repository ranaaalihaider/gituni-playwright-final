const cp = require('node:child_process')
const path = require('node:path')
function invoke(action, input) {
 const r = cp.spawnSync(path.join(process.env.SystemRoot,'System32/WindowsPowerShell/v1.0/powershell.exe'),
   ['-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',path.join(__dirname,'accounts.ps1'),action],
   {windowsHide:true,encoding:'utf8',input,timeout:15000})
 if(r.status!==0) throw Error('Cannot access saved accounts in this Windows profile.')
 return r.stdout.trim()
}
function read(){
 const data=invoke('read')
 return data==='{}'?{}:JSON.parse(Buffer.from(data,'base64').toString('utf8'))
}
function save(accounts){invoke('write',Buffer.from(JSON.stringify(accounts)).toString('base64'))}
function clear(){invoke('clear')}
module.exports={read,save,clear}
