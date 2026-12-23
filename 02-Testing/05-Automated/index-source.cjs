// Run after editing a test file. Only line ranges and file fingerprints are retained.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const root=require('../Run/settings.cjs').selected(),ts=require(path.join(root,'node_modules/typescript'))
const index={},files=new Map()
for(const r of require('./catalog.cjs').filter(r=>!r.planned)){
 const sourceFile=path.resolve(r.name?root:path.join(__dirname,'..'),r.file)
 if(!files.has(sourceFile)){
  const text=fs.readFileSync(sourceFile,'utf8').replace(/\r\n/g,'\n')
  const tree=ts.createSourceFile(r.file,text,ts.ScriptTarget.Latest,true)
  const imports=tree.statements.filter(ts.isImportDeclaration).map(n=>[n.getStart(),n.end])
  const matches=[]
  function collect(node){
   if(ts.isCallExpression(node)&&['test','it'].includes(node.expression.getText())&&node.arguments[0]?.text)
    matches.push({title:node.arguments[0].text,node:node.parent})
   ts.forEachChild(node,collect)
  }
  collect(tree)
  files.set(sourceFile,{tree,text,imports,matches,hash:crypto.createHash('sha256').update(text).digest('hex')})
 }
 const {tree,text,imports,matches,hash}=files.get(sourceFile)
 let start,end,header=imports
 if(r.env==='Live'){
  const find=s=>{const at=text.indexOf(s);if(at===-1)throw Error(s);return at}
  const a=['',"if(r.id==='F01')","if(r.id==='F02')","if(r.id==='F03')","step='Verify repository list'","if(r.id==='F05')","if(r.id==='F06')","step='Verify operations'","if(r.id==='F08')"]
  const k=Number(r.id.slice(1))
  start=find(a[k])
  end=k===4||k===7?text.indexOf('\n',start):text.indexOf('\n }',start)+3
  if(k===5||k===6)header=[[find(a[4]),text.indexOf('\n',find(a[4]))]]
  if(k===8)end=text.indexOf('\n }else if(role',start)+3
 }else{
  const rows=matches.filter(m=>r.name?(r.name===m.title||r.name.endsWith(' '+m.title)):m.title===r.assertionName)
  if(rows.length!==1){console.error(r.id,rows.length,matches.map(x=>x.title.slice(0,20)));process.exitCode=1;continue}
  const node=rows[0].node
  start=node.getStart();end=node.end
  if(r.test){header=[[0,text.indexOf('\n\n')]];start=text.lastIndexOf('// '+r.id,start)}
 }
 if(!(end>start&&start>=0))throw Error(r.id)
 index[r.id]={hash,start,end,header,line:tree.getLineAndCharacterOfPosition(start).line+1}
}
if(!process.exitCode)fs.writeFileSync(path.join(__dirname,'source-index.json'),JSON.stringify(index,null,2))
console.log(Object.keys(index).length+' test blocks')
