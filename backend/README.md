# HomeEase Backend

## Setup (Windows)

1. Install Node.js LTS and use a local MongoDB instance or MongoDB Atlas.
2. Run `npm install` in this folder.
3. Create `.env` with `MONGO_URI` and a long random `JWT_SECRET`.
4. Run `npm run seed` to add cities, services, and demo accounts.
5. Run `npm run dev` to start the API at `http://localhost:5000`.

Google sign-in is optional. To configure it:

1. In Google Cloud Console, create or select a project and open **APIs & Services → OAuth consent screen**. Configure the app name and support email. If the app is in testing mode, add your Google account as a test user.
2. Open **APIs & Services → Credentials → Create Credentials → OAuth client ID**. Choose **Web application**.
3. Add `http://localhost:5173` to **Authorized JavaScript origins**. Add your deployed frontend origin there too when deploying (for example, `https://homeease.example.com`). This app uses the Google Identity Services ID-token flow, so it does not need an authorized redirect URI or client secret.
4. Copy the generated client ID. Put it in `backend/.env` as `GOOGLE_CLIENT_ID` and in `frontend/.env` as `VITE_GOOGLE_CLIENT_ID`. The two values must match. Use `backend/.env.example` and `frontend/.env.example` as templates.
5. Restart both backend and Vite frontend servers. Google sign-in should appear on the login page.

The frontend uses Google Identity Services to get an ID token, and the API verifies it with Google and checks its audience against the configured client ID before creating a HomeEase JWT. Without these values, email and password login remain available and Google sign-in is shown as unconfigured.

## API routes

| Method | URL | Access | What it does |
|---|---|---|---|
| GET | `/api/cities` | Public | List supported cities |
| GET | `/api/services?city=Lahore&category=&search=&sort=low` | Public | Search services and return city-adjusted prices |
| POST | `/api/auth/register` | Public | Register a customer or provider |
| POST | `/api/auth/login` | Public | Log in with email and password |
| POST | `/api/auth/google` | Public | Log in with a verified Google credential token |
| GET | `/api/auth/me` | Logged in | Return the current user |
| POST | `/api/bookings` | Customer | Create a booking; server validates and calculates price |
| GET | `/api/bookings` | Logged in | Customers see their bookings; providers see open and assigned jobs; admins see all |
| PATCH | `/api/bookings/:id/status` | Logged in | Customer cancels own pending booking; provider claims open job or completes assigned job; admin can change status |
| POST | `/api/services` | Admin | Add a service |
| DELETE | `/api/services/:id` | Admin | Delete a service |
| POST | `/api/contact` | Public | Submit a contact message |
| GET | `/api/contact` | Admin | List contact messages |

All protected routes use `Authorization: Bearer <token>`. A provider claims an open pending request by changing its status to `Accepted`; the server records that provider on the booking and prevents another provider from claiming it.

## Quick checks

- `http://localhost:5000/`
- `http://localhost:5000/api/cities`
- `http://localhost:5000/api/services?city=Islamabad`

Demo logins are listed in the repository's top-level README. They are for local demonstration only.
