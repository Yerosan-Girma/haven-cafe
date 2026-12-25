const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { app, startServer } = require('../server');

const uri = 'mongodb://localhost/test';
const networkError = () => Object.assign(new Error(), { name: 'MongoNetworkError' });

test('invalid configuration fails before connecting', async t => {
  const connect = t.mock.method(mongoose, 'connect', async () => {});
  await assert.rejects(connectDB({ uri: '' }), /MONGODB_URI/);
  assert.equal(connect.mock.callCount(), 0);
});

test('authentication failure is sanitized and never opens a listener', async t => {
  const previous = process.env.MONGODB_URI;
  process.env.MONGODB_URI = uri;
  t.after(() => {
    if (previous === undefined) delete process.env.MONGODB_URI;
    else process.env.MONGODB_URI = previous;
  });
  const listen = t.mock.method(app, 'listen', () => { throw new Error('unexpected listen'); });
  const connect = t.mock.method(mongoose, 'connect', async () => {
    throw Object.assign(networkError(), { message: 'bad auth : authentication failed SECRET' });
  });
  await assert.rejects(startServer(0), error =>
    /authentication failed/.test(error.message) && !error.message.includes('SECRET'));
  assert.equal(connect.mock.callCount(), 1);
  assert.equal(listen.mock.callCount(), 0);
});

test('temporary failures back off and recover', async t => {
  const delays = [];
  let attempts = 0;
  t.mock.method(mongoose, 'connect', async () => {
    if (++attempts < 3) throw networkError();
  });
  await connectDB({ uri, wait: ms => delays.push(ms) });
  assert.deepEqual(delays, [1000, 2000]);
  assert.equal(attempts, 3);
});

test('persistent network failure stops after three attempts', async t => {
  const connect = t.mock.method(mongoose, 'connect', async () => { throw networkError(); });
  await assert.rejects(connectDB({ uri, wait: async () => {} }), /connection failed/);
  assert.equal(connect.mock.callCount(), 3);
});

test('health stays live while readiness follows MongoDB', async t => {
  const original = mongoose.connection.readyState;
  t.after(() => { mongoose.connection.readyState = original; });
  const server = app.listen(0, '127.0.0.1');
  t.after(() => { server.close(); });
  await require('node:events').once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port + '/api/';
  for (const state of [1, 0, 1]) {
    mongoose.connection.readyState = state;
    assert.equal((await fetch(base + 'health', { headers: { connection: 'close' } })).status, 200);
    assert.equal((await fetch(base + 'ready', { headers: { connection: 'close' } })).status, state ? 200 : 503);
  }
});
