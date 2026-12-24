# HomeEase (MERN)

MongoDB + Express + React + Node. Two folders, two terminals.

## 1. Backend
```
cd backend
npm install
copy .env.example .env        (then open .env and set MONGO_URI and JWT_SECRET)
npm run seed                  (cities, services, and 3 demo accounts)
npm run dev                   (http://localhost:5000)
```

## 2. Frontend
Copy your service photos (the `images` folder) into `frontend/public/images`.
```
cd frontend
npm install
npm run dev                   (http://localhost:5173)
```

Open http://localhost:5173

## Demo logins
| Role | Email | Password |
|---|---|---|
| Admin | admin@homeease.com | admin123 |
| Provider | provider@homeease.com | provider123 |
| Customer | customer@homeease.com | customer123 |

The login page also has one-click buttons for the demo accounts. Re-running `npm run seed` restores these credentials and resets the seeded cities and services.

New users can register as Customer or Provider. Admins only come from the seed.

## Who can do what
- Customer: book services, automatically download a booking receipt PDF, download it again from the dashboard, see and cancel own pending bookings
- Provider: see open requests and jobs assigned to them; Accept an open request, then Mark Completed
- Admin: view and update all bookings, cancel bookings, add/delete services, view booking stats and contact messages

## Before deploying
Change the demo passwords and use a long random JWT_SECRET.
