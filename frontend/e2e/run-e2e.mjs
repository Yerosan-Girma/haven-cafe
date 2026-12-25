import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(__dirname, '..');
const backendRoot = path.resolve(frontendRoot, '..', 'backend');
const DIST_DIR = path.join(frontendRoot, 'dist');

const require = createRequire(path.join(frontendRoot, 'package.json'));
const backendRequire = createRequire(path.join(backendRoot, 'package.json'));

const { chromium } = require('playwright');
const lighthouseModule = require('lighthouse');
const lighthouse = lighthouseModule.default || lighthouseModule;
const chromeLauncher = require('chrome-launcher');
const jwt = backendRequire('jsonwebtoken');
const { simulatePayment } = backendRequire('./utils/paymentSimulator');
const { canTransitionOrderStatus } = backendRequire('./utils/orderStateMachine');
const rawMenu = backendRequire('./data/menu.json');

const JWT_SECRET = 'qa-e2e-local-secret-only';

function createQAState() {
  const users = [
    {
      _id: '65f0a0b0c0d0e0f0a0b00001',
      name: 'QA Admin',
      email: 'qa-admin@haven.test',
      password: 'qa-password-123',
      role: 'admin',
      phone: '555-0100',
      createdAt: new Date().toISOString(),
    },
  ];
  const menuItems = rawMenu.map((item) => ({
    _id: crypto.createHash('sha256').update('haven-cafe/v1/' + item.name).digest('hex').slice(0, 24),
    rating: 0,
    numReviews: 0,
    isAvailable: true,
    isVegetarian: false,
    ...item,
    createdAt: new Date().toISOString(),
  }));
  const orders = [];
  const reservations = [];
  const reviews = [];
  const contacts = [];
  let orderSeq = 1;
  let resSeq = 1;

  return {
    users,
    menuItems,
    orders,
    reservations,
    reviews,
    contacts,
    nextOrderNum: () => `ORD-${String(orderSeq++).padStart(6, '0')}`,
    nextResNum: () => `RES-${String(resSeq++).padStart(5, '0')}`,
    idempotencyMap: new Map(),
  };
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
};

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization,Idempotency-Key',
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (c) => { raw += c; });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
    });
  });
}

