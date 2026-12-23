const modules=require('./modules.json')
function number(fr,id){
 const [n,k]=fr.slice(2).split('.').map(Number)
 const override={A15:5,A06:13,A09:5,A21:2,A22:2,A23:13,A30:3,A39:1,A40:1,A42:2,A43:2,A65:4,A68:3,A69:3,A70:3,F01:2,F02:1,F03:2,F05:2,F08:2}
 if(override[id])return override[id]
 if(/^B/.test(id)||/^A2[4-8]$/.test(id))return 3
 if(n===6)return k<=2?4:5
 if(n===11)return k>=6&&k<=8?11:10
 return ({1:1,2:1,3:12,4:2,5:3,7:6,8:7,9:8,10:9,12:12,13:13})[n]
}
const rows=[
['7.2|Run approved model|Frozen checkpoint and compatible reference graph|Class matches the signed reference prediction.',
'7.1|Reject incompatible graph|Replace one required feature name|Stop before inference and identify schema mismatch.',
'7.1|Empty graph|Zero nodes and zero links|No class is produced. Retain static evidence.',
'7.9|Handle model outage|Test inference stub times out|Show unavailable state and retain prior completed result.'],
['8.4|Trace cited evidence|Select explanation for a known cycle|Open the exact edge and source revision.',
'8.5|Suppress unsupported advice|Clean control graph without findings|No invented cycle recommendation.',
'8.6|Tie at ranking cutoff|Two findings with equal priority|Repeat twice and verify a stable order without duplicates.',
'8.1|Explanation service unavailable|Valid prediction with failed explainer|Keep classification visible and mark explanation unavailable.'],
['9.1|Detect declared stack|Next.js and TypeScript manifest|Both technologies link to evidence.',
'9.3|Exclude another contributor|Only a second author changed the file|Do not credit the selected developer.',
'9.4|No attributable changes|Zero verified contributions|Show insufficient evidence without a fabricated score.',
'9.8|Refresh interrupted|Provider fails after one partial page|Retain last complete profile and show refresh failure.'],
['10.3|Calculate signed change|Baseline 4 and target 7|Display +3 and −3 after swapping inputs.',
'10.2|Incompatible extraction versions|Two snapshots with different schemas|Block invalid comparison and explain why.',
'10.5|Equal revisions|Two distinct commits with identical metrics|Every shared metric has a zero delta.',
'10.7|Access revoked after selection|Remove staging access before opening comparison|Do not display restricted evidence.'],
['11.2|Publish eligible participant|Public consenting student with evidence|One student entry and no developer entry.',
'11.9|Exclude recruiters|Recruiter with a public profile|Can read permitted lists without receiving a rank.',
'11.1|Tie at first place|Two participants with identical scores|Equal ranks in stable order.',
'11.2|Consent lookup unavailable|Simulate preference service outage|Do not disclose an unverified participant.'],
['11.6|Aggregate by university|Two eligible students at U and one at V|Totals are U=2 and V=1 for the controlled cohort.',
'11.8|Respect discovery opt-out|Student permits ranking only|No named discovery result for this student.',
'11.7|Empty cohort|Select a university with zero participants|Display empty state without invalid percentages.',
'11.8|Handle cohort service failure|Timeout after switching from U to V|Do not label cached U results as V.'],
['12.3|Generate scoped report|Select only metrics for revision A|Only requested metrics for A appear.',
'12.8|Decline unsupported claim|Ask for production latency from static evidence|Explain the evidence gap without a numerical claim.',
'12.2|Empty section selection|Deselect every report section|Require a selection before generating a report.',
'12.7|Assistant provider unavailable|Simulate timeout with authorized snapshot|Display retryable failure without inventing an answer.']]
module.exports=(cases,base)=>{
 for(const r of cases){
 r.num=number(r.fr,r.id);r.module=modules[r.num-1]
 if(!r.module)throw Error(r.id)
 r.description=r.name||r.title+'. '+(r.id.startsWith('B')?'Compare the calculated score with the independent reference value.':r.env==='Live'?'Check the deployed workflow in an isolated browser session.':'Run the source function against the indicated fixture and compare its output.')
 r.pre=r.env==='Live'?(r.role==='guest'?'Fresh guest session':r.role+' account'+(r.id==='F06'?' with a completed analysis':'')):'Gituni workspace with installed dependencies'
 }
 const plan=(num,id,fr,scenario,title,input,expected,description,pre)=>cases.push({num,module:modules[num-1],id,fr,scenario,title,input,expected,description,pre,env:'Planned',type:'Acceptance',runner:'Manual • staging',suites:[],planned:true})
 base.Functional.forEach(([id,fr,pre,steps,expected,rule],i)=>number(fr,id)>=6&&number(fr,id)<=12&&plan(number(fr,id),id,fr,'Acceptance',base.Traceability[i][1].replace(/\s*\(M\d+\)$/, ''),pre,expected,steps+' '+rule,pre))
 rows.forEach((group,j)=>group.forEach((s,i)=>{
 const [key,title,input,expected]=s.split('|'),n=j+6
 plan(n,'P'+n+'-0'+(i+1),'FR'+key,['Positive','Negative','Boundary','Exception'][i],title,input,expected,'Set up the stated condition, perform the operation and compare both the response and persisted state. Record the build and evidence before restoring the fixture.','Module '+n+' available on staging with synthetic fixtures')
 }))
}

