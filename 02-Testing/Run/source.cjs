const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const index=require('../05-Automated/source-index.json')
module.exports=function source(row,project){
 const ref=index[row.id]
 if(!ref||row.planned)return {error:'No automated implementation.'}
 if(row.name&&!project)return {error:'Select the GitUni project in Settings to view its source.'}
 try{
  const root=fs.realpathSync(row.name?project:path.join(__dirname,'..'))
  const file=fs.realpathSync(path.resolve(root,row.file))
  if(!file.startsWith(root+path.sep)||fs.statSync(file).size>2000000)throw Error()
  const text=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')
  if(crypto.createHash('sha256').update(text).digest('hex')!==ref.hash)
   return {error:'The test file changed. Verify its test names and run node 05-Automated/index-source.cjs from 02-Testing, then restart the dashboard.'}
  const block=text.slice(ref.start,ref.end)
  const pad=text.slice(text.lastIndexOf('\n',ref.start)+1,ref.start).match(/^\s*/)[0]
  const dedent=block.split('\n').map(l=>pad&&l.startsWith(pad)?l.slice(pad.length):l).join('\n')
  const imports=ref.header.map(([a,b])=>text.slice(a,b)).join('\n')
  return {line:ref.line,code:(imports?imports+'\n\n':'')+dedent}
 }catch{return {error:'The selected test source is unavailable. Check the project folder and test files.'}}
}
