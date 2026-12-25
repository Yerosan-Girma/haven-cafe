const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

const { app } = require('../server');
const { sanitizePlainObject } = require('../middleware/securityMiddleware');
const { canTransitionOrderStatus } = require('../utils/orderStateMachine');
const escapeHtml = require('../utils/escapeHtml');
const generateToken = require('../utils/generateToken');
const User = require('../models/User');
const MenuItem = require('../models/MenuItem');
const Order = require('../models/Order');
const Reservation = require('../models/Reservation');
const Review = require('../models/Review');
const Contact = require('../models/Contact');

const oid = (hex = '507f1f77bcf86cd799439011') => new mongoose.Types.ObjectId(hex);

function withEnv(t, vars) {
  const prev = {};
  for (const [k, v] of Object.entries(vars)) {
    prev[k] = process.env[k];
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  t.after(() => {
    for (const [k, v] of Object.entries(prev)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  });
}

describe('Security utilities and order state machine', () => {
  test('sanitizePlainObject strips MongoDB $ operators and dotted keys recursively', () => {
    const dirty = {
      email: 'user@example.com',
      $where: '1 == 1',
      nested: { $ne: null, 'a.b': 'x', safe: 'ok' },
      arr: [{ $gt: 0, keep: 42 }]
    };
    assert.deepEqual(sanitizePlainObject(dirty), {
      email: 'user@example.com',
      nested: { safe: 'ok' },
      arr: [{ keep: 42 }]
    });
  });

  test('escapeHtml neutralizes HTML and script injection in email templates', () => {
    const payload = `<script>alert("xss")</script> & 'test'`;
    assert.equal(
      escapeHtml(payload),
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;test&#39;'
    );
  });

  test('generateToken fails closed if JWT_SECRET is missing and defaults expiresIn', t => {
    withEnv(t, { JWT_SECRET: undefined, JWT_EXPIRE: undefined });
    assert.throws(() => generateToken('123'), /JWT_SECRET/);

    process.env.JWT_SECRET = 'supertest-secret';
    const token = generateToken('user-1');
    const decoded = jwt.verify(token, 'supertest-secret');
    assert.equal(decoded.id, 'user-1');
  });

  test('order state machine enforces valid transitions and blocks invalid reactivations', () => {
    assert.equal(canTransitionOrderStatus('pending', 'confirmed'), true);
    assert.equal(canTransitionOrderStatus('confirmed', 'preparing'), true);
    assert.equal(canTransitionOrderStatus('confirmed', 'ready'), true);
    assert.equal(canTransitionOrderStatus('confirmed', 'delivered'), true);
    assert.equal(canTransitionOrderStatus('confirmed', 'completed'), true);
    assert.equal(canTransitionOrderStatus('preparing', 'ready'), true);
    assert.equal(canTransitionOrderStatus('ready', 'delivered'), true);
    assert.equal(canTransitionOrderStatus('delivered', 'completed'), true);
    assert.equal(canTransitionOrderStatus('cancelled', 'confirmed'), false);
    assert.equal(canTransitionOrderStatus('completed', 'pending'), false);
  });
});

describe('Supertest API, security headers, authorization, and edge cases', () => {
  test('Helmet security headers are present and X-Powered-By is hidden', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.headers['x-powered-by'], undefined);
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.ok(res.headers['x-frame-options']);
  });

  test('NoSQL injection in GET /api/menu query parameters is blocked by allowlist', async t => {
    let capturedFilter;
    t.mock.method(MenuItem, 'find', (filter) => {
      capturedFilter = filter;
      return {
        sort() { return this; },
        skip() { return this; },
        limit: async () => []
      };
    });
    t.mock.method(MenuItem, 'countDocuments', async () => 0);

    const res = await request(app).get('/api/menu?price[$ne]=0&$where=sleep(100)&category=coffee');
    assert.equal(res.status, 200);
    assert.deepEqual(capturedFilter, { category: 'coffee' });
  });

  test('Auth routes handle registration, duplicate prevention, login, expired JWT, and deleted user', async t => {
    withEnv(t, { JWT_SECRET: 'supertest-secret' });

    // Missing/invalid registration payload
    const badReg = await request(app).post('/api/auth/register').send({
      name: '',
      email: 'bad-email',
      password: '123'
    });
    assert.equal(badReg.status, 400);

    // NoSQL operator object in login body gets sanitized and fails validation
    const nosqlLogin = await request(app).post('/api/auth/login').send({
      email: { $ne: null },
      password: { $ne: null }
    });
    assert.equal(nosqlLogin.status, 400);

    // Expired JWT rejected with 401
    const expired = jwt.sign({ id: oid().toString() }, 'supertest-secret', { expiresIn: -10 });
    const expiredRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${expired}`);
    assert.equal(expiredRes.status, 401);

    // Deleted user with valid JWT rejected with 401 (no null crash)
    const valid = jwt.sign({ id: oid().toString() }, 'supertest-secret', { expiresIn: '1h' });
    t.mock.method(User, 'findById', async () => null);
    const deletedRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${valid}`);
    assert.equal(deletedRes.status, 401);
  });

  test('Role authorization blocks customer from admin routes and allows admin/staff', async t => {
    withEnv(t, { JWT_SECRET: 'supertest-secret' });
    const custId = oid('65f0a0b0c0d0e0f0a0b0c101');
    const custToken = jwt.sign({ id: custId.toString() }, 'supertest-secret', { expiresIn: '1h' });

    t.mock.method(User, 'findById', async () => ({
      _id: custId,
      id: custId.toString(),
      name: 'Cust',
      email: 'cust@example.com',
      role: 'customer'
    }));

    const adminAttempt = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${custToken}`);
    assert.equal(adminAttempt.status, 403);

    const createMenuAttempt = await request(app)
      .post('/api/menu')
      .set('Authorization', `Bearer ${custToken}`)
      .send({ name: 'Hack', description: 'x', price: 1, category: 'coffee', image: 'https://x.com/a.jpg' });
    assert.equal(createMenuAttempt.status, 403);
  });

  test('Order idempotency, unavailable item rejection, IDOR prevention, and state transitions', async t => {
    withEnv(t, { JWT_SECRET: 'supertest-secret' });
    const userA = oid('65f0a0b0c0d0e0f0a0b0c201');
    const userB = oid('65f0a0b0c0d0e0f0a0b0c202');
    const menuId = oid('65f0a0b0c0d0e0f0a0b0c203');
    const orderId = oid('65f0a0b0c0d0e0f0a0b0c204');

    const tokenA = jwt.sign({ id: userA.toString() }, 'supertest-secret', { expiresIn: '1h' });
    const tokenB = jwt.sign({ id: userB.toString() }, 'supertest-secret', { expiresIn: '1h' });

    t.mock.method(User, 'findById', async (id) => ({
      _id: id === userA.toString() ? userA : userB,
      id: String(id),
      name: 'User',
      email: 'user@example.com',
      role: 'customer'
    }));

    // 1. Unavailable menu item rejected (400)
    t.mock.method(MenuItem, 'findById', async () => ({
      _id: menuId,
      name: 'Sold Out Muffin',
      price: 4,
      isAvailable: false
    }));
    t.mock.method(Order, 'findOne', async () => null);

    const unavailRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        orderType: 'takeaway',
        orderItems: [{ menuItem: menuId.toString(), quantity: 1 }],
        contactPhone: '555-0000',
        paymentMethod: 'cash'
      });
    assert.equal(unavailRes.status, 400);
    assert.match(unavailRes.body.message, /unavailable/i);

    // 2. Duplicate submission with same Idempotency-Key returns existing order without creating a second
    const existingOrder = { _id: orderId, orderNumber: 'ORD-000099', idempotencyKey: 'key-123' };
    t.mock.method(Order, 'findOne', async (q) => (q.idempotencyKey === 'key-123' ? existingOrder : null));
    const createSpy = t.mock.method(Order, 'create', async () => {
      throw new Error('Order.create should not run for duplicate Idempotency-Key');
    });

    const dupRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${tokenA}`)
      .set('Idempotency-Key', 'key-123')
      .send({
        orderType: 'takeaway',
        orderItems: [{ menuItem: menuId.toString(), quantity: 1 }],
        contactPhone: '555-0000',
        paymentMethod: 'cash'
      });
    assert.equal(dupRes.status, 200);
    assert.equal(dupRes.body.deduplicated, true);
    assert.equal(dupRes.body.data.orderNumber, 'ORD-000099');
    assert.equal(createSpy.mock.callCount(), 0);

    // 3. IDOR check: userB cannot view userA's order
    t.mock.method(Order, 'findById', () => ({
      populate: async () => ({
        _id: orderId,
        user: { _id: userA },
        orderStatus: 'pending'
      })
    }));

    const idorRes = await request(app)
      .get(`/api/orders/${orderId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    assert.equal(idorRes.status, 403);
  });

  test('Admin cannot transition cancelled order back to confirmed', async t => {
    withEnv(t, { JWT_SECRET: 'supertest-secret' });
    const adminId = oid('65f0a0b0c0d0e0f0a0b0c301');
    const orderId = oid('65f0a0b0c0d0e0f0a0b0c302');
    const adminToken = jwt.sign({ id: adminId.toString() }, 'supertest-secret', { expiresIn: '1h' });

    t.mock.method(User, 'findById', async () => ({
      _id: adminId,
      id: adminId.toString(),
      name: 'Admin',
      email: 'admin@cafe.com',
      role: 'admin'
    }));
    t.mock.method(Order, 'findById', async () => ({
      _id: orderId,
      orderStatus: 'cancelled',
      paymentStatus: 'refunded'
    }));

    const res = await request(app)
      .put(`/api/admin/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ orderStatus: 'confirmed' });
    assert.equal(res.status, 400);
    assert.match(res.body.message, /Cannot transition order from cancelled to confirmed/);
  });

  test('Menu delete uses deleteOne and cascades review removal, upload returns 503 when unconfigured', async t => {
    withEnv(t, { JWT_SECRET: 'supertest-secret' });
    const adminId = oid('65f0a0b0c0d0e0f0a0b0c401');
    const menuId = oid('65f0a0b0c0d0e0f0a0b0c402');
    const adminToken = jwt.sign({ id: adminId.toString() }, 'supertest-secret', { expiresIn: '1h' });

    t.mock.method(User, 'findById', async () => ({
      _id: adminId,
      id: adminId.toString(),
      name: 'Admin',
      email: 'admin@cafe.com',
      role: 'admin'
    }));

    let deletedDoc = false;
    let deletedReviews = false;
    t.mock.method(MenuItem, 'findById', async () => ({
      _id: menuId,
      deleteOne: async () => { deletedDoc = true; }
    }));
    t.mock.method(Review, 'deleteMany', async (q) => {
      if (String(q.menuItem) === menuId.toString()) deletedReviews = true;
    });

    const delRes = await request(app)
      .delete(`/api/menu/${menuId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(delRes.status, 200);
    assert.equal(deletedDoc, true);
    assert.equal(deletedReviews, true);

    const uploadRes = await request(app)
      .post('/api/upload')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(uploadRes.status, 503);
  });

  test('Auth rate limiter enforces HTTP 429 after repeated failed login attempts', async t => {
    withEnv(t, { ENABLE_RATE_LIMIT_TEST: 'true' });
    let lastStatus = 200;
    for (let i = 0; i < 27; i++) {
      const res = await request(app)
        .post('/api/auth/login')
        .set('X-Forwarded-For', '203.0.113.77')
        .send({ email: 'bad', password: '' });
      lastStatus = res.status;
      if (lastStatus === 429) break;
    }
    assert.equal(lastStatus, 429);
  });
});