function startServers(getState) {
  const getAuthUser = (req, state) => {
    const auth = req.headers.authorization || '';
    if (!auth.startsWith('Bearer ')) return null;
    try {
      const decoded = jwt.verify(auth.slice(7), JWT_SECRET);
      return state.users.find((u) => u._id === decoded.id) || null;
    } catch {
      return 'INVALID';
    }
  };

  const apiServer = http.createServer(async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type,Authorization,Idempotency-Key',
      });
      return res.end();
    }

    const state = getState();
    const url = new URL(req.url, 'http://localhost:5000');
    const p = url.pathname;
    const authCheck = getAuthUser(req, state);
    const currentUser = authCheck === 'INVALID' ? null : authCheck;

    if (p === '/api/auth/register' && req.method === 'POST') {
      const body = await readBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      if (!body.name || !email || !body.password || body.password.length < 6) {
        return sendJson(res, 400, { success: false, message: 'Invalid registration input' });
      }
      if (state.users.some((u) => u.email === email)) {
        return sendJson(res, 400, { success: false, message: 'User already exists' });
      }
      const user = {
        _id: crypto.randomBytes(12).toString('hex'),
        name: body.name,
        email,
        password: body.password,
        phone: body.phone || '',
        role: 'customer',
        createdAt: new Date().toISOString(),
      };
      state.users.push(user);
      const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '1d' });
      return sendJson(res, 201, {
        success: true,
        token,
        user: { id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone },
      });
    }

    if (p === '/api/auth/login' && req.method === 'POST') {
      const body = await readBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      const user = state.users.find((u) => u.email === email && u.password === body.password);
      if (!user) {
        return sendJson(res, 401, { success: false, message: 'Invalid credentials' });
      }
      const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '1d' });
      return sendJson(res, 200, {
        success: true,
        token,
        user: { id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone },
      });
    }

    if (p === '/api/auth/me' && req.method === 'GET') {
      if (authCheck === 'INVALID' || !currentUser) {
        return sendJson(res, 401, { success: false, message: 'Not authorized' });
      }
      return sendJson(res, 200, {
        success: true,
        user: { id: currentUser._id, name: currentUser.name, email: currentUser.email, role: currentUser.role, phone: currentUser.phone },
      });
    }

    if (p === '/api/menu' && req.method === 'GET') {
      return sendJson(res, 200, { success: true, count: state.menuItems.length, total: state.menuItems.length, pagination: {}, data: state.menuItems });
    }
    if (p === '/api/menu/featured' && req.method === 'GET') {
      const featured = state.menuItems.filter((m) => m.isFeatured && m.isAvailable !== false);
      return sendJson(res, 200, { success: true, count: featured.length, data: featured });
    }
    if (p === '/api/menu' && req.method === 'POST') {
      if (!currentUser || !['admin', 'staff'].includes(currentUser.role)) {
        return sendJson(res, currentUser ? 403 : 401, { success: false, message: 'Forbidden' });
      }
      const body = await readBody(req);
      const item = {
        _id: crypto.randomBytes(12).toString('hex'),
        rating: 0,
        numReviews: 0,
        isAvailable: true,
        ...body,
        price: Number(body.price),
        createdAt: new Date().toISOString(),
      };
      state.menuItems.unshift(item);
      return sendJson(res, 201, { success: true, data: item });
    }
    const menuMatch = p.match(/^\/api\/menu\/([a-f0-9]{24})$/);
    if (menuMatch) {
      const item = state.menuItems.find((m) => m._id === menuMatch[1]);
      if (!item) return sendJson(res, 404, { success: false, message: 'Menu item not found' });
      if (req.method === 'GET') return sendJson(res, 200, { success: true, data: item });
      if (!currentUser || !['admin', 'staff'].includes(currentUser.role)) {
        return sendJson(res, 403, { success: false, message: 'Forbidden' });
      }
      if (req.method === 'PUT') {
        const body = await readBody(req);
        Object.assign(item, body);
        if (body.price !== undefined) item.price = Number(body.price);
        return sendJson(res, 200, { success: true, data: item });
      }
      if (req.method === 'DELETE') {
        state.menuItems = state.menuItems.filter((m) => m._id !== menuMatch[1]);
        return sendJson(res, 200, { success: true, data: {} });
      }
    }

    const revMatch = p.match(/^\/api\/menu\/([a-f0-9]{24})\/reviews$/);
    if (revMatch) {
      if (req.method === 'GET') {
        const list = state.reviews.filter((r) => r.menuItem === revMatch[1]);
        return sendJson(res, 200, { success: true, count: list.length, data: list });
      }
      if (req.method === 'POST') {
        if (!currentUser) return sendJson(res, 401, { success: false, message: 'Unauthorized' });
        const body = await readBody(req);
        const rev = {
          _id: crypto.randomBytes(12).toString('hex'),
          menuItem: revMatch[1],
          user: { _id: currentUser._id, name: currentUser.name },
          rating: Number(body.rating),
          title: body.title,
          comment: body.comment,
          createdAt: new Date().toISOString(),
        };
        state.reviews.unshift(rev);
        const item = state.menuItems.find((m) => m._id === revMatch[1]);
        const allForItem = state.reviews.filter((r) => r.menuItem === revMatch[1]);
        if (item) {
          item.numReviews = allForItem.length;
          item.rating = Math.round((allForItem.reduce((s, r) => s + r.rating, 0) / allForItem.length) * 10) / 10;
        }
        return sendJson(res, 201, { success: true, data: rev });
      }
    }

    if (p === '/api/orders' && req.method === 'POST') {
      const body = await readBody(req);
      const idemp = req.headers['idempotency-key'];
      if (idemp && state.idempotencyMap.has(idemp)) {
        return sendJson(res, 200, { success: true, deduplicated: true, data: state.idempotencyMap.get(idemp) });
      }

      let subtotal = 0;
      const items = [];
      if (Array.isArray(body.orderItems)) {
        for (const line of body.orderItems) {
          const found = state.menuItems.find((m) => m._id === line.menuItem);
          if (!found) return sendJson(res, 400, { success: false, message: `Invalid menu item ID: ${line.menuItem}` });
          if (found.isAvailable === false) return sendJson(res, 400, { success: false, message: `${found.name} is currently unavailable` });
          const qty = Number(line.quantity) || 1;
          items.push({ menuItem: found._id, name: found.name, quantity: qty, price: found.price });
          subtotal += found.price * qty;
        }
      } else if (typeof body.orderItems === 'string') {
        items.push({ name: 'Custom Order', quantity: 1, price: 0, specialInstructions: body.orderItems });
      }

      subtotal = Math.round(subtotal * 100) / 100;
      const tax = Math.round(subtotal * 0.08 * 100) / 100;
      const deliveryFee = body.orderType === 'delivery' ? (subtotal > 30 ? 0 : 5) : 0;
      const total = Math.round((subtotal + tax + deliveryFee) * 100) / 100;

      const sim = simulatePayment({ paymentMethod: body.paymentMethod, amount: total, paymentSimulation: body.paymentSimulation });
      if (!sim.ok) {
        return sendJson(res, 402, { success: false, message: sim.failureReason, paymentStatus: sim.paymentStatus });
      }

      const order = {
        _id: crypto.randomBytes(12).toString('hex'),
        orderNumber: state.nextOrderNum(),
        user: currentUser ? { _id: currentUser._id, name: currentUser.name, email: currentUser.email } : undefined,
        customerName: body.name || currentUser?.name || 'Guest',
        customerEmail: body.email || currentUser?.email || '',
        orderType: body.orderType,
        orderItems: items,
        contactPhone: body.contactPhone,
        subtotal,
        tax,
        deliveryFee,
        total,
        paymentMethod: body.paymentMethod,
        paymentStatus: sim.paymentStatus,
        paymentDetails: sim.paymentDetails,
        orderStatus: sim.orderStatus,
        requiresApproval: sim.paymentStatus !== 'paid',
        autoApproved: sim.paymentStatus === 'paid',
        adminNotified: true,
        adminAcknowledged: false,
        createdAt: new Date().toISOString(),
      };
      state.orders.unshift(order);
      if (idemp) state.idempotencyMap.set(idemp, order);
      return sendJson(res, 201, { success: true, data: order });
    }

    if (p === '/api/orders/myorders' && req.method === 'GET') {
      if (!currentUser) return sendJson(res, 401, { success: false, message: 'Unauthorized' });
      const mine = state.orders.filter((o) => o.user?._id === currentUser._id);
      return sendJson(res, 200, { success: true, count: mine.length, data: mine });
    }

    if (p === '/api/reservations' && req.method === 'POST') {
      const body = await readBody(req);
      const reservation = {
        _id: crypto.randomBytes(12).toString('hex'),
        confirmationNumber: state.nextResNum(),
        user: currentUser?._id,
        status: 'pending',
        ...body,
        createdAt: new Date().toISOString(),
      };
      state.reservations.unshift(reservation);
      return sendJson(res, 201, { success: true, data: reservation });
    }
    if (p === '/api/reservations/myreservations' && req.method === 'GET') {
      if (!currentUser) return sendJson(res, 401, { success: false, message: 'Unauthorized' });
      const mine = state.reservations.filter((r) => r.user === currentUser._id);
      return sendJson(res, 200, { success: true, count: mine.length, data: mine });
    }

    if (p === '/api/contact' && req.method === 'POST') {
      const body = await readBody(req);
      const contact = { _id: crypto.randomBytes(12).toString('hex'), status: 'unread', ...body, createdAt: new Date().toISOString() };
      state.contacts.unshift(contact);
      return sendJson(res, 201, { success: true, data: contact, message: 'Sent!' });
    }
    if (p === '/api/contact' && req.method === 'GET') {
      if (!currentUser || !['admin', 'staff'].includes(currentUser.role)) return sendJson(res, 403, { success: false, message: 'Forbidden' });
      return sendJson(res, 200, { success: true, count: state.contacts.length, data: state.contacts });
    }

    if (p.startsWith('/api/admin')) {
      if (!currentUser || !['admin', 'staff'].includes(currentUser.role)) {
        return sendJson(res, currentUser ? 403 : 401, { success: false, message: 'Forbidden' });
      }
      if (p === '/api/admin/dashboard') {
        const totalRevenue = state.orders
          .filter((o) => o.orderStatus !== 'cancelled')
          .reduce((s, o) => s + Number(o.total || 0), 0);
        return sendJson(res, 200, {
          success: true,
          stats: {
            totalUsers: state.users.length,
            totalReservations: state.reservations.length,
            pendingReservations: state.reservations.filter((r) => r.status === 'pending').length,
            confirmedReservations: state.reservations.filter((r) => r.status === 'confirmed').length,
            totalOrders: state.orders.length,
            pendingOrders: state.orders.filter((o) => o.orderStatus === 'pending').length,
            autoApprovedOrders: state.orders.filter((o) => o.autoApproved && o.orderStatus !== 'cancelled').length,
            unacknowledgedPaidOrders: state.orders.filter((o) => o.paymentStatus === 'paid' && !o.adminAcknowledged && o.orderStatus !== 'cancelled').length,
            totalReviews: state.reviews.length,
            totalMenuItems: state.menuItems.length,
            unreadContacts: state.contacts.filter((c) => c.status === 'unread').length,
            totalRevenue: Math.round(totalRevenue * 100) / 100,
          },
          recentOrders: state.orders.slice(0, 8),
          recentReservations: state.reservations.slice(0, 5),
          recentUsers: state.users.slice(0, 5),
          potentialConflicts: [],
        });
      }
      if (p === '/api/admin/users') return sendJson(res, 200, { success: true, count: state.users.length, users: state.users });
      if (p === '/api/admin/reservations') return sendJson(res, 200, { success: true, count: state.reservations.length, reservations: state.reservations });
      if (p === '/api/admin/orders') return sendJson(res, 200, { success: true, count: state.orders.length, orders: state.orders });

      const ordAckMatch = p.match(/^\/api\/admin\/orders\/([a-f0-9]+)\/acknowledge$/);
      if (ordAckMatch && req.method === 'PUT') {
        const order = state.orders.find((o) => o._id === ordAckMatch[1]);
        if (!order) return sendJson(res, 404, { success: false, message: 'Order not found' });
        order.adminNotified = true;
        order.adminAcknowledged = true;
        order.adminAcknowledgedAt = new Date().toISOString();
        return sendJson(res, 200, { success: true, order });
      }

      const ordStatusMatch = p.match(/^\/api\/admin\/orders\/([a-f0-9]+)\/status$/);
      if (ordStatusMatch && req.method === 'PUT') {
        const order = state.orders.find((o) => o._id === ordStatusMatch[1]);
        if (!order) return sendJson(res, 404, { success: false, message: 'Order not found' });
        const body = await readBody(req);
        const nextStatus = body.orderStatus || body.status;
        if (nextStatus && !canTransitionOrderStatus(order.orderStatus, nextStatus)) {
          return sendJson(res, 400, { success: false, message: `Cannot transition order from ${order.orderStatus} to ${nextStatus}` });
        }
        if (nextStatus) order.orderStatus = nextStatus;
        if (body.paymentStatus) order.paymentStatus = body.paymentStatus;
        return sendJson(res, 200, { success: true, order });
      }
    }

    return sendJson(res, 404, { success: false, message: `Not found: ${p}` });
  });

  const webServer = http.createServer((req, res) => {
    const urlPath = new URL(req.url, 'http://127.0.0.1:4173').pathname;
    let filePath = path.join(DIST_DIR, urlPath === '/' ? 'index.html' : urlPath);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(DIST_DIR, 'index.html');
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });

  return new Promise((resolve) => {
    apiServer.listen(0, '127.0.0.1', () => {
      webServer.listen(0, '127.0.0.1', () =>
        resolve({
          apiServer,
          webServer,
          apiPort: apiServer.address().port,
          webPort: webServer.address().port,
        })
      );
    });
  });
}

