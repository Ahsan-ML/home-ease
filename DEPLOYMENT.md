# Deploy HomeEase on Vercel

HomeEase can use Vercel for both the React site and Express API. Create two Vercel projects from the same GitHub repository, one for each folder. MongoDB Atlas remains the database host.

## 1. Push the project to GitHub

Create a GitHub repository and push the contents of this `homeease-mern` folder. Do not commit `.env` files; `.gitignore` excludes them.

## 2. Create the Atlas database

1. Create a free Atlas M0 cluster and a database user with a strong password.
2. Copy the Atlas connection string, replacing the username, password, and database name. It should look like `mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/homeease`.
3. Add a database network access entry so Vercel Functions can connect. Vercel Hobby uses dynamic outbound IPs and doesn't provide a fixed IP allowlist; for a demo, Atlas may need a public `0.0.0.0/0` entry. Keep the Atlas database user restricted to this database and use a strong password. Vercel static egress IPs require a paid plan.

## 3. Deploy the backend project

1. In Vercel, import the GitHub repository as a new project.
2. Set **Root Directory** to `backend`. Vercel detects the Express app in `server.js`; the backend package lock and `npm start` script are already there.
3. Add these project environment variables:
   - `MONGO_URI`: the Atlas connection string
   - `JWT_SECRET`: a long random secret
   - `FRONTEND_URL`: the exact production origin of the frontend project, for example `https://homeease.vercel.app`
   - `GOOGLE_CLIENT_ID`: optional; only set this if Google sign-in is configured
4. Deploy and copy the backend project's production URL, for example `https://homeease-api.vercel.app`.

## 4. Deploy the frontend project

1. Import the same GitHub repository as a second Vercel project.
2. Set **Root Directory** to `frontend`. Vercel should detect Vite; use build command `npm run build` and output directory `dist`.
3. Add `VITE_API_URL` with the backend production URL (no trailing slash). Add `VITE_GOOGLE_CLIENT_ID` only if Google sign-in is configured.
4. Deploy. `frontend/vercel.json` provides the React Router rewrite for pages such as `/services` and `/dashboard`.
5. If Vercel assigned a different frontend production URL than the one entered in the backend's `FRONTEND_URL`, update the backend value and redeploy it.

## 5. Seed the production database once

From `backend`, run `npm run seed` locally with `MONGO_URI` temporarily set to the Atlas connection string. This seeds cities and services and resets the three documented demo accounts. It deletes and recreates the seeded city and service lists, so run it only when that reset is intended.

## 6. Check the live app

Browse services, sign in with a demo account, create a customer booking, and confirm that it appears in the dashboard and downloads its PDF receipt. If the API doesn't connect, check the Atlas network access list and Vercel function logs. If browser requests fail, check that `FRONTEND_URL` exactly matches the frontend origin.

## Automatic updates

Once both Vercel projects are connected to the GitHub repository, pushing a change to the connected branch triggers a deployment. Each project uses its own root directory, so frontend and backend changes deploy to their matching Vercel project.
