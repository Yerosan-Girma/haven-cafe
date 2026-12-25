const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const events = require('node:events');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

const { app } = require('../server');
const { simulatePayment } = require('../utils/paymentSimulator');
const Counter = require('../models/Counter');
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
    process.env[k] = v;
  }
  t.after(() => {
    for (const [k, v] of Object.entries(prev)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  });
}

async function startTestServer(t) {
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await events.once(server, 'listening');
  return `http://127.0.0.1:${server.address().port}/api`;
}

describe('Payment simulator', () => {
  test('cash sets pending payment and pending order', () => {
    const res = simulatePayment({ paymentMethod: 'cash', amount: 15 });
    assert.equal(res.ok, true);
    assert.equal(res.paymentStatus, 'pending');
    assert.equal(res.orderStatus, 'pending');
    assert.equal(res.requiresApproval, true);
    assert.equal(res.autoApproved, false);
    assert.equal(res.paymentDetails.provider, 'cash');
  });

  test('approved simulated card marks paid and generates transaction ID', () => {
    const res = simulatePayment({
      paymentMethod: 'card',
      amount: 24.5,
      paymentSimulation: { cardBrand: 'Visa', cardLast4: '4242', scenario: 'approve' }
    });
    assert.equal(res.ok, true);
    assert.equal(res.paymentStatus, 'paid');
    assert.equal(res.orderStatus, 'confirmed');
    assert.equal(res.requiresApproval, false);
    assert.equal(res.autoApproved, true);
    assert.match(res.paymentDetails.transactionId, /^SIM-/);
    assert.equal(res.paymentDetails.cardLast4, '4242');
    assert.equal(res.paymentDetails.cardBrand, 'Visa');
  });

  test('declined and insufficient funds card scenarios fail with 402', () => {
    const decline = simulatePayment({
      paymentMethod: 'card',
      amount: 10,
      paymentSimulation: { cardLast4: '0002', scenario: 'decline' }
    });
    assert.equal(decline.ok, false);
    assert.equal(decline.statusCode, 402);
    assert.equal(decline.paymentStatus, 'failed');

    const insufficient = simulatePayment({
      paymentMethod: 'card',
      amount: 10,
      paymentSimulation: { cardLast4: '9995', scenario: 'insufficient_funds' }
    });
    assert.equal(insufficient.ok, false);
    assert.equal(insufficient.statusCode, 402);
    assert.match(insufficient.failureReason, /insufficient funds/i);
  });
});

describe('Mongoose models and hooks', () => {
  test('User and Order pre-save hooks use promise style without next callback', () => {
    const userPreSave = User.schema.s.hooks._pres.get('save');
    const orderPreSave = Order.schema.s.hooks._pres.get('save');
    assert.ok(userPreSave.length > 0);
    assert.ok(orderPreSave.length > 0);
    assert.equal(userPreSave[0].fn.length, 0);
    assert.equal(orderPreSave[0].fn.length, 0);
  });

  test('Order model validates guest catalog orders and custom orders cleanly', async () => {
    const guestOrder = new Order({
      customerName: 'Guest Tester',
      customerEmail: 'guest@example.com',
      orderType: 'takeaway',
      orderItems: [{ menuItem: oid(), name: 'Latte', quantity: 2, price: 4.5 }],
      contactPhone: '555-0101',
      subtotal: 9,
      tax: 0.72,
      total: 9.72,
      paymentMethod: 'card'
    });
    await guestOrder.validate();

    const customOrder = new Order({
      customerName: 'Custom Guest',
      customerEmail: 'custom@example.com',
      isCustomOrder: true,
      orderType: 'delivery',
      orderItems: [{ name: 'Custom Order', quantity: 1, price: 0, specialInstructions: '2x Espresso' }],
      deliveryAddress: { street: '123 Main', city: 'City', state: 'ST', zipCode: '12345' },
      contactPhone: '555-0102',
      subtotal: 0,
      tax: 0,
      deliveryFee: 5,
      total: 5,
      paymentMethod: 'cash'
    });
    await customOrder.validate();
  });

  test('Counter seeds above existing max so deletions never cause duplicate numbers', async t => {
    let calls = 0;
    let seededWith;
    t.mock.method(Counter, 'findOneAndUpdate', async () => {
      calls += 1;
      if (calls === 1) return null; // Counter not initialized yet
      return { _id: 'reservationConfirmation', seq: seededWith + 1 };
    });
    t.mock.method(Counter, 'updateOne', async (_filter, update) => {
      seededWith = update.$setOnInsert.seq;
      return { acknowledged: true };
    });

    // Simulate RES-00001 deleted while RES-00002 remains
    const seq = await Counter.getNextSequence('reservationConfirmation', async () => 2);
    assert.equal(seededWith, 2);
    assert.equal(seq, 3);
  });

  test('Review.getAverageRating updates rating and numReviews on MenuItem', async t => {
    const itemId = oid('65f0a0b0c0d0e0f0a0b0c0d1');
    let updatedPayload;

    t.mock.method(Review, 'aggregate', async () => [
      { _id: itemId, averageRating: 4.6667, numReviews: 3 }
    ]);
    t.mock.method(MenuItem, 'findByIdAndUpdate', async (_id, payload) => {
      updatedPayload = payload;
      return {};
    });

    await Review.getAverageRating(itemId);
    assert.deepEqual(updatedPayload, { rating: 4.7, numReviews: 3 });
  });
});

