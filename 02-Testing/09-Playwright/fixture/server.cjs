const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const page = fs.readFileSync(path.join(__dirname, 'workspace.html'));
const records = new Map();
const users = new Set();
const fixtureKey = (request) => request.headers['x-fixture-case'] || 'default';

function send(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json' });
  response.end(body === undefined ? undefined : JSON.stringify(body));
}

async function readBody(request) {
  let body = '';
  for await (const chunk of request) body += chunk;
  return JSON.parse(body || '{}');
}

http.createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://127.0.0.1');
  const method = request.method;
  const key = fixtureKey(request);
  const session = /(?:^|; )gituni_demo=([^;]+)/.exec(request.headers.cookie || '')?.[1];
  const signedIn = users.has(session);
  if (method === 'GET' && ['/','/explore','/login','/repositories','/metrics','/diagrams'].includes(pathname)) {
    if (['/repositories','/metrics','/diagrams'].includes(pathname) && !signedIn) {
      response.writeHead(302, { Location: '/login' });
      return response.end();
    }
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return response.end(page);
  }
  try {
    if (pathname === '/api/session' && method === 'POST') {
      const body = await readBody(request);
      if (body.email !== 'student@example.test' || body.password !== 'demo-only') return send(response, 401, { error: 'Invalid fixture credentials' });
      const id = require('node:crypto').randomUUID();
      users.add(id);
      response.setHeader('Set-Cookie', 'gituni_demo=' + id + '; Path=/; HttpOnly; SameSite=Lax');
      return send(response, 200, { user: body.email });
    }
    if (pathname === '/api/session' && method === 'DELETE') {
      users.delete(session);
      response.setHeader('Set-Cookie', 'gituni_demo=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax');
      return send(response, 204);
    }
    if (pathname === '/api/analysis/summary' && method === 'GET') {
      return signedIn ? send(response, 200, { repository: 'course/sample', score: 84 }) : send(response, 401, { error: 'Sign in required' });
    }
    if (pathname === '/api/repositories' && method === 'POST') {
      const body = await readBody(request);
      if (!body.name) return send(response, 400, { error: 'Name is required' });
      if (records.has(key)) return send(response, 409, { error: 'Record already exists' });
      const record = { id: key, name: body.name, archived: false };
      records.set(key, record);
      return send(response, 201, record);
    }
    if (pathname === '/api/repositories/' + key) {
      const record = records.get(key);
      if (!record) return send(response, 404, { error: 'Repository not found' });
      if (method === 'GET') return send(response, 200, record);
      if (method === 'DELETE') {
        records.delete(key);
        return send(response, 204);
      }
      if (method === 'PUT' || method === 'PATCH') {
        const body = await readBody(request);
        const updated = method === 'PUT' ? { id: key, name: body.name, archived: body.archived } : { ...record, ...body, id: key };
        if (!updated.name || typeof updated.archived !== 'boolean') return send(response, 400, { error: 'Invalid repository' });
        records.set(key, updated);
        return send(response, 200, updated);
      }
    }
    return send(response, 404, { error: 'Route not found' });
  } catch (error) {
    if (error instanceof SyntaxError) return send(response, 400, { error: 'Invalid JSON' });
    console.error(error);
    return send(response, 500, { error: 'Fixture error' });
  }
}).listen(Number(process.env.PORT || 41889), '127.0.0.1');
