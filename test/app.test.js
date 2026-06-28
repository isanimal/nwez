const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { createApp } = require('../src/app');

test('login requires credentials', async () => {
  const app = createApp({
    authenticator: async () => null,
    sessionSecret: 'test-secret'
  });

  const response = await request(app).post('/api/login').send({});

  assert.equal(response.status, 400);
  assert.equal(response.body.message, 'Enter your username and password.');
});

test('valid login creates a session and exposes the current user', async () => {
  const app = createApp({
    authenticator: async () => ({
      uid: 'amanda',
      name: 'Amanda Patterson',
      email: 'amanda@chronotask.local',
      title: 'Operations Lead'
    }),
    sessionSecret: 'test-secret'
  });

  const agent = request.agent(app);
  const loginResponse = await agent
    .post('/api/login')
    .send({ username: 'amanda', password: 'amanda123' });

  assert.equal(loginResponse.status, 200);
  assert.equal(loginResponse.body.redirectTo, '/dashboard');

  const meResponse = await agent.get('/api/me');

  assert.equal(meResponse.status, 200);
  assert.equal(meResponse.body.user.uid, 'amanda');
});

test('dashboard redirects anonymous visitors to login', async () => {
  const app = createApp({
    authenticator: async () => null,
    sessionSecret: 'test-secret'
  });

  const response = await request(app).get('/dashboard');

  assert.equal(response.status, 302);
  assert.equal(response.headers.location, '/login');
});
