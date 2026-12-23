const baseline=require('../06-Tools/baseline.json'),cases=[]
function add(type,id,fr,scenario,title,input,expected,extra={}){
 let n=Number(fr.match(/^FR(\d+)/)?.[1])
 let module=['','Authentication','Profile','Dashboard','Repositories','Static analysis','Graphs & diagrams','GNN','Explanations','Skills','Comparison','Ranking','Reports','Administration'][n]|| (id.startsWith('B')||/^A2[4-9]$/.test(id)?'Scoring':fr.startsWith('SEC')?'Access & privacy':'Supporting services')
 if(fr==='Guest'||fr==='Repository list')module='Repositories'
 if(['F02','F03','F08'].includes(id))module='Authentication'
 let env=id.startsWith('F')?'Live':'Local'
 let suites=env==='Live'?['Browser','Workflow']:['Regression']
 if(['U01','B01','I01','A32','A41','A56'].includes(id))suites.push('Smoke')
 if(['A01','A02','F03'].includes(id))suites.push('API')
 if(['Graphs & diagrams','Static analysis','Scoring','Comparison'].includes(module))suites.push('Algorithm')
 if(!['Supplementary'].includes(fr))suites.push('Critical')
 cases.push({type,id,fr,scenario,title,input,expected:String(Array.isArray(expected)?JSON.stringify(expected):expected),module,env,suites,...extra})
}
baseline.Automation.forEach(([fr,runner,name,file,,id],i)=>{
 const [, ,title,input,expected]=baseline['Automated cases'][i],k=i+1
 let type=[1,2,9,13,14,16,18,19,20,51,52,55,57,58,60,63,64,65,66,67].includes(k)?'Integration':[3,7,21,22,24,25,26,27,28,29,36,38,46].includes(k)?'Business rules':'Unit'
 let scenario=[5,8,30,40,43,45,48,49,50,58,65].includes(k)?'Exception':[11,12,15,24,27,28,29,31,34,38,53].includes(k)?'Boundary':[1,6,17,22,33,37,39,42,44,47,68,69,70].includes(k)?'Negative':'Positive'
 add(type,id,fr,scenario,title,input,expected,{runner,name,file})
})
for(const [type,file] of [['Unit','01-Unit/metrics.cjs'],['Business rules','03-Business-Rules/scoring.cjs'],['Integration','04-Integration/graph.cjs']]){
 for(const [id,fr,s,t,x,y,test] of require('../'+file))add(type,id,fr,s,t,x,y,{runner:'Node assertions',test,file})
}
for(const [id,fr,s,t,x,y,role='guest']of require('../02-Functional/browser.cjs').cases)add('Functional',id,fr,s,t,x,y,{role,runner:'Playwright',file:'02-Functional/browser.cjs'})
require('./extended.cjs')(add);require('./plan.cjs')(cases,baseline);// Register the same assertions used by node --test, keeping the dashboard's result history.
const named = new Map()
for(const file of ['01-Unit/metrics.test.cjs','03-Business-Rules/scoring.test.cjs','04-Integration/graph.test.cjs']){
 require('../'+file)((name,test)=>{
  const id=name.split(' ')[0]
  if(named.has(id)) throw Error('Duplicate assertion '+id)
  named.set(id,{test,file,assertionName:name})
 })
}
for(const row of cases.filter(r=>r.test)){
 if(!named.has(row.id)) throw Error('Missing assertion '+row.id)
 Object.assign(row,named.get(row.id))
}
module.exports=cases

