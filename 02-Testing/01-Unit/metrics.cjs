const loc=(...args)=>require(require('node:path').join(process.cwd(),'services/worker/src/metrics/loc-and-halstead.ts')).computeLocMetrics(...args)
const graph=(...args)=>require(require('node:path').join(process.cwd(),'services/worker/src/metrics/graph-metrics.ts')).computeImportGraphMetrics(...args)
function lines(text){const m=loc(text);return [m.loc,m.sloc,m.commentLines,m.blankLines]}
function edges(list){
 const nodes=['a','b','c']
 const g=graph({nodes,folderByFile:new Map(nodes.map(n=>[n,'src'])),entryPoints:['a'],edges:list.map(([source,target,kind])=>({source,target,isDynamic:kind==='d',isTypeOnly:kind==='t',line:1}))})
 return [g.cycles.length,g.perFile.get('a').fanOut,g.perFile.get('b').fanIn,g.perFile.get('c').depthFromEntry]
}
module.exports=[
 ['U01','FR5.2','Positive','Count physical and executable lines','CRLF comment, blank, statement and terminal newline',[3,1,1,1],()=>lines('// note\r\n\r\nlet a = 1;\r\n')],
 ['U02','FR5.2','Boundary','Empty file counters','Empty string',[0,0,0,0],()=>lines('')],
 ['U03','FR5.2','Negative','Comment-only source','Two comment lines without statements',[2,0,2,0],()=>lines('// a\n// b')],
 ['U04','FR6.1','Positive','Compute reachable depths','a → b → c',[0,1,1,2],()=>edges(['ab','bc'])],
 ['U05','FR6.1','Boundary','Deduplicate repeated imports','a → b twice and isolated c',[0,1,1,null],()=>edges(['ab','ab'])],
 ['U06','FR5.6','Negative','Exclude lazy back edges from runtime cycles','a → b, dynamic b → a',[0,1,1,null],()=>edges(['ab','bad'])],
 ['U07','FR5.6','Positive','Detect runtime loop with an exit','a ↔ b and b → c',[1,1,1,2],()=>edges(['ab','ba','bc'])],
 ['U08','FR6.1','Exception','Ignore missing graph endpoints','a → unknown x, missing y → b',[0,0,0,null],()=>edges(['ax','yb'])],
 ['U09','FR5.6','Boundary','Type-only edge closing a chain','a → b → c with type-only c → a',[0,1,1,2],()=>edges(['ab','bc','cat'])]
]
