const analyzeLocalDirectory=(...args)=>require(require('node:path').join(process.cwd(),'services/worker/src/analysis/run-static-analysis.ts')).analyzeLocalDirectory(...args)
const validateGraphIntegrity=(...args)=>require(require('node:path').join(process.cwd(),'services/worker/src/graph/validate-and-export.ts')).validateGraphIntegrity(...args)
const {gunzipSync}=require('node:zlib')
const fixture=n=>analyzeLocalDirectory(require('path').resolve(process.cwd(),'fixtures',n))
let cache
function load(){return structuredClone(cache??=fixture('f18-relationships').dependencyGraph)}
function validate(change){
 const g=load();change(g)
 try{validateGraphIntegrity(g);return 'Accepted'}catch(e){if(e.code!=='GRAPH_INVALID')throw e;return e.message.split(':')[0].split(' on ')[0]}
}
module.exports=[
 ['I01','FR5.6','Positive','Match cycle finding to the actual files','Parser → runtime graph → SM-CYCLE evidence in f03-cycles',['src/a.ts','src/b.ts'],()=>fixture('f03-cycles').findings.find(f=>f.rule_id==='SM-CYCLE').evidence.cycle],
 ['I02','FR6.1','Positive','Validate the analysis bundle','f18-relationships → graph → integrity checks','Accepted',()=>validate(()=>{})],
 ['I03','FR6.1','Negative','Reject duplicate graph nodes','Repeat the first node in f18-relationships','Duplicate node id',()=>validate(g=>g.nodes.push(g.nodes[0]))],
 ['I04','FR6.1','Boundary','Enforce minimum edge weight','Set the first weight to zero','Invalid edge weight',()=>validate(g=>g.edges[0].weight=0)],
 ['I05','FR6.1','Exception','Reject missing endpoint during import','Replace target with an absent file ID','Dangling edge endpoint',()=>validate(g=>g.edges[0].target_id='absent.ts')],
 ['I06','FR6.1','Boundary','Allow the minimum legal weight','Set the first weight to one','Accepted',()=>validate(g=>g.edges[0].weight=1)],
 ['I07','FR6.1','Positive','Read back compressed worker export','Graph → gzip → normalized rows, widths and finite values',[89,55,true,true],()=>{const d=JSON.parse(gunzipSync(load().gnnExportGzip));return [d.feature_names.length,d.repo_vector.length,d.node_ids.length>0&&d.node_ids.length===d.x_norm.length,d.x_norm.every(r=>r.length===89&&r.every(Number.isFinite))]}]
]
