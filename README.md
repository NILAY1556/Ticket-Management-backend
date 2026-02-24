# Support Ticket Management API

Backend REST API for a company helpdesk system with JWT authentication and role-based access control (MANAGER, SUPPORT, USER).

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: SQLite (via Sequelize ORM)
- **Auth**: JSON Web Tokens (JWT)
- **Password hashing**: bcrypt
- **API Docs**: Swagger UI at `/docs`

## Setup & Run

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```
PORT=3000
JWT_SECRET=supersecret
JWT_EXPIRES_IN=24h
DB_PATH=./database.sqlite
```

### 3. Start the server

```bash
npm start
```

### 4. Seed demo data

```bash
node seed.js
```

Creates the following accounts:

| Name    | Email                  | Password     | Role    |
|---------|------------------------|--------------|---------|
| Nilay   | nilay@company.com      | nilay123     | MANAGER |
| Mihir   | mihir@company.com      | mihir123     | SUPPORT |
| Devansh | devansh@company.com    | devansh123   | SUPPORT |
| Utsav   | utsav@company.com      | utsav123     | USER    |

### 5. Open Swagger UI

[http://localhost:3000/docs](http://localhost:3000/docs)

---

## API Endpoints

| Method | Endpoint                | Roles                                         |
|--------|-------------------------|-----------------------------------------------|
| POST   | `/auth/login`           | Public                                        |
| POST   | `/users`                | MANAGER                                       |
| GET    | `/users`                | MANAGER                                       |
| POST   | `/tickets`              | USER, MANAGER                                 |
| GET    | `/tickets`              | MANAGER (all), SUPPORT (assigned), USER (own) |
| PATCH  | `/tickets/:id/assign`   | MANAGER, SUPPORT                              |
| PATCH  | `/tickets/:id/status`   | MANAGER, SUPPORT                              |
| DELETE | `/tickets/:id`          | MANAGER                                       |
| POST   | `/tickets/:id/comments` | MANAGER; SUPPORT if assigned; USER if owner   |
| GET    | `/tickets/:id/comments` | MANAGER; SUPPORT if assigned; USER if owner   |
| PATCH  | `/comments/:id`         | MANAGER or comment author                     |
| DELETE | `/comments/:id`         | MANAGER or comment author                     |

---

## Business Rules

- Status transitions (forward only): `OPEN → IN_PROGRESS → RESOLVED → CLOSED`
- Tickets cannot be assigned to users with role `USER`
- Every status change is logged in `ticket_status_logs`
- Comments are only accessible to the ticket owner, assigned support, or manager
