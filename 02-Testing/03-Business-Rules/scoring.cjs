const low=(...args)=>require(require('node:path').join(process.cwd(),'services/worker/src/quality/evaluate.ts')).scoreLowerIsBetter(...args)
const high=(...args)=>require(require('node:path').join(process.cwd(),'services/worker/src/quality/evaluate.ts')).scoreHigherIsBetter(...args)
module.exports=[
['Positive',15,50],['Boundary',5,100],['Boundary',25,0],['Negative',50,0],['Exception',NaN,0],['Boundary',5.1,100],['Positive',90,50,true],['Boundary',95,100,true],['Boundary',85,0,true],['Exception',Infinity,0,true],['Negative',70,0,true]
].map(([s,x,y,up],i)=>['B'+String(i+1).padStart(2,'0'),'Scorecard',s,up?'Reward higher quality measurements':'Penalize rising debt',x+' with '+(up?'healthy ≥95 and poor ≤85':'healthy ≤5 and poor ≥25'),y,()=>up?high(x,95,85):low(x,5,25)])
