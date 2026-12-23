const { spawn } = require('node:child_process');
const { setTimeout: delay } = require('node:timers/promises');

function run(file) {
  return spawn(process.execPath, [file], { stdio: 'inherit' });
}

function complete(child) {
  return new Promise((resolve) => child.once('exit', resolve));
}

async function main() {
  const fixture = run('fixture/server.cjs');
  try {
    let available = false;
    for (let attempt = 0; attempt < 20 && !available; attempt++) {
      available = await fetch('http://127.0.0.1:41889/').then((reply) => reply.ok).catch(() => false);
      if (!available) await delay(250);
    }
    if (!available) throw new Error('Fixture did not start');
    const codes = await Promise.all(['evidence/mcp-demo.cjs', 'evidence/record-codegen.cjs'].map((file) => complete(run(file))));
    if (codes.some((code) => code !== 0)) process.exitCode = 1;
  } finally {
    fixture.kill();
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
