const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
const file=path.resolve(__dirname,'../06-Tools/settings.local.json')
const sibling=['../../01-Gituni','../../Gituni'].map(p=>path.resolve(__dirname,p)).find(p=>fs.existsSync(path.join(p,'package.json')))||''
const exists=(p,dir=false)=>{try{const s=fs.statSync(p);return dir?s.isDirectory():s.isFile()}catch{return false}}
const manifest=p=>{try{return JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''))}catch{return null}}
function selected(){
 if(fs.existsSync(file))return manifest(file)?.project||''
 return sibling&&exists(path.join(sibling,'package.json'))?sibling:''
}
function check(input,cases){
 const project=typeof input==='string'?input.trim().replace(/^"(.+)"$/,'$1'):''
 const checks=[]
 function add(label,issues){checks.push({label,ok:!issues.length,issues})}
 if(project){
 if(!path.isAbsolute(project)||!exists(project,true))add('Folder',['Choose an existing absolute folder path.'])
 else{
 const missing=(files,dir=false)=>files.filter(n=>!exists(path.join(project,n),dir))
 const packages=['package.json','apps/web/package.json','services/worker/package.json']
 add('Workspace manifests',packages.filter(f=>!manifest(path.join(project,f))?.name))
 add('GitUni source',missing(['packages/config/thresholds.yaml','apps/web/jest.config.ts',...['analysis/run-static-analysis','quality/evaluate','metrics/graph-metrics','metrics/loc-and-halstead','graph/validate-and-export'].map(f=>'services/worker/src/'+f+'.ts')]))
 add('Test scripts',missing([...new Set(cases.filter(r=>r.id.startsWith('A')).map(r=>r.file))]))
 add('Test fixtures',missing(['f01-clean-layered','f03-cycles','f05-schemas','f13-barrels','f15-exclusions','f17-smells','f18-relationships','f21-diff-base','f22-diff-head'].map(x=>'fixtures/'+x),true))
 add('Installed dependencies',missing(['node_modules/jest/bin/jest.js','node_modules/typescript/package.json','node_modules/next/package.json','node_modules/ts-jest/package.json']))
 }
 }
 return {project:checks.length&&checks.every(c=>c.ok)?path.resolve(project):project,checks,ready:checks.length>0&&checks.every(c=>c.ok),node:process.version}
}
function save(project){
 const tmp=file+'.'+process.pid+'.tmp'
 fs.writeFileSync(tmp,JSON.stringify({project},null,2));fs.renameSync(tmp,file)
}
let picking=false
function browse(){
 if(picking)return Promise.resolve({error:'A folder picker is already open.'})
 picking=true
 return new Promise(resolve=>cp.execFile(path.join(__dirname,'FolderPicker.exe'),[],{env:{...process.env,GITUNI_PICKER_START:selected()},encoding:'utf8'},(err,out)=>{
 picking=false;resolve(err?{error:'Folder picker unavailable. Paste a full folder path instead.'}:{project:out.trim()})
 }))
}
module.exports={selected,check,save,browse}
