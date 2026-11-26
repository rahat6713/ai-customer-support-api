import test, { after } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
process.env.AI_PROVIDER = 'mock';

const { app } = await import('../src/server.js');

let server;
let baseUrl;

after(async () => {
  if (!server) return;
  if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

async function postChat(userId, message) {
  await ensureServer();
  return fetch(`${baseUrl}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, message })
  });
}

async function ensureServer() {
  if (server) return;
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
}

test('withdrawal and deposit chats are classified', async () => {
  await ensureServer();
  const withdrawal = await postChat('withdraw-test', 'My withdrawal failed and I am frustrated');
  assert.equal(withdrawal.status, 200);
  const withdrawalBody = await withdrawal.json();
  assert.equal(withdrawalBody.data.analysis.intent, 'withdrawal_issue');
  assert.equal(withdrawalBody.data.analysis.sentiment, 'negative');

  const deposit = await postChat('deposit-test', 'The deposit is missing');
  assert.equal(deposit.status, 200);
  const depositBody = await deposit.json();
  assert.equal(depositBody.data.analysis.intent, 'deposit_issue');
});

test('invalid payload and invalid user ID are rejected', async () => {
  await ensureServer();
  const empty = await postChat('valid-user', '');
  assert.equal(empty.status, 400);

  const badId = await postChat('bad id', 'I need help');
  assert.equal(badId.status, 400);
});

test('histories are isolated and concurrent turns are retained', async () => {
  await ensureServer();
  await postChat('alice-test', 'My withdrawal failed');
  await postChat('bob-test', 'I have a bonus question');

  const [first, second] = await Promise.all([
    postChat('concurrent-test', 'Deposit is missing'),
    postChat('concurrent-test', 'Withdrawal is late')
  ]);
  assert.equal(first.status, 200);
  assert.equal(second.status, 200);

  const alice = await (await fetch(`${baseUrl}/history/alice-test`)).json();
  const bob = await (await fetch(`${baseUrl}/history/bob-test`)).json();
  const concurrent = await (await fetch(`${baseUrl}/history/concurrent-test`)).json();

  assert.ok(alice.data.history.every((turn) => turn.message.includes('withdrawal')));
  assert.ok(bob.data.history.every((turn) => turn.message.includes('bonus')));
  assert.equal(concurrent.data.history.length, 2);

  const health = await (await fetch(`${baseUrl}/health`)).json();
  assert.equal(health.status, 'healthy');

  const stats = await (await fetch(`${baseUrl}/stats`)).json();
  assert.equal(stats.data.totalMessages, 9);
});
