const path=require('node:path')
let pw
for(const p of ['playwright-core',path.join(process.env.LOCALAPPDATA||'','Programs/Python/Python315/Lib/site-packages/playwright/driver/package'),path.join(require('os').homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core')])try{pw=require(p);break}catch{}
if(!pw)throw Error('Run 06-Tools/Setup.bat to install playwright-core')
module.exports=pw

