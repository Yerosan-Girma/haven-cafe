# Haven Cafe

[Live website](https://haven-cafe-five.vercel.app/) · [GitHub repository](https://github.com/Yerosan-Girma/haven-cafe) · [API health](https://haven-cafe.onrender.com/api/health) · [Database readiness](https://haven-cafe.onrender.com/api/ready)

Haven Cafe is a full-stack café website for browsing the menu, placing orders and reserving tables. A customer can search for a drink, add it to the cart and check out, or choose a date and time for a visit. Café staff can review incoming orders and reservations from a dashboard.

## Features

| Customers | Staff and administrators |
| --- | --- |
| Search the menu, filter by category and read/write item reviews | View dashboard statistics and revenue totals |
| Add items, adjust quantities and review the persistent cart drawer | Create, edit, feature and toggle availability on menu items |
| Check out as a guest or signed-in user with cash or payment simulation | Review orders and update order/payment status |
| Explore takeaway, delivery and catering services | Review and manage table, event and catering reservations |
| Register, sign in, track orders/reservations and simulate pending payments | View users, manage roles and reply to contact messages |

The [menu page](frontend/src/pages/Menu.jsx) loads live items from `GET /api/menu`, syncs ratings and reviews from `GET/POST /api/menu/:menuItemId/reviews`, and uses MongoDB ObjectIds throughout the cart and checkout. Checkout and order forms support cash as well as **payment simulation** (test mode only; raw card numbers and CVC are never sent to or stored in MongoDB).

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, JavaScript, Vite, React Router, Axios |
| Styling and animation | Tailwind CSS, Headless UI, Framer Motion, AOS |
| REST API | Node.js, Express 5, Express Validator |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens, bcryptjs |
| Images and email | Multer, Cloudinary, Nodemailer |
| Hosting | Vercel for the frontend, Render for the API |

## Database & QA documentation

- [MongoDB database guide](docs/DATABASE.md) — collections, relationships, indexes, and live Atlas notes
- [Production Readiness Report](docs/PRODUCTION_READINESS_REPORT.md) — executive QA summary and deployment checklist
- [Bug Report](docs/BUG_REPORT.md) — all 25 discovered bugs, severity levels, and fixes
- [Regression Test Report](docs/REGRESSION_TEST_REPORT.md) — post-fix automated, Chrome/Edge E2E, and multi-viewport test results
- [API Test Report](docs/API_TEST_REPORT.md) — live Render probes and Supertest endpoint coverage
- [Database Test Report](docs/DATABASE_TEST_REPORT.md) — Mongoose 9 schema, index, and counter verification
- [Security Audit Report](docs/SECURITY_AUDIT.md) — vulnerability remediations and dependency audit
- [Performance Report](docs/PERFORMANCE_REPORT.md) — Lighthouse scores, bundle sizes, and Render cold-start timings
- [Test Plan](docs/TEST_PLAN.md) & [Test Cases Inventory](docs/TEST_CASES.md)

## Run locally

Use Node.js 22 or 24, npm, Git and a local MongoDB instance or MongoDB Atlas cluster. Use a separate development database.

### 1. Clone and install

```sh
git clone https://github.com/Yerosan-Girma/haven-cafe.git
cd haven-cafe
npm install --prefix backend
npm install --prefix frontend
```

### 2. Configure the API

Create `backend/.env` with these local settings.

```dotenv
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000
MONGODB_URI=mongodb://127.0.0.1:27017/haven_cafe_dev
JWT_SECRET=replace_with_a_generated_secret
JWT_EXPIRE=7d
```

Generate a new value for `JWT_SECRET` with the command below. Keep it in the backend environment and out of Git.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

For Atlas, replace `MONGODB_URI` with your development cluster's driver URI. Use a database user with access to the intended database and percent-encode reserved characters in the credentials.

Set the following backend variables when using these integrations.

| Feature | Environment variables |
| --- | --- |
| Image uploads | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` |
| Email notifications | `SMTP_HOST`, `SMTP_PORT`, `SMTP_EMAIL`, `SMTP_PASSWORD`, `FROM_EMAIL`, `FROM_NAME` |

### 3. Start both services

Start MongoDB if you are running it locally. From the repository root, run the API in one terminal.

```sh
npm start --prefix backend
```

Wait for `MongoDB Connected`, then start the frontend in a second terminal from the repository root.

```sh
npm run dev --prefix frontend
```

Open [localhost:3000](http://localhost:3000). The frontend defaults to `http://localhost:5000/api`. To use a different API, set `VITE_API_URL` in `frontend/.env.local` and include the trailing `/api` path. Keep secrets out of all `VITE_*` variables because they are visible to the browser.

## Tests and production build

Run these commands from the repository root.

```sh
npm test --prefix backend
npm test --prefix frontend
npm run build --prefix frontend
```

The backend test suite covers startup/readiness checks ([startup.test.js](backend/test/startup.test.js)) as well as API, checkout, payment simulation, reservation, security, and review integration flows. The frontend includes [vercel.json](frontend/vercel.json) for SPA client-side routing, Vitest integration tests (`npm test --prefix frontend`), Playwright cross-browser + Lighthouse QA (`npm run test:e2e --prefix frontend`), and builds static files to `frontend/dist`.

## Deployment

| Setting | Frontend on Vercel | API on Render |
| --- | --- | --- |
| Root directory | `frontend` | `backend` |
| Build command | `npm run build` | `npm install` |
| Output or start command | `dist` | `npm start` |
| Public configuration | `VITE_API_URL=https://haven-cafe.onrender.com/api` | `FRONTEND_URL=https://haven-cafe-five.vercel.app` |

For your own deployment, substitute your service URLs. Set `NODE_ENV=production` and configure the database, JWT and integration secrets on Render. Rebuild the frontend after changing its API URL.

### Check the running API

| Endpoint | Expected response |
| --- | --- |
| [GET /api/health](https://haven-cafe.onrender.com/api/health) | HTTP 200 when the API process is serving requests |
| [GET /api/ready](https://haven-cafe.onrender.com/api/ready) | HTTP 200 when Mongoose is connected, HTTP 503 when disconnected |

The API waits for MongoDB before accepting requests. It retries temporary connection failures twice. If authentication fails, check the database username, password and cluster in `MONGODB_URI` before restarting. Avoid sharing connection strings in logs or issues.

## Author

[Yerosan Girma](https://github.com/Yerosan-Girma) · [Report an issue](https://github.com/Yerosan-Girma/haven-cafe/issues)