async function runBrowserE2E(channel, { apiPort, webPort }) {
  const webOrigin = `http://127.0.0.1:${webPort}`;
  const browser = await chromium.launch({ channel, headless: true });
  const results = { browser: channel, scenarios: [], viewports: [] };
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await context.route('http://localhost:5000/api/**', async (route) => {
      const req = route.request();
      const targetUrl = req.url().replace('http://localhost:5000', `http://127.0.0.1:${apiPort}`);
      if (req.method() === 'OPTIONS') {
        return route.fulfill({
          status: 204,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type,Authorization,Idempotency-Key',
          },
        });
      }
      const fwdHeaders = { ...req.headers() };
      delete fwdHeaders.host;
      delete fwdHeaders['content-length'];
      const res = await fetch(targetUrl, {
        method: req.method(),
        headers: fwdHeaders,
        body: req.postDataBuffer() ?? undefined,
      });
      const body = Buffer.from(await res.arrayBuffer());
      const respHeaders = {};
      res.headers.forEach((value, key) => {
        if (!['content-encoding', 'transfer-encoding'].includes(key.toLowerCase())) {
          respHeaders[key] = value;
        }
      });
      return route.fulfill({
        status: res.status,
        headers: respHeaders,
        body,
      });
    });

    const page = await context.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(e.message));

    const custEmail = `e2e-${channel}-${Date.now()}@haven.test`;
    await page.goto(`${webOrigin}/register`, { waitUntil: 'networkidle' });
    await page.fill('#reg-name', 'E2E Customer');
    await page.fill('#reg-email', custEmail);
    await page.fill('#reg-phone', '555-888-9999');
    await page.fill('#reg-password', 'Pass1234!');
    await page.fill('#reg-confirm-password', 'Pass1234!');
    await page.click('button[type="submit"]');
    await page.waitForURL(`${webOrigin}/`);

    await page.goto(`${webOrigin}/menu`, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=Classic Espresso');
    await page.locator('button:has-text("Add"):enabled').first().click();

    await page.click('button[aria-label="Open cart"]:visible');
    await page.waitForSelector('text=Your Order');
    await page.click('button:has-text("Proceed to Checkout")');
    await page.waitForURL(`${webOrigin}/checkout`);

    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('text=Classic Espresso');

    await page.click('button:has-text("Card (Simulated)")');
    await page.click('button:has-text("Simulate Decline")');
    await page.click('button:has-text("Place Order")');
    await page.waitForSelector('text=Simulated card payment was declined');

    await page.click('button:has-text("Approve Visa")');
    await page.click('button:has-text("Place Order")');
    await page.waitForSelector('text=Order Placed Successfully!');
    await page.waitForSelector('text=Auto-Approved (No Approval Needed)');
    const orderNumText = await page.locator('.font-mono.font-bold.text-amber-700').textContent();
    results.scenarios.push({ name: 'Scenario A: Customer Order & Payment Simulation', status: 'PASS', detail: orderNumText?.trim() });

    await page.goto(`${webOrigin}/account`, { waitUntil: 'networkidle' });
    await page.waitForSelector(`text=${orderNumText?.trim()}`);
    results.scenarios.push({ name: 'Customer Order History (/account)', status: 'PASS' });

    const concurrentStatuses = await page.evaluate(async () => {
      const menuRes = await fetch('http://localhost:5000/api/menu');
      const menuJson = await menuRes.json();
      const firstId = menuJson.data[0]._id;
      const calls = Array.from({ length: 5 }, (_, idx) =>
        fetch('http://localhost:5000/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Idempotency-Key': `conc-${idx}-${Date.now()}` },
          body: JSON.stringify({
            orderType: 'takeaway',
            name: `Concurrent ${idx}`,
            email: `conc${idx}@haven.test`,
            contactPhone: '555-0100',
            paymentMethod: 'cash',
            orderItems: [{ menuItem: firstId, quantity: 1 }],
          }),
        }).then((r) => r.status)
      );
      return Promise.all(calls);
    });
    results.scenarios.push({
      name: 'Scenario D: Concurrent 5 Simultaneous Orders',
      status: concurrentStatuses.every((s) => s === 201) ? 'PASS' : 'FAIL',
      detail: concurrentStatuses.join(','),
    });

    await page.goto(`${webOrigin}/checkout`, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=Your cart is empty');
    results.scenarios.push({ name: 'Scenario D: Empty cart checkout state', status: 'PASS' });

    await page.goto(`${webOrigin}/no-such-page`, { waitUntil: 'networkidle' });
    await page.waitForSelector('h1:has-text("404")');
    results.scenarios.push({ name: 'Scenario D: Unknown route renders 404 page', status: 'PASS' });

    await page.evaluate(() => localStorage.setItem('token', 'invalid.expired.token'));
    await page.goto(`${webOrigin}/account`, { waitUntil: 'networkidle' });
    await page.waitForURL(`${webOrigin}/login`);
    results.scenarios.push({ name: 'Scenario D: Invalid/expired token clears session & redirects', status: 'PASS' });

    await page.fill('#login-email', 'qa-admin@haven.test');
    await page.fill('#login-password', 'qa-password-123');
    await page.click('button[type="submit"]');
    await page.waitForURL(`${webOrigin}/`);

    await page.goto(`${webOrigin}/admin/menu`, { waitUntil: 'networkidle' });
    await page.click('button:has-text("Add Menu Item")');
    const createdName = `Pistachio Tart ${channel}`;
    await page.fill('form input[type="text"]', createdName);
    await page.fill('form textarea', 'Freshly baked pistachio tart');
    await page.fill('form input[type="number"]', '6.50');
    await page.fill('form input[type="url"]', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500');
    await page.click('button:has-text("Save Item")');
    await page.waitForSelector(`text=${createdName}`);

    const row = page.locator('tr', { hasText: createdName });
    await row.locator('button:has-text("Available")').click();
    await row.locator('button:has-text("Out of Stock")').waitFor();

    await page.goto(`${webOrigin}/menu`, { waitUntil: 'networkidle' });
    await page.waitForSelector(`text=${createdName}`);
    await page.waitForSelector('text=Unavailable');
    results.scenarios.push({ name: 'Scenario B: Admin Menu Creation & Unavailable Reflection', status: 'PASS', detail: createdName });

    await page.goto(`${webOrigin}/admin/orders`, { waitUntil: 'networkidle' });
    const orderRow = page.locator('tr', { hasText: orderNumText?.trim() });
    await orderRow.locator('button[title="Update Status"]').click();
    await page.locator('div.fixed select').first().selectOption('preparing');
    await page.click('button:has-text("Update")');
    await orderRow.locator('text=preparing').waitFor();

    await page.goto(`${webOrigin}/admin`, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=Order Revenue');
    await page.waitForSelector('text=Order Announcements');
    await page.waitForSelector('text=Paid · Auto-Approved (No Approval Needed)');
    await page.locator('button:has-text("Acknowledge")').first().click();
    await page.waitForSelector('text=Announced & Seen');
    results.scenarios.push({ name: 'Scenario C: Admin Order Status Update & Revenue Stats', status: 'PASS' });

    if (channel === 'chrome') {
      const viewports = [320, 375, 390, 430, 768, 1024, 1440, 1920];
      const routes = ['/', '/menu', '/checkout', '/reservation', '/take-away', '/home-delivery', '/catering', '/contact', '/login', '/register', '/account', '/admin', '/admin/menu', '/admin/orders', '/admin/reservations', '/admin/users', '/admin/contacts'];
      for (const width of viewports) {
        const vpPage = await context.newPage();
        await vpPage.setViewportSize({ width, height: 844 });
        const overflows = [];
        for (const r of routes) {
          await vpPage.goto(`${webOrigin}${r}`, { waitUntil: 'domcontentloaded' });
          await vpPage.waitForTimeout(150);
          const metrics = await vpPage.evaluate(() => ({
            scrollWidth: document.documentElement.scrollWidth,
            clientWidth: document.documentElement.clientWidth,
          }));
          if (metrics.scrollWidth > metrics.clientWidth) {
            overflows.push(`${r} (${metrics.scrollWidth}>${metrics.clientWidth})`);
          }
        }
        await vpPage.close();
        results.viewports.push({ width, routesChecked: routes.length, overflows });
      }
    }

    const unexpectedErrors = errors.filter((e) => !e.includes('401') && !e.includes('402'));
    results.unexpectedConsoleErrors = unexpectedErrors;
    await context.close();
  } finally {
    await browser.close();
  }
  return results;
}

async function runLighthouseAudit(url) {
  const chrome = await chromeLauncher.launch({
    chromePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'],
  });
  try {
    const runnerResult = await lighthouse(url, {
      port: chrome.port,
      output: 'json',
      logLevel: 'error',
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    });
    const lhr = runnerResult.lhr;
    const score = (cat) => Math.round((lhr.categories[cat]?.score || 0) * 100);
    const auditNum = (id) => lhr.audits[id]?.displayValue || lhr.audits[id]?.numericValue;
    return {
      url,
      scores: {
        performance: score('performance'),
        accessibility: score('accessibility'),
        bestPractices: score('best-practices'),
        seo: score('seo'),
      },
      metrics: {
        FCP: auditNum('first-contentful-paint'),
        LCP: auditNum('largest-contentful-paint'),
        CLS: auditNum('cumulative-layout-shift'),
        TBT: auditNum('total-blocking-time'),
        SI: auditNum('speed-index'),
        TTFB: auditNum('server-response-time'),
      },
    };
  } finally {
    await chrome.kill();
  }
}

let activeState = createQAState();
const { apiServer, webServer, apiPort, webPort } = await startServers(() => activeState);
try {
  const chromeRes = await runBrowserE2E('chrome', { apiPort, webPort });
  activeState = createQAState();
  const edgeRes = await runBrowserE2E('msedge', { apiPort, webPort });
  const lhHome = await runLighthouseAudit(`http://127.0.0.1:${webPort}/`);
  const lhMenu = await runLighthouseAudit(`http://127.0.0.1:${webPort}/menu`);
  console.log(JSON.stringify({ chrome: chromeRes, edge: edgeRes, lighthouse: [lhHome, lhMenu] }, null, 2));
} finally {
  apiServer.close();
  webServer.close();
}
