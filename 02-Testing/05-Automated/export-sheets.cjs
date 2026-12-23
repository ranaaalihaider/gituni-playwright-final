// Rebuild the printable offline case books from the same catalog as the application.
const fs=require('node:fs'),path=require('node:path')
const cases=require('./catalog.cjs'),worksheet=require('./worksheet.cjs')
const e=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const field=(k,v)=>'<tr><th>'+e(k)+'</th><td>'+e(v)+'</td></tr>'
for(const [type,dir] of Object.entries({'Unit':'01-Unit','Functional':'02-Functional','Business rules':'03-Business-Rules','Integration':'04-Integration','Acceptance':'07-Documentation'})){
 const rows=cases.filter(c=>c.type===type)
 const html='<!doctype html><html lang="en"><meta charset="utf-8"><title>GitUni '+type+' test cases</title><style>body{font:16px/1.5 Segoe UI,sans-serif;background:#edf3f9;color:#132b46;margin:0}main{max-width:950px;padding:22px;margin:auto}a{color:#105495}section,nav{padding:28px;background:white;margin:20px 0;border-radius:12px}h2{margin:0 0 12px}b{color:#06736e}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccd7df;text-align:left;vertical-align:top;padding:9px;white-space:pre-wrap;overflow-wrap:anywhere}th{width:21%;background:#f3f7fa}li{margin-bottom:6px}@media print{body,main,section{padding:0;margin:0;background:white;font-size:10pt}nav,a{display:none}section{break-before:page}td,th{padding:4px}tr{break-inside:avoid}}</style><main><nav><b>GITUNI / TEST SPECIFICATIONS</b><h1>'+type+' testing</h1><p>'+rows.length+' test cases. Use the dashboard for recorded results. Print a case individually from Show test case.</p>'+rows.map(r=>'<a href="#'+r.id+'">'+r.id+' &nbsp; '+e(r.title)+'</a><br>').join('')+'</nav>'+
 rows.map(r=>{
 const w=worksheet(r)
 return '<section id="'+r.id+'"><b>GITUNI / '+type.toUpperCase()+' TESTING</b><h2>'+r.id+' &nbsp; '+e(r.title)+'</h2><table>'+field('Module',r.module)+field('Requirement or scope',r.fr)+field('Scenario',r.scenario)+field('Objective',r.description)+field('Environment',r.env+' / '+r.runner)+field('Preconditions',r.pre)+field('Test data',w.input)+field('Procedure',w.steps.map((s,i)=>(i+1)+'. '+s).join('\n'))+field('Expected result',r.expected+(w.meaning?'\n'+w.meaning:''))+field('Postconditions',w.post)+(r.planned?field('Status','Planned acceptance test'):field('Source',r.file)+field('From Run','node case.cjs '+r.id))+field('Tester and date','________________________')+field('Actual result','________________________')+field('Outcome','☐ Pass     ☐ Fail     ☐ Blocked     ☐ Not run')+'</table><a href="#">Back to index</a></section>'
 }).join('')+'</main></html>'
 fs.writeFileSync(path.resolve(__dirname,'..',dir,type+' test cases.html'),html)
 console.log(type,rows.length)
}
