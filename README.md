# Haven Cafe

[Live website](https://haven-cafe-five.vercel.app/) · [GitHub repository](https://github.com/Yerosan-Girma/haven-cafe) · [API health](https://haven-cafe.onrender.com/api/health) · [Database readiness](https://haven-cafe.onrender.com/api/ready)

Haven Cafe is a full-stack café website for browsing the menu, placing orders and reserving tables. A customer can search for a drink, add it to the cart and check out, or choose a date and time for a visit. Café staff can review incoming orders and reservations from a dashboard.

## Features

| Customers | Staff and administrators |
| --- | --- |
| Search the menu and filter by category | View dashboard statistics |
| Add items, adjust quantities and review the cart | Review orders and update their status |
| Explore takeaway, delivery and catering services | Review and manage table reservations |
| Register, sign in and request a table | View users and manage account roles |

The [menu page](frontend/src/pages/Menu.jsx) currently defines its own sample items. Changes made through the menu API do not automatically appear on that page. Checkout records a payment method. The project does not process live card payments.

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

## Database design

See the [MongoDB database guide](docs/DATABASE.md) for the six collections, their relationships, indexes, database selection and integration test findings.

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
npm run build --prefix frontend
```

The [backend tests](backend/test/startup.test.js) simulate missing configuration, rejected credentials, temporary network failures, retry exhaustion and database recovery. The frontend build writes static files to `frontend/dist`.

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
