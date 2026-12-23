const esc = x => String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const labels = ['Passed','Failed','Blocked','Skipped']
function counts(items){
 return labels.map(s=>items.filter(i=>i.status===s).length)
}
function collect(runs){
 const rows=[],latest=new Map()
 for(const [index,r] of runs.entries()){
  for(const i of r.items){
   const row={run:index+1,folder:r.folder,started:r.time,ended:r.ended,...i}
   rows.push(row)
   latest.set(i.id,row)
  }
 }
 for(const r of rows) r.latest=latest.get(r.id)===r?'Yes':'No'
 return {rows,latest:[...latest.values()]}
}
function csv(runs){
 const {rows}=collect(runs)
 const cols=['run','folder','started','ended','env','id','latest','fr','module','type','scenario','title','input','expected','status','actual','ms']
 function cell(value){
  const str=String(value??'').replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')
  return '"'+str+'"'
 }
 return Buffer.from('\ufeff'+[cols,...rows.map(r=>cols.map(k=>r[k]))].map(r=>r.map(cell).join(',')).join('\r\n'))
}
function html(runs){
 const {rows,latest}=collect(runs)
 const summary=(name,items)=>'<tr><th>'+esc(name)+'</th><td>'+items.length+'</td>'+counts(items).map(n=>'<td>'+n+'</td>').join('')+'</tr>'
 const cells=(a)=>a.map(s=>'<td>'+esc(s)+'</td>').join('')
 return `<!doctype html><meta charset="utf-8"><title>GitUni test report</title>
 <style>@page{size:A4;margin:16mm 15mm 19mm}body{margin:0;color:#152941;font:10pt/1.38 "Segoe UI",sans-serif}h1{font-size:21pt;margin:0}h2{font-size:14pt;margin:19px 0 4px}h2,p,thead{break-after:avoid}p{margin:4px 0 10px;color:#415772}table{border-collapse:collapse;width:100%;font-size:9pt}th,td{padding:6px;text-align:left;border-bottom:1px solid #d2e0ef;vertical-align:top;overflow-wrap:anywhere}thead{display:table-header-group;background:#143251;color:white}tr{break-inside:avoid}tbody tr:nth-child(even){background:#f1f6fb}strong{color:#1556a0}small{font-size:8pt;color:#445977}b.Passed{color:#087553}b.Blocked,b.Skipped{color:#875100}b.Failed{color:#be243e}.detail{table-layout:fixed}.detail td:first-child{width:18%}section{break-before:page}</style>
 <h1>GitUni test execution report</h1><p>${runs.length} run(s) &nbsp; / &nbsp; ${esc(runs[0].time)} to ${esc(runs.at(-1).ended)} &nbsp; (UTC)</p>
 <table><thead><tr><th>Scope</th><th>Count</th>${labels.map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>
 ${summary('All attempts',rows)}${summary('Latest per test ID',latest)}${runs.map((r,i)=>summary('Run '+(i+1)+' / '+r.items[0].env,r.items)).join('')}</tbody></table>
 <h2>Execution history</h2><p>Every attempt is included below. The latest count uses the last result for each test ID in this report, including blocked or skipped results.</p>
 <table><thead><tr><th>Run</th><th>Record</th><th>Started (UTC)</th><th>Finished (UTC)</th></tr></thead><tbody>${runs.map((r,i)=>'<tr>'+cells([i+1,r.folder,r.time,r.ended])+'</tr>').join('')}</tbody></table>
 ${runs.map((r,i)=>`<section><h2>Run ${i+1} / ${esc(r.items[0].env)}</h2><p>${esc(r.folder)} &nbsp; / &nbsp; ${r.items.length} checks</p>
 <table class="detail"><colgroup><col style="width:20%"><col style="width:39%"><col style="width:41%"></colgroup><thead><tr><th>Case / result</th><th>Test and input</th><th>Expected and observed</th></tr></thead><tbody>
 ${rows.filter(t=>t.run===i+1).map(t=>`<tr><td><strong>${esc(t.id)}</strong><br><b class="${esc(t.status)}">${esc(t.status)}</b><br><small>${esc(t.ms??'—')} ms<br>${t.latest==='Yes'?'Latest':'Retested'}</small></td>
 <td><b>${esc(t.title)}</b><br><small>${esc([t.fr,t.type,t.scenario,t.module].join(' / '))}</small><br>${esc(t.input)}</td>
 <td><b>Expected</b> ${esc(t.expected)}<br><b>Observed</b> ${esc(t.actual)}</td></tr>`).join('')}</tbody></table></section>`).join('')}`
}
async function pdf(runs){
 const {chromium}=require('../06-Tools/playwright.cjs')
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
  const p=await browser.newPage({offline:true,javaScriptEnabled:false})
  await p.setContent(html(runs))
  return await p.pdf({format:'A4',preferCSSPageSize:true,printBackground:true,displayHeaderFooter:true,headerTemplate:'<span></span>',footerTemplate:'<div style="width:100%;text-align:center;font-size:9px;color:#456">GitUni &nbsp; / &nbsp; <span class="pageNumber"></span> of <span class="totalPages"></span></div>'})
 }finally{await browser.close()}
}
module.exports={collect,csv,pdf}
