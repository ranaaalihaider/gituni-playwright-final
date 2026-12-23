let sheetCase
const field=(label,value)=>'<div><dt>'+label+'</dt><dd>'+esc(value)+'</dd></div>'
function showSheet(r,openCode=false){
 if(!r)return
 sheetCase=r
 const w=r.sheet
 $('sheetTitle').textContent=r.title
 $('sheetRef').textContent='GitUni   /   '+r.id+'   /   '+r.type+' testing'
 $('sheetBody').innerHTML='<div class="sheetModule">'+esc(r.module)+'</div>'+
 '<dl class="facts">'+field('Requirement or scope',r.fr)+field('Scenario',r.scenario)+field('Environment',r.env)+field('Method',r.runner)+'</dl>'+
 '<dl class="caseFields">'+field('Objective',r.description)+field('Preconditions',r.pre+(r.env==='Live'?' · Edge and Playwright with access to www.gituni.online':r.env==='Local'?' · Node.js 24':''))+field('Test data',w.input)+'</dl>'+
 '<h3>Test procedure</h3><table><thead><tr><th>Step</th><th>Action</th></tr></thead><tbody>'+w.steps.map((v,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(v)+'</td></tr>').join('')+'</tbody></table>'+
 '<dl class="caseFields">'+field('Expected result',r.expected+(w.meaning?'\n'+w.meaning:''))+field('Postconditions',w.post)+'</dl>'+
 '<h3>Execution record</h3><dl id="sheetResult" class="caseFields" aria-live="polite"></dl>'+
 (r.planned?'<p>Planned acceptance test. No executable script is available.</p>':'<dl class="caseFields">'+field('Test script',r.file)+field('Command from Run','node case.cjs '+r.id)+'</dl>')
 $('caseSheet').showModal()
 switchTab(openCode&&!r.planned)
 $('sheetBody').scrollTop=0
 updateSheet()
}
function updateSheet(){
 if(!$('caseSheet').open)return
 const r=sheetCase,o=lookup[r.id]||(!historyId&&latest[r.id])
 const running=['Queued','Running'].includes(o?.status)
 const actual=running?'Awaiting completion':o?.actual||'No observation recorded'
 const ref=lookup[r.id]?run.folder:o?.folder
 $('sheetResult').innerHTML=field('Status',statusOf(r))+(ref?field('Run started',new Date(Number(ref.slice(4))).toLocaleString()):'')+field('Actual result',actual)+(ref?field('Evidence','Reports/'+ref+'/run.json'+(o.ms!=null&&!running?'   ·   '+o.ms+' ms':'')):'')
 $('codeResult').textContent=o?statusOf(r)+'   ·   '+actual+(o.ms!=null?'   ·   '+o.ms+' ms':''):'Run from the Run folder with node case.cjs '+r.id
 $('sheetStatus').textContent=statusOf(r)
 $('sheetStatus').className='status '+statusOf(r)
 $('terminalRun').hidden=r.planned
 $('terminalRun').disabled=busy||r.planned||r.env==='Local'&&!config.ready
 $('sheetHint').textContent=r.planned?'Manual only':busy?'Run in progress':r.env==='Local'&&!config.ready?'Validate the project in Settings first.':''
}
$('showCase').onclick=()=>showSheet(selected)
$('closeSheet').onclick=()=>$('caseSheet').close()
$('printSheet').onclick=()=>window.print()
$('terminalRun').onclick=()=>start([sheetCase],true)
$('caseSheet').onclose=()=>{if(!$('caseSheet').open)sheetCase=null}



let viewVersion=0
function highlight(source){
 const pattern=/(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:const|let|return|import|from|require|await|async|if|else|function|throw|new|try|catch|true|false|null|undefined)\b|\b(?:test|it|assert|expect|strictEqual|deepStrictEqual|toBe|toEqual)\b|\b\d+(?:\.\d+)?\b)/g
 return source.split(pattern).map((token,i)=>{
  if(i%2===0)return esc(token)
  const type=token.startsWith('/')?'comment':/^['"\x60]/.test(token)?'string':/^\d/.test(token)?'number':/^(test|it|assert|expect|strictEqual|deepStrictEqual|toBe|toEqual)$/.test(token)?'assert':'keyword'
  return '<span class="tok-'+type+'">'+esc(token)+'</span>'
 }).join('')
}
async function switchTab(code){
 const r=sheetCase,version=++viewVersion
 $('testTabs').hidden=r.planned
 $('sheetBody').hidden=code
 $('sourceView').hidden=!code
 $('printSheet').hidden=code
 $('copyCode').hidden=!code
 $('viewCode').setAttribute('aria-pressed',String(code))
 $('viewSheet').setAttribute('aria-pressed',String(!code))
 if(!code)return
 $('copyCode').textContent='Copy code'
 $('copyCode').disabled=true
 $('fileRef').textContent=r.file
 $('testSource').textContent='Reading test source…'
 $('sourceView').scrollTop=0
 try{
  const data=await post('/source?id='+encodeURIComponent(r.id),{})
  if(version!==viewVersion||sheetCase!==r)return
  if(!data.code)throw Error(data.error||'Test source unavailable.')
  $('fileRef').textContent=r.file+'   ·   Line '+data.line+'   ·   '+(r.test||r.assertionName?'node:test':r.runner)+' excerpt'
  $('testSource').innerHTML=highlight(data.code)
  $('copyCode').disabled=false
 }catch(error){if(version===viewVersion)$('testSource').textContent=error.message}
}
$('viewCode').onclick=()=>switchTab(true)
$('viewSheet').onclick=()=>switchTab(false)
$('copyCode').onclick=async()=>{
 try{await navigator.clipboard.writeText($('testSource').textContent);$('copyCode').textContent='Copied'}
 catch{const range=document.createRange();range.selectNodeContents($('testSource'));const sel=getSelection();sel.removeAllRanges();sel.addRange(range);$('copyCode').textContent='Press Ctrl+C'}
}

