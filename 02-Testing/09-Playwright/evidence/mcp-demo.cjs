const { spawn } = require('node:child_process');
const { createInterface } = require('node:readline');
const { mkdir, writeFile } = require('node:fs/promises');

const server = spawn(process.execPath, [require('node:path').join(require('node:path').dirname(require.resolve('@playwright/mcp/package.json')), 'cli.js'), '--headless', '--isolated', '--no-sandbox'], {
  stdio: ['pipe', 'pipe', 'inherit']
});
const requests = new Map();
const transcript = [];
let id = 0;

createInterface({ input: server.stdout }).on('line', (line) => {
  const message = JSON.parse(line);
  requests.get(message.id)?.(message);
});

function rpc(method, params) {
  const request = { jsonrpc: '2.0', id: ++id, method, params };
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error(method + ' timed out')), 20000);
    requests.set(id, (reply) => {
      clearTimeout(timeout);
      requests.delete(reply.id);
      if (reply.error || reply.result?.isError) reject(new Error(JSON.stringify(reply.error || reply.result)));
      else {
        transcript.push({ request, reply });
        resolve(reply.result);
      }
    });
    server.stdin.write(JSON.stringify(request) + '\n');
  });
}

async function main() {
  await rpc('initialize', {
    protocolVersion: '2024-11-05', capabilities: {},
    clientInfo: { name: 'gituni-ast-evidence', version: '1.0.0' }
  });
  server.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
  const { tools } = await rpc('tools/list', {});
  const names = tools.map((tool) => tool.name);
  const call = (name, args) => rpc('tools/call', { name, arguments: args });
  const url = 'http://127.0.0.1:41889/';
  await call('browser_navigate', { url });
  const { content } = await call('browser_snapshot', {});
  const snapshot = content.map((entry) => entry.text).join('\n');
  const ref = /button "Open explorer" \[ref=([^\]]+)\]/.exec(snapshot)?.[1];
  if (!ref || !names.includes('browser_click')) throw new Error('Open explorer button was absent from the MCP snapshot');
  await call('browser_click', { target: ref, element: 'Open explorer button' });
  const after = await call('browser_snapshot', {});
  if (!after.content.some((entry) => /Guest explorer/.test(entry.text))) throw new Error('Guest explorer was not observed');
  await mkdir('../Reports/Playwright', { recursive: true });
  await writeFile('../Reports/Playwright/mcp-transcript.json', JSON.stringify(transcript, null, 2) + '\n');
  console.log('Playwright MCP observed the guest explorer after a browser click.');
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => server.kill());
