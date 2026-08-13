# QuickLink — Scalable URL Shortening Service

MERN stack URL shortener with JWT auth, custom aliases, URL expiry, click analytics, and Redis caching.

## Stack
- **Backend:** Node.js, Express, MongoDB (Mongoose), Redis, JWT
- **Frontend:** React (Vite), React Router, Axios

## Features
- JWT-based authentication (register/login)
- Shorten URLs with optional custom alias and expiry (in days)
- Redis caching on the redirect path for low-latency lookups
- Click analytics: total clicks, unique visitors, recent click history
- Rate limiting on both the API and the public redirect route
- Modular backend: config / models / controllers / routes / middleware / utils

---

## 1. Prerequisites

Install these before you start:
- [Node.js](https://nodejs.org/) v18 or later (`node -v` to check)
- [MongoDB](https://www.mongodb.com/try/download/community) running locally, OR a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster
- [Redis](https://redis.io/docs/getting-started/) running locally, OR a free [Redis Cloud](https://redis.io/try-free/) instance

**Quick local install (Windows):** use WSL, or install MongoDB Community Server + Redis via [Memurai](https://www.memurai.com/) (Redis-compatible for Windows).
**Quick local install (Mac):** `brew install mongodb-community redis` then `brew services start mongodb-community` and `brew services start redis`.
**Quick local install (Linux):** `sudo apt install mongodb redis-server` then `sudo systemctl start mongodb redis-server`.

If you don't want to install anything locally, just sign up for free-tier MongoDB Atlas and Redis Cloud and paste their connection URLs into the `.env` file in step 3 below.

---

## 2. Open the project in VS Code

1. Unzip the downloaded folder.
2. Open VS Code.
3. `File > Open Folder` → select the unzipped `url-shortener` folder.
4. Open a terminal in VS Code: `` Ctrl + ` `` (backtick), or `Terminal > New Terminal`.

You'll run two terminals side by side — one for backend, one for frontend. Split the terminal with the icon in the top-right of the terminal panel, or just open two separate terminals.

---

## 3. Backend setup

In VS Code's terminal:

```bash
cd backend
npm install
```

Now create your environment file:

```bash
cp .env.example .env
```

(On Windows CMD use `copy .env.example .env` instead.)

Open the new `.env` file and check/edit these values:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/url_shortener
REDIS_URL=redis://127.0.0.1:6379
JWT_SECRET=change_this_to_a_long_random_secret
BASE_URL=http://localhost:5000
CLIENT_URL=http://localhost:5173
```

If you're using Atlas/Redis Cloud instead of local installs, replace `MONGO_URI` and `REDIS_URL` with the connection strings they give you.

Start the backend:

```bash
npm run dev
```

You should see:
```
MongoDB connected: ...
Redis connected
Server running in development mode on port 5000
```

Test it's alive by visiting `http://localhost:5000/health` in your browser — it should return `{"success":true,"message":"Server is healthy"}`.

---

## 4. Frontend setup

Open a **second terminal** in VS Code (keep the backend running in the first one):

```bash
cd frontend
npm install
cp .env.example .env
```

The default `.env` values already point to `http://localhost:5000`, so you usually don't need to change anything.

Start the frontend:

```bash
npm run dev
```

Vite will print a local URL, typically:
```
Local:   http://localhost:5173/
```

Open that URL in your browser.

---

## 5. Using the app

1. Go to `http://localhost:5173` → you'll land on the login page.
2. Click **Sign up**, create an account.
3. On the dashboard, paste a long URL, optionally set a custom alias or expiry, and click **Shorten URL**.
4. Copy the generated short link — visiting it will redirect to your original URL and log a click.
5. Click **Analytics** on any link to see total clicks, unique visitors, and recent click history.

---

## 6. Project structure

```
url-shortener/
├── backend/
│   ├── config/          # db.js, redis.js
│   ├── controllers/      # authController.js, urlController.js
│   ├── middleware/       # auth.js, errorHandler.js
│   ├── models/            # User.js, Url.js
│   ├── routes/             # authRoutes.js, urlRoutes.js
│   ├── utils/               # generateShortCode.js, validators.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/    # Navbar, UrlForm, UrlList
    │   ├── context/         # AuthContext.jsx
    │   ├── pages/             # Login, Register, Dashboard, Analytics
    │   ├── services/          # api.js (axios)
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── .env.example
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## 7. API reference

| Method | Endpoint                  | Auth | Description                    |
|--------|----------------------------|------|--------------------------------|
| POST   | `/api/auth/register`       | No   | Create account                 |
| POST   | `/api/auth/login`          | No   | Login, returns JWT             |
| GET    | `/api/auth/me`              | Yes  | Get current user profile       |
| POST   | `/api/urls/shorten`        | Yes  | Create a short URL              |
| GET    | `/api/urls`                 | Yes  | List your URLs (paginated)     |
| GET    | `/api/urls/:id/analytics`  | Yes  | Get click analytics for a URL  |
| PUT    | `/api/urls/:id`             | Yes  | Update original URL / active   |
| DELETE | `/api/urls/:id`             | Yes  | Delete a URL                   |
| GET    | `/:shortCode`                | No   | Redirect to original URL       |

## 8. Common issues

- **"MongoDB connection error"** → MongoDB isn't running, or `MONGO_URI` in `.env` is wrong.
- **"Redis Client Error"** → Redis isn't running, or `REDIS_URL` in `.env` is wrong.
- **CORS errors in browser console** → make sure `CLIENT_URL` in backend `.env` matches the frontend's actual URL (default `http://localhost:5173`).
- **Port already in use** → change `PORT` in backend `.env`, or `server.port` in `frontend/vite.config.js`.
