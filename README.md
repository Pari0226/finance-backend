# Finance Data Processing & Access Control Backend

A REST API for finance record management with role-based access control, built using Node.js, Express, and SQLite.

## What is included

- JWT authentication and authorization
- Role-based access control for Viewer / Analyst / Admin
- Financial record CRUD with filtering and pagination
- Dashboard endpoints for summary analytics and trends
- Validation and structured error responses
- SQLite persistence with an easy seed script

## Getting started

### Install dependencies

```bash
npm install
```

### Seed demo data

```bash
npm run seed
```

### Run the server

```bash
npm start
```

### Environment configuration

Copy `.env.example` to `.env` if you want to override defaults.

## Project layout

```
finance-backend/
├── app.js
├── auth.js
├── recordService.js
├── dashboardService.js
├── userService.js
├── routes/
│   ├── auth.js
│   ├── users.js
│   ├── records.js
│   └── dashboard.js
├── models/
│   └── db.js
├── middleware/
│   └── validate.js
├── utils/
│   └── seed.js
├── data/                 # generated SQLite file
├── package.json
├── .env.example
└── README.md
```

## Demo credentials

| Role    | Email              | Password     |
|---------|--------------------|--------------|
| Admin   | admin@demo.com     | admin123     |
| Analyst | analyst@demo.com   | analyst123   |
| Viewer  | viewer@demo.com    | viewer123    |

## API Summary

### Authentication

- `POST /api/auth/register` — register a new viewer account
- `POST /api/auth/login` — authenticate and get a JWT
- `GET /api/auth/me` — fetch current authenticated user

### User management (Admin only)

- `GET /api/users` — list users
- `GET /api/users/:id` — get user by ID
- `POST /api/users` — create a user
- `PATCH /api/users/:id` — update a user
- `DELETE /api/users/:id` — delete a user

### Financial records

- `GET /api/records` — list records with optional filters
- `GET /api/records/:id` — fetch a record
- `POST /api/records` — create a record (`analyst` or `admin`)
- `PATCH /api/records/:id` — update a record (`admin` only)
- `DELETE /api/records/:id` — soft-delete a record (`admin` only)

### Dashboard analytics

- `GET /api/dashboard` — combined summary, categories, trends, and recent activity
- `GET /api/dashboard/summary` — income/expense/net totals
- `GET /api/dashboard/categories` — category breakdown
- `GET /api/dashboard/trends/monthly` — monthly trends
- `GET /api/dashboard/trends/weekly` — weekly trends
- `GET /api/dashboard/recent` — recent activity

## Validation and error handling

All validation failures return a `400` response with an `errors` array. Authentication failures return `401`, and unauthorized actions return `403`.

## Notes

- Data is stored locally in `data/database.sqlite`.
- Public registration always creates `viewer` accounts.
- Admin users manage elevated roles and user status.
