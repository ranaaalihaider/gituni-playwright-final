const origin='https://www.gituni.online'
const cases=[
['F01','Guest','Boundary','Enter the guest workspace','Submit a blank landing-page repository field','Explore page opens without a submitted repository'],
['F02','SEC-1','Negative','Check signed-out repository access','Fresh session → protected workspace','Sign-in form replaces the protected view'],
['F03','SEC-1','Exception','Handle a missing API session','Anonymous empty import request without repository data','HTTP 401 and UNAUTHORIZED'],
['F04','FR1.2','Positive','Sign in and inspect saved repositories','Test user → repository workspace','Repositories heading and archived-view link','user'],
['F05','Repository list','Positive','Round-trip the archive filter','Show archived then hide archived, without editing records','Archive query toggles on and off','user'],
['F06','FR5.3','Positive','Open saved analysis and inspect a diagram','First completed analysis → metrics → diagram viewer','Same analysis identifier with metrics and diagrams','user'],
['F07','FR13.3','Positive','Inspect administrator operations','Administrator → overview → jobs','Operations center and job monitor visible','admin'],
['F08','SEC-1','Exception','Show recovery when workspace navigation is offline','Playwright offline context while loading repositories','Browser reports internet disconnected without receiving a response']
]
async function run(rows,opts,emit,out){
 const savedRoles=['user','admin'].filter(role=>rows.some(r=>r.role===role)&&opts[role]?.saved===true)
 if(savedRoles.length){
   let accounts={}
   try{accounts=require('../06-Tools/accounts.cjs').read()}catch{}
   for(const role of savedRoles) opts[role]=accounts[role]
 }
 const {chromium}=require('../06-Tools/playwright.cjs')
 const browser=await chromium.launch({channel:'msedge',headless:!opts.demo,slowMo:opts.demo?400:0})
 const path=require('node:path')
 try{
 for(const role of ['guest','user','admin']){
 const group=rows.filter(r=>r.role===role)
 if(!group.length)continue
 if(role!=='guest'&&!opts[role]?.password){for(const r of group)emit(r,'Blocked','Provide the '+role+' demo account in Live access');continue}
 const ctx=await browser.newContext({viewport:{width:1280,height:800},...(opts.video&&role==='guest'?{recordVideo:{dir:out}}:{})})
 const p=await ctx.newPage();p.setDefaultTimeout(35000)
 const go=async route=>{const res=await p.goto(origin+route,{waitUntil:'domcontentloaded',timeout:30000});if(!res?.ok())throw Error('HTTP '+res?.status());if(new URL(p.url()).origin!==origin)throw Error('Unexpected origin')}
 const see=l=>l.first().waitFor({state:'visible'})
 let login=false,attempt=false,reason=''
 for(const r of group){
 let start=Date.now(),step='Open workspace'
 emit(r,'Running',step)
 try{
 if(role!=='guest'&&!login){
 if(attempt){emit(r,'Blocked',reason||'Sign-in prerequisite unavailable');continue}
 attempt=true;step='Sign in';await go('/login')
 await p.waitForLoadState('load');await p.waitForTimeout(5000)
 if(new URL(p.url()).origin!==origin) throw Error('Unexpected origin')
 await p.locator('#login-email').fill(opts[role].email.trim())
 await p.locator('#login-password').fill(opts[role].password)
 await p.locator('form:has(#login-email) button[type=submit]').click()
 const alert=p.locator('form [role=alert]').first()
 const outcome=await Promise.race([
   p.waitForURL(u=>u.origin===origin&&!u.pathname.startsWith('/login'),{timeout:45000,waitUntil:'commit'}).then(()=> 'redirect'),
   alert.waitFor({state:'visible',timeout:46000}).then(()=> 'alert')
 ])
 if(outcome==='alert'){
   const msg=await alert.innerText().catch(()=>'')
   reason=role+' sign-in: '+(/disabled|suspended/i.test(msg)?'account disabled':/rate limit|too many/i.test(msg)?'rate limited. Wait before retrying':/confirm|verif/i.test(msg)?'email verification required':/invalid|incorrect|password|credentials/i.test(msg)?'credentials rejected. Check the email and password in Live access':'the site returned a sign-in error. Check Live access or use Visible demo')
   throw Error('Sign-in rejected')
 }
 if(new URL(p.url()).pathname.includes('account-disabled')){reason=role+' sign-in: account disabled';throw Error('Disabled')}
 login=true
 }
 let actual=r.expected
 if(r.id==='F01'){
 await go('/');step='Open guest explorer'
 await p.waitForLoadState('load');await p.waitForTimeout(5000);const field=p.locator('input[placeholder*="github.com"]').first();await field.fill('');await p.locator('form:has(input[aria-label="GitHub repository URL"]) button[type=submit]').click();step='Check explorer route'
 await p.waitForURL(u=>u.pathname==='/explore'&&!u.searchParams.has('repo'));await see(p.getByText(/Analyze Public Repo/i))
 }else if(r.id==='F02'){
 await go('/repositories');step='Verify sign-in redirect';await p.waitForURL(/\/login/);await see(p.locator('#login-email'))
 }else if(r.id==='F03'){
 step='Check import response';let response=await ctx.request.post(origin+'/api/repositories/import',{data:{},maxRedirects:0})
 actual='HTTP '+response.status()+' and '+(await response.json()).code
 if(actual!==r.expected)throw Error('API response differed')
 }else if(r.id==='F08'){
 step='Simulate loss of connectivity';await ctx.setOffline(true)
 try{await p.goto(origin+'/repositories');throw Error('Unexpected response')}catch(e){if(!e.message.includes('ERR_INTERNET_DISCONNECTED'))throw e}finally{await ctx.setOffline(false)}
 }else if(role==='user'){
 step='Verify repository list';await go('/repositories');await see(p.getByRole('heading',{name:'Repositories',exact:true}));const show=p.getByText('Show archived',{exact:true});await see(show)
 if(r.id==='F05'){
 step='Toggle archive filter';await show.click();await p.waitForURL(/archived=1/);await p.getByText('Hide archived',{exact:true}).click();await p.waitForURL(u=>u.pathname==='/repositories'&&!u.searchParams.has('archived'));await see(show)
 }
 if(r.id==='F06'){
 const link=p.locator('a[href$="/metrics"]').first()
 if(!await link.count()){emit(r,'Blocked','Requires a saved completed analysis');continue}
 step='Open metrics';await link.click();await p.waitForURL(/\/metrics/);await see(p.getByText(/complexity|maintainability|lines of code/i))
 let base=new URL(p.url()).pathname.split('/metrics')[0]
 step='Open diagram viewer';await go(base+'/diagrams');await see(p.getByText(/diagram|architecture/i));if(!new URL(p.url()).pathname.startsWith(base+'/diagrams'))throw Error('Analysis changed')
 }
 }else{
 step='Verify operations';await go('/admin');await see(p.getByRole('heading',{name:'Platform Operations Center'}));step='Open job monitor';await go('/admin/jobs');await see(p.getByRole('heading',{name:/job/i}))
 }
 if(opts.demo)await p.waitForTimeout(1000)
 let file
 if(['F01','F02','F04','F05','F07'].includes(r.id)){
 file=r.id+'.png';const area=role==='guest'?p:p.locator('h1').first()
 await area.screenshot({path:path.join(out,file),timeout:4000})
 }
 emit(r,'Passed',actual,Date.now()-start,file)
 }catch(e){let unavailable=/net::|HTTP 5|HTTP 429|ECONN|ENOTFOUND|certificate|browser has been closed/i.test(e.message)||step==='Sign in'
 if(step==='Sign in'){
   reason=reason||role+' sign-in: '+(e.message.match(/net::\w+|HTTP \d+/)?.[0]||(e.name==='TimeoutError'?'timed out waiting for the login page or redirect':'could not complete the login form'))
   emit(r,'Blocked',reason,Date.now()-start);continue
 }
 emit(r,unavailable?'Blocked':'Failed',step+' • '+(e.message.match(/net::\w+|HTTP \d+|ECONN\w+|ENOTFOUND/)?.[0]||e.name+' / expected condition unavailable'),Date.now()-start)}
 }
 const video=p.video();await ctx.close()
 if(video)require('fs').renameSync(await video.path(),path.join(out,'Guest.webm'))
 }
 }finally{await browser.close()}
}
module.exports={cases,run}


