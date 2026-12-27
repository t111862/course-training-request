import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../db.js';
import { seedIfEmpty, DEMO_PASSWORD } from '../seed.js';
import { createApp } from '../server.js';

let server, base;
const people = {};

const future = (days) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
const course = (extra = {}) => ({ title: 'Test course', provider: 'School', format: 'Online',
  start_date: future(10), end_date: future(11), cost: '99.5', reason: 'To learn.', ...extra });

async function login(email, password = DEMO_PASSWORD) {
  const res = await fetch(`${base}/api/login`, { method: 'POST',
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
  const cookie = res.headers.get('set-cookie')?.split(';')[0];
  const call = async (method, path, body) => {
    const r = await fetch(`${base}/api${path}`, { method,
      headers: { cookie, ...(body && { 'Content-Type': 'application/json' }) }, body: body && JSON.stringify(body) });
    const raw = await r.text();
    return { status: r.status, raw, data: r.headers.get('content-type').includes('json') ? JSON.parse(raw) : null };
  };
  return { status: res.status, call };
}

before(async () => {
  const db = openDb(':memory:');
  seedIfEmpty(db, {});
  server = createApp(db);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
  for (const [key, email] of Object.entries({ employee: 'employee@example.com', colleague: 'yousef@example.com',
    manager: 'manager@example.com', admin: 'admin@example.com', admin2: 'admin2@example.com' })) {
    people[key] = (await login(email)).call;
  }
});
after(() => { server.close(); server.closeAllConnections(); });

test('the footer shows Version 1', async () => {
  const page = await (await fetch(base)).text();
  assert.match(page, /<footer>[\s\S]*Version 1[\s\S]*<\/footer>/);
});

test('sign-in is required and checked', async () => {
  assert.equal((await fetch(`${base}/api/requests`)).status, 401);
  assert.equal((await login('employee@example.com', 'wrong')).status, 401);
});

test('a request passes the manager and then the training office', async () => {
  const { employee, manager, admin } = people;
  let r = (await employee('POST', '/requests', course())).data;
  assert.equal(r.status, 'pending_manager');
  assert.equal(r.cost, 99500);
  assert.equal((await admin('POST', `/requests/${r.id}/approve`, { rev: r.rev })).status, 403, 'admin cannot skip the manager');
  assert.equal((await employee('POST', `/requests/${r.id}/approve`, { rev: r.rev })).status, 403, 'no self-approval');
  r = (await manager('POST', `/requests/${r.id}/approve`, { rev: r.rev })).data;
  assert.equal(r.status, 'pending_training');
  assert.equal((await manager('POST', `/requests/${r.id}/approve`, { rev: r.rev })).status, 403);
  r = (await admin('POST', `/requests/${r.id}/approve`, { rev: r.rev })).data;
  assert.equal(r.status, 'approved');
  assert.equal((await employee('POST', `/requests/${r.id}/complete`, { rev: r.rev })).status, 403, 'not before it ends');
});

test('rejecting needs a note and is final', async () => {
  const { employee, manager } = people;
  const r = (await employee('POST', '/requests', course())).data;
  assert.equal((await manager('POST', `/requests/${r.id}/reject`, { rev: r.rev })).status, 400);
  const rejected = (await manager('POST', `/requests/${r.id}/reject`, { rev: r.rev, note: 'Not now' })).data;
  assert.equal(rejected.status, 'rejected');
  assert.equal((await manager('POST', `/requests/${r.id}/approve`, { rev: rejected.rev })).status, 403);
});

test('a manager cannot approve a version they have not seen', async () => {
  const { employee, manager } = people;
  const r = (await employee('POST', '/requests', course())).data;
  assert.equal((await employee('PUT', `/requests/${r.id}`, course({ cost: '5000', rev: r.rev }))).status, 200);
  assert.equal((await manager('POST', `/requests/${r.id}/approve`, { rev: r.rev })).status, 409);
});

test('editing stops after a decision, cancelling still works', async () => {
  const { employee, manager } = people;
  let r = (await employee('POST', '/requests', course())).data;
  r = (await manager('POST', `/requests/${r.id}/approve`, { rev: r.rev })).data;
  assert.equal((await employee('PUT', `/requests/${r.id}`, course({ rev: r.rev }))).status, 403);
  assert.equal((await employee('POST', `/requests/${r.id}/cancel`, { rev: r.rev })).data.status, 'cancelled');
});

test('people only see requests they should', async () => {
  const { employee, colleague, manager, admin } = people;
  const r = (await employee('POST', '/requests', course())).data;
  assert.equal((await colleague('GET', `/requests/${r.id}`)).status, 404);
  assert.equal((await manager('GET', `/requests/${r.id}`)).status, 200);
  assert.equal((await admin('GET', `/requests/${r.id}`)).status, 200);
  assert.equal((await manager('GET', '/users')).status, 403);
  assert.equal((await employee('GET', '/export.csv')).status, 403);
  assert.deepEqual((await colleague('GET', '/requests?scope=all')).data, []);
});

test('bad input is refused with a message per field', async () => {
  const { status, data } = await people.employee('POST', '/requests',
    { title: '', provider: 'x', format: 'Magic', start_date: '2020-02-31', end_date: '', cost: '-5', reason: '' });
  assert.equal(status, 400);
  assert.deepEqual(Object.keys(data.fields).sort(), ['cost', 'end_date', 'format', 'reason', 'start_date', 'title']);
  const past = await people.employee('POST', '/requests', course({ start_date: '2020-01-01' }));
  assert.ok(past.data.fields.start_date);
});

test('without a manager, a request goes straight to the training office, but never to yourself', async () => {
  const { admin, admin2 } = people;
  const r = (await admin('POST', '/requests', course())).data;
  assert.equal(r.status, 'pending_training');
  assert.equal((await admin('POST', `/requests/${r.id}/approve`, { rev: r.rev })).status, 403);
  assert.equal((await admin2('POST', `/requests/${r.id}/approve`, { rev: r.rev })).data.status, 'approved');
});

test('the export neutralises spreadsheet formulas', async () => {
  await people.employee('POST', '/requests', course({ title: '=1+1' }));
  assert.ok((await people.admin('GET', '/export.csv')).raw.includes(`"'=1+1"`));
});

test('deactivating a manager signs them out and hands their approvals to the training office', async () => {
  const { admin } = people;
  const password = 'temporary-pass';
  const add = (name, extra) => admin('POST', '/users', { name, email: `${name}@example.com`, department: 'Ops', password, ...extra });
  const boss = (await add('boss')).data.find((u) => u.name === 'boss');
  await add('worker', { manager_id: boss.id });
  const bossCall = (await login('boss@example.com', password)).call;
  const worker = (await login('worker@example.com', password)).call;
  const r = (await worker('POST', '/requests', course())).data;
  assert.equal(r.status, 'pending_manager');
  assert.equal((await admin('PUT', `/users/${boss.id}`, { ...boss, active: false })).status, 200);
  assert.equal((await bossCall('GET', '/me')).status, 401);
  assert.equal((await admin('POST', `/requests/${r.id}/approve`, { rev: r.rev })).data.status, 'pending_training');
});

test('admins cannot remove their own access', async () => {
  const me = (await people.admin('GET', '/users')).data.find((u) => u.email === 'admin@example.com');
  assert.equal((await people.admin('PUT', `/users/${me.id}`, { ...me, is_admin: false, active: true })).status, 400);
});

test('repeated wrong passwords are blocked', async () => {
  for (let i = 0; i < 10; i++) await login('nobody@example.com', 'wrong');
  assert.equal((await login('nobody@example.com', 'wrong')).status, 429);
});
