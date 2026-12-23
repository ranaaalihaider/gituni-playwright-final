const graph=(...args)=>require(require('node:path').join(process.cwd(),'services/worker/src/metrics/graph-metrics.ts')).computeImportGraphMetrics(...args)
const high=(...args)=>require(require('node:path').join(process.cwd(),'services/worker/src/quality/evaluate.ts')).scoreHigherIsBetter(...args)
const low=(...args)=>require(require('node:path').join(process.cwd(),'services/worker/src/quality/evaluate.ts')).scoreLowerIsBetter(...args)
const validate=(...args)=>require(require('node:path').join(process.cwd(),'services/worker/src/graph/validate-and-export.ts')).validateGraphIntegrity(...args)
const analyzeLocalDirectory=(...args)=>require(require('node:path').join(process.cwd(),'services/worker/src/analysis/run-static-analysis.ts')).analyzeLocalDirectory(...args)
let fixture
module.exports=add=>{
 const file='05-Automated/extended.cjs',runner='Node assertions'
 for(const [i,s,title,links,count] of [
 [10,'Positive','Count two independent cycles',['ab','ba','cd','dc'],2],
 [11,'Boundary','Detect a self import',['aa'],1],
 [12,'Negative','Avoid a false cycle in a diamond',['ab','ac','bd','cd'],0],
 [13,'Exception','Keep a valid cycle despite an unknown target',['ab','ba','cx'],1]]){
 add('Unit','U'+i,'FR5.6',s,title,'Four files a–d. Directed imports '+links.map(x=>x.split('').join(' → ')).join(', '),count,{file,runner,test:()=>graph({nodes:[...'abcd'],entryPoints:['a'],folderByFile:new Map(),edges:links.map(([source,target])=>({source,target,line:1,isTypeOnly:false,isDynamic:false}))}).cycles.length})
 }
 for(const [i,s,name,v,expected] of [[12,'Positive','Check symmetric midpoint',50,[50,50]],[13,'Negative','Clamp below the supported range',-1,[100,0]],[14,'Boundary','Clamp at the upper endpoint',100,[0,100]],[15,'Exception','Suppress non-finite input',-Infinity,[0,0]]])
 add('Business rules','B'+i,'Scorecard',s,name,'Lower and higher scoring functions, bounds 0–100, value '+v,expected,{file,runner,test:()=>[low(v,0,100),high(v,100,0)]})
 for(const [id,s,name,change,result] of [
 ['I08','Negative','Reject a repeated edge with a new ID',g=>g.edges.push({...g.edges[0],id:'extra'}),'Duplicate edge merge key'],
 ['I09','Boundary','Reject fractional link weights',g=>g.edges[0].weight=1.5,'Invalid edge weight'],
 ['I10','Exception','Reject a nonfinite repository feature',g=>g.repoVector.file_count=NaN,'Invalid repo_vector feature file_count'],
 ['I11','Positive','Validate after reversing export order',g=>{g.nodes.reverse();g.edges.reverse()},'Accepted']])
 add('Integration',id,'FR6.1',s,name,'f18-relationships → parser → graph validator. '+name,result,{file,runner,test:()=>{
 fixture??=analyzeLocalDirectory(require('path').resolve(process.cwd(),'fixtures/f18-relationships')).dependencyGraph
 const g=structuredClone(fixture);change(g)
 try{validate(g);return 'Accepted'}catch(e){if(e.code!=='GRAPH_INVALID')throw e;return e.message.split(':')[0].split(' on ')[0]}
 }})
}

