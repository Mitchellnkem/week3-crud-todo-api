const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../app');

let server;
let base;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise((resolve, reject) => {
  server.close((error) => error ? reject(error) : resolve());
}));

async function request(path, method = 'GET', body) {
  const response = await fetch(base + path, {
    method,
    ...(body === undefined ? {} : {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  });
  const data = response.status === 204 ? null : await response.json();
  return { status: response.status, data };
}

test('todo CRUD, validation and filters', async () => {
  assert.equal((await request('/todos')).data.length, 2);
  assert.equal((await request('/todos/1')).data.task, 'Learn Node.js');
  assert.equal((await request('/todos/999')).status, 404);
  assert.equal((await request('/todos', 'POST', {})).status, 400);
  assert.equal((await request('/todos', 'POST', { task: '  ' })).status, 400);
  assert.equal((await request('/todos', 'POST', { task: 'Test', completed: 'yes' })).status, 400);

  const created = await request('/todos', 'POST', { task: ' Test API ', id: 1 });
  assert.equal(created.status, 201);
  assert.deepEqual(created.data, { id: 3, task: 'Test API', completed: false });
  assert.equal((await request('/todos/active')).data.length, 3);

  const updated = await request('/todos/3', 'PATCH', { completed: true, id: 99 });
  assert.deepEqual(updated.data, { id: 3, task: 'Test API', completed: true });
  assert.deepEqual((await request('/todos/completed')).data, [updated.data]);
  assert.equal((await request('/todos/active')).data.length, 2);
  assert.equal((await request('/todos/3', 'PATCH', { task: '' })).status, 400);
  assert.equal((await request('/todos/3', 'DELETE')).status, 204);
  assert.equal((await request('/todos/3')).status, 404);
  assert.equal((await request('/todos/3', 'DELETE')).status, 404);
  const next = await request('/todos', 'POST', { task: 'Next' });
  assert.equal(next.data.id, 4);
});
