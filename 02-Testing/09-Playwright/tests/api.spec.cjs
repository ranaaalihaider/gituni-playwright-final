const { randomUUID } = require('node:crypto');
const { test, expect } = require('@playwright/test');

test.describe('Fixture repository API', { tag: '@api' }, () => {
  const collection = '/api/repositories';

  test('A01 creates, fetches, replaces, patches and deletes an isolated repository', async ({ request }) => {
    const id = randomUUID();
    const path = collection + '/' + id;
    const headers = { 'x-fixture-case': id };
    const created = await request.post(collection, { headers, data: { name: 'architecture' } });
    expect(created.status()).toBe(201);
    try {
      const initial = { id, name: 'architecture', archived: false };
      expect(await created.json()).toEqual(initial);
      const fetched = await request.get(path, { headers });
      expect(fetched.status()).toBe(200);
      expect(await fetched.json()).toEqual(initial);

      const replacement = { id, name: 'architecture-v2', archived: false };
      const replaced = await request.put(path, { headers, data: { name: replacement.name, archived: false } });
      expect(replaced.status()).toBe(200);
      expect(await replaced.json()).toEqual(replacement);

      const patched = await request.patch(path, { headers, data: { archived: true } });
      expect(patched.status()).toBe(200);
      const persisted = await request.get(path, { headers });
      expect(await persisted.json()).toEqual({ ...replacement, archived: true });

      expect((await request.delete(path, { headers })).status()).toBe(204);
      expect((await request.get(path, { headers })).status()).toBe(404);
    } finally {
      await request.delete(path, { headers });
    }
  });

  test('A02 rejects a missing name with a 400 response', async ({ request }) => {
    const response = await request.post(collection, { headers: { 'x-fixture-case': randomUUID() }, data: {} });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ error: 'Name is required' });
  });
});