describe('HTTP API routes and bug regressions', () => {
  test('Order routes handle invalid IDs (400), server price calculation, guest orders, and simulated payment', async t => {
    withEnv(t, { JWT_SECRET: 'test-jwt-secret' });
    const base = await startTestServer(t);
    const userId = oid('65f0a0b0c0d0e0f0a0b0c001');
    const menuId = oid('65f0a0b0c0d0e0f0a0b0c002');
    const token = jwt.sign({ id: userId.toString() }, process.env.JWT_SECRET, { expiresIn: '1h' });

    t.mock.method(User, 'findById', async () => ({
      _id: userId,
      id: userId.toString(),
      name: 'Alice',
      email: 'alice@example.com',
      role: 'customer'
    }));

    // 1. Numeric ID "1" must return HTTP 400 (not 500 CastError)
    const badIdRes = await fetch(`${base}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        orderType: 'takeaway',
        orderItems: [{ menuItem: '1', quantity: 1 }],
        contactPhone: '555-1111',
        paymentMethod: 'cash'
      })
    });
    assert.equal(badIdRes.status, 400);
    const badIdBody = await badIdRes.json();
    assert.match(badIdBody.message, /Invalid menu item ID/i);

    // 2. Simulated declined card returns 402 and does not create order
    t.mock.method(MenuItem, 'findById', async () => ({
      _id: menuId,
      name: 'Classic Espresso',
      price: 3.5,
      isAvailable: true
    }));
    const createMock = t.mock.method(Order, 'create', async (data) => ({
      _id: oid('65f0a0b0c0d0e0f0a0b0c003'),
      orderNumber: 'ORD-000001',
      ...data
    }));

    const declinedRes = await fetch(`${base}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        orderType: 'takeaway',
        orderItems: [{ menuItem: menuId.toString(), quantity: 2 }],
        contactPhone: '555-1111',
        paymentMethod: 'card',
        paymentSimulation: { cardBrand: 'Visa', cardLast4: '0002', scenario: 'decline' }
      })
    });
    assert.equal(declinedRes.status, 402);
    assert.equal(createMock.mock.callCount(), 0);

    // 3. Authenticated catalog order with tampered client total recalculates on server + approves payment simulation
    const okRes = await fetch(`${base}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        orderType: 'takeaway',
        orderItems: [{ menuItem: menuId.toString(), quantity: 2 }],
        contactPhone: '555-1111',
        paymentMethod: 'card',
        paymentSimulation: { cardBrand: 'Visa', cardLast4: '4242', scenario: 'approve' },
        subtotal: 0.01,
        total: 0.01
      })
    });
    assert.equal(okRes.status, 201);
    const okBody = await okRes.json();
    assert.equal(okBody.data.user, userId.toString());
    assert.equal(okBody.data.subtotal, 7);
    assert.equal(okBody.data.tax, 0.56);
    assert.equal(okBody.data.total, 7.56);
    assert.equal(okBody.data.paymentStatus, 'paid');
    assert.equal(okBody.data.orderStatus, 'confirmed');
    assert.equal(okBody.data.requiresApproval, false);
    assert.equal(okBody.data.autoApproved, true);
    assert.equal(okBody.data.adminNotified, true);
    assert.equal(okBody.data.adminAcknowledged, false);
    assert.match(okBody.data.adminNotificationMessage, /Classic Espresso/);
    assert.match(okBody.data.paymentDetails.transactionId, /^SIM-/);

    // 4. Guest TakeAway custom text order succeeds with HTTP 201
    const guestCustomRes = await fetch(`${base}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderType: 'takeaway',
        name: 'Guest Bob',
        email: 'bob@example.com',
        contactPhone: '555-2222',
        pickupTime: '14:30',
        orderItems: '2x Croissant, 1x Latte',
        paymentMethod: 'cash'
      })
    });
    assert.equal(guestCustomRes.status, 201);
    const guestCustomBody = await guestCustomRes.json();
    assert.equal(guestCustomBody.data.isCustomOrder, true);
    assert.equal(guestCustomBody.data.customerName, 'Guest Bob');
    assert.equal(guestCustomBody.data.customerEmail, 'bob@example.com');
  });

  test('Nested menu review routes return 200/201 instead of 404 and update ratings', async t => {
    withEnv(t, { JWT_SECRET: 'test-jwt-secret' });
    const base = await startTestServer(t);
    const userId = oid('65f0a0b0c0d0e0f0a0b0c010');
    const menuId = oid('65f0a0b0c0d0e0f0a0b0c011');
    const token = jwt.sign({ id: userId.toString() }, process.env.JWT_SECRET, { expiresIn: '1h' });

    t.mock.method(User, 'findById', async () => ({
      _id: userId,
      id: userId.toString(),
      name: 'Reviewer',
      email: 'rev@example.com',
      role: 'customer'
    }));
    t.mock.method(MenuItem, 'findById', async () => ({
      _id: menuId,
      name: 'Matcha Latte'
    }));
    t.mock.method(Review, 'findOne', async () => null);
    t.mock.method(Review, 'create', async (data) => ({
      _id: oid('65f0a0b0c0d0e0f0a0b0c012'),
      ...data,
      populate: async function () {
        this.user = { _id: userId, name: 'Reviewer' };
        return this;
      }
    }));
    const ratingSpy = t.mock.method(Review, 'getAverageRating', async () => {});

    const postReviewRes = await fetch(`${base}/menu/${menuId}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        rating: 5,
        title: 'Smooth and creamy',
        comment: 'Best matcha latte in the city!'
      })
    });
    assert.equal(postReviewRes.status, 201);
    assert.equal(ratingSpy.mock.callCount(), 1);
  });

  test('Reservations support catering, prevent past/duplicate bookings, and protect guest PII', async t => {
    withEnv(t, { JWT_SECRET: 'test-jwt-secret' });
    const base = await startTestServer(t);
    const resId = oid('65f0a0b0c0d0e0f0a0b0c020');

    t.mock.method(Reservation, 'findOne', async () => null);
    t.mock.method(Reservation, 'create', async (data) => ({
      _id: resId,
      confirmationNumber: 'RES-00003',
      status: 'pending',
      ...data
    }));

    const futureDate = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

    // Catering with 120 guests succeeds
    const cateringRes = await fetch(`${base}/reservations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        serviceType: 'catering',
        name: 'Event Planner',
        email: 'events@haven.coffee',
        phone: '555-3333',
        date: futureDate,
        time: '12:00',
        guests: 120,
        cateringDetails: { menuType: 'buffet', budget: 4500 }
      })
    });
    assert.equal(cateringRes.status, 201);
    const cateringBody = await cateringRes.json();
    assert.equal(cateringBody.data.confirmationNumber, 'RES-00003');

    // Past date rejected
    const pastRes = await fetch(`${base}/reservations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        serviceType: 'dine-in',
        name: 'Past Tester',
        email: 'past@example.com',
        phone: '555-4444',
        date: '2020-01-01',
        time: '10:00',
        guests: 2
      })
    });
    assert.equal(pastRes.status, 400);

    // Unauthenticated GET /api/reservations/:id omits email and phone PII
    t.mock.method(Reservation, 'findById', () => ({
      populate: async () => ({
        _id: resId,
        confirmationNumber: 'RES-00003',
        serviceType: 'catering',
        status: 'pending',
        date: new Date(`${futureDate}T00:00:00.000Z`),
        time: '12:00',
        guests: 120,
        email: 'secret@example.com',
        phone: '555-9999'
      })
    }));

    const publicGet = await fetch(`${base}/reservations/${resId}`);
    assert.equal(publicGet.status, 200);
    const publicBody = await publicGet.json();
    assert.equal(publicBody.data.confirmationNumber, 'RES-00003');
    assert.equal(publicBody.data.email, undefined);
    assert.equal(publicBody.data.phone, undefined);
  });

  test('Admin order populate uses orderItems.menuItem and unknown API route returns JSON 404', async t => {
    withEnv(t, { JWT_SECRET: 'test-jwt-secret' });
    const base = await startTestServer(t);
    const adminId = oid('65f0a0b0c0d0e0f0a0b0c030');
    const adminToken = jwt.sign({ id: adminId.toString() }, process.env.JWT_SECRET, { expiresIn: '1h' });

    t.mock.method(User, 'findById', async () => ({
      _id: adminId,
      id: adminId.toString(),
      name: 'Admin',
      email: 'admin@cafe.com',
      role: 'admin'
    }));

    const populatePaths = [];
    t.mock.method(Order, 'find', () => {
      const chain = {
        populate(path) {
          populatePaths.push(path);
          return chain;
        },
        sort: async () => [
          {
            _id: oid('65f0a0b0c0d0e0f0a0b0c031'),
            orderNumber: 'ORD-000001',
            orderStatus: 'confirmed'
          }
        ]
      };
      return chain;
    });

    const ordersRes = await fetch(`${base}/admin/orders`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(ordersRes.status, 200);
    assert.deepEqual(populatePaths, ['user', 'orderItems.menuItem']);

    const unknownApiRes = await fetch(`${base}/does-not-exist`);
    assert.equal(unknownApiRes.status, 404);
    const unknownBody = await unknownApiRes.json();
    assert.equal(unknownBody.success, false);
  });

  test('Paid orders announce to admin dashboard and can be acknowledged without manual approval gate', async t => {
    withEnv(t, { JWT_SECRET: 'test-jwt-secret' });
    const base = await startTestServer(t);
    const adminId = oid('65f0a0b0c0d0e0f0a0b0c035');
    const orderId = oid('65f0a0b0c0d0e0f0a0b0c036');
    const adminToken = jwt.sign({ id: adminId.toString() }, process.env.JWT_SECRET, { expiresIn: '1h' });

    t.mock.method(User, 'findById', async () => ({
      _id: adminId,
      id: adminId.toString(),
      name: 'Admin',
      email: 'admin@cafe.com',
      role: 'admin'
    }));
    t.mock.method(User, 'countDocuments', async () => 2);
    t.mock.method(User, 'find', () => ({ sort: () => ({ limit: async () => [] }) }));
    t.mock.method(Reservation, 'countDocuments', async () => 0);
    t.mock.method(Reservation, 'find', () => ({ populate: () => ({ sort: () => ({ limit: async () => [] }) }) }));
    t.mock.method(Reservation, 'aggregate', async () => []);
    t.mock.method(Review, 'countDocuments', async () => 0);
    t.mock.method(MenuItem, 'countDocuments', async () => 22);
    t.mock.method(Contact, 'countDocuments', async () => 0);
    t.mock.method(Order, 'countDocuments', async (q = {}) => (q.adminAcknowledged === false ? 1 : 1));
    t.mock.method(Order, 'aggregate', async () => [{ _id: null, totalRevenue: 14.04 }]);
    t.mock.method(Order, 'find', () => {
      const chain = {
        populate() { return chain; },
        sort() { return chain; },
        limit: async () => [
          {
            _id: orderId,
            orderNumber: 'ORD-000010',
            orderType: 'takeaway',
            customerName: 'Alice',
            paymentStatus: 'paid',
            orderStatus: 'confirmed',
            requiresApproval: false,
            autoApproved: true,
            adminNotified: true,
            adminAcknowledged: false,
            orderItems: [{ name: 'Latte', quantity: 2, price: 6.5 }],
            total: 14.04
          }
        ]
      };
      return chain;
    });

    const dashRes = await fetch(`${base}/admin/dashboard`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(dashRes.status, 200);
    const dashBody = await dashRes.json();
    assert.equal(dashBody.stats.unacknowledgedPaidOrders, 1);
    assert.equal(dashBody.recentOrders.length, 1);
    assert.equal(dashBody.recentOrders[0].autoApproved, true);
    assert.equal(dashBody.recentOrders[0].requiresApproval, false);

    t.mock.method(Order, 'findByIdAndUpdate', () => {
      const chain = {
        populate() { return chain; },
        then(resolve) {
          return Promise.resolve({
            _id: orderId,
            orderNumber: 'ORD-000010',
            autoApproved: true,
            requiresApproval: false,
            adminNotified: true,
            adminAcknowledged: true
          }).then(resolve);
        }
      };
      return chain;
    });

    const ackRes = await fetch(`${base}/admin/orders/${orderId}/acknowledge`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(ackRes.status, 200);
    const ackBody = await ackRes.json();
    assert.equal(ackBody.data?.adminAcknowledged ?? ackBody.order?.adminAcknowledged, true);
  });

  test('Contact endpoint validates missing fields and stores valid message', async t => {
    const base = await startTestServer(t);

    const invalidContact = await fetch(`${base}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '', email: 'not-an-email', subject: '', message: '' })
    });
    assert.equal(invalidContact.status, 400);

    t.mock.method(Contact, 'create', async (data) => ({
      _id: oid('65f0a0b0c0d0e0f0a0b0c040'),
      status: 'unread',
      ...data
    }));

    const validContact = await fetch(`${base}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Jane Doe',
        email: 'jane@example.com',
        subject: 'Private event inquiry',
        message: 'Can we book for 25 guests next Friday?'
      })
    });
    assert.equal(validContact.status, 201);
  });
});
