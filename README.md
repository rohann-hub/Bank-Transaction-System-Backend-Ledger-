

# Backend Ledger

![Language: JavaScript](https://img.shields.io/badge/language-JavaScript-yellow?logo=javascript)
![Runtime: Node.js](https://img.shields.io/badge/node-%3E%3D18-brightgreen?logo=node.js)
![NPM Version](https://img.shields.io/badge/npm-available-blue?logo=npm)
![Status](https://img.shields.io/badge/status-prototype-orange)

Professional, minimal ledger backend that supports user management, accounts, immutable ledger entries, and transactional transfers built with Node.js, Express and MongoDB.

**Contents**
- **Overview** — What this project does.
- **Features** — Key capabilities at a glance.
- **Quick Start** — Install, environment and run.
- **API** — Main endpoints and example requests.
- **Data Models** — Schemas and important behavior.
- **File structure** — Project tree.
- **Environment** — Required environment variables.
- **Development** — Scripts and tips.
- **Contributing** & **License**.

**Overview**

This service provides a ledger-style backend to create accounts, calculate balances from immutable ledger entries, and process monetary transactions using atomic operations and idempotency keys. It is intended as a foundation for financial-style applications, demos, or learning projects.

**Features**
- User registration, login and JWT-based authentication.
- Account creation and per-account balance calculation derived from ledger entries.
- Transaction flow that writes immutable `DEBIT` and `CREDIT` ledger entries and updates transaction status atomically.
- Email notifications via Gmail OAuth2 for registration and transaction events.
- Protective middleware for system-only endpoints.

## UI Preview

<p align="center">
  <img src="assets/ui_1.jpeg" alt="Backend Ledger UI Preview 1" width="100%" />
</p>

<p align="center">
  <img src="assets/ui_2.jpeg" alt="Backend Ledger UI Preview 2" width="100%" />
</p>

<p align="center">
  <img src="assets/ui_3.jpeg" alt="Backend Ledger UI Preview 3" width="100%" />
</p>

**Quick Start**

Prerequisites:
- Node.js 18+ and npm
- A MongoDB instance (Atlas or local)

Install dependencies:

```bash
npm install
```

Create a `.env` file (see **Environment** below), then run in development:

```bash
npm run dev
```

Or run production:

```bash
npm start
```

The app listens on `PORT` (defaults to `3000`).

**Environment**

Create a `.env` file in the project root with these variables:

```env
MONGO_URI=mongodb+srv://<user>:<pass>@cluster0.mongodb.net/ledgerdb
JWT_SECRET=your_jwt_secret_here
EMAIL_USER=your-email@gmail.com
CLIENT_ID=google-oauth-client-id
CLIENT_SECRET=google-oauth-client-secret
REFRESH_TOKEN=google-oauth-refresh-token
# Optional:
PORT=3000
```

Notes:
- `src/services/email.service.js` is configured for Gmail OAuth2. Replace or reconfigure the transporter if you use another provider.

**API (summary)**

Authentication:
- POST `/api/auth/register` — register a new user. Body: `{ "email", "password", "name" }`.
- POST `/api/auth/login` — login. Body: `{ "email", "password" }`.
- POST `/api/auth/logout` — logout and blacklist token.

Accounts:
- POST `/api/accounts` — create a new account (protected).
- GET `/api/accounts` — list user's accounts (protected).
- GET `/api/accounts/balance/:accountID` — get account balance (protected).

Transactions:
- POST `/api/transaction` — create a transfer (protected). Body: `{ "fromAccount", "toAccount", "amount", "idempotencyKey" }`.
- POST `/api/transaction/system/initial-funds` — create a system-origin initial funds transaction (requires system user auth).

Authentication details: after successful login/register the server sets a `token` cookie and returns the JWT. Protected routes accept the cookie or `Authorization: Bearer <token>` header.

Example transfer (curl):

```bash
curl -X POST http://localhost:3000/api/transaction \
	-H "Content-Type: application/json" \
	-H "Authorization: Bearer <token>" \
	-d '{"fromAccount":"<id>","toAccount":"<id>","amount":10,"idempotencyKey":"unique-key-1"}'
```

**Data Models (high level)**

- `user` — [src/models/user.model.js](src/models/user.model.js): `email`, `name`, hashed `password`, `systemUser` flag.
- `account` — [src/models/account.model.js](src/models/account.model.js): belongs to a user; exposes `getBalance()` used to compute available balance.
- `transaction` — [src/models/transaction.model.js](src/models/transaction.model.js): stores transfers and `status` (enum: `PENDING`, `COMPLETED`, `FAILED`, `REVERSED`). Use `idempotencyKey` to avoid duplicate processing.
- `ledger` — [src/models/ledger.model.js](src/models/ledger.model.js): immutable ledger entries referencing `account`, `amount`, `transaction`, and `type` (`CREDIT`/`DEBIT`). Pre-hooks prevent modifications or deletions.

````md
# 📂 Project Structure


Backend-Ledger/
│
├── package.json
├── server.js
├── README.md
├── .gitignore
│
├── src/
│   ├── app.js
│   │
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── account.controller.js
│   │   ├── auth.controller.js
│   │   └── transaction.controller.js
│   │
│   ├── middleware/
│   │   └── auth.middleware.js
│   │
│   ├── models/
│   │   ├── account.model.js
│   │   ├── ledger.model.js
│   │   ├── transaction.model.js
│   │   └── user.model.js
│   │
│   ├── routes/
│   │   ├── account.routes.js
│   │   ├── auth.routes.js
│   │   └── transaction.routes.js
│   │
│   └── services/
│       └── email.service.js
│
└── node_modules/
````




**Development & testing**

- Start in development with `npm run dev` (nodemon).
- Add automated tests and CI as needed.
- When changing model field names, update controllers and any migration scripts accordingly.

**Troubleshooting**

- Mongoose validation errors often mean controller code uses different field names than the schema. For example, earlier versions had a misspelling `ammount` instead of `amount`.
- If emails fail, verify OAuth2 credentials and that Google APIs are enabled for the account used.

**Contributing**

- Fork the repository and open a pull request. Keep scope small and include tests for behavioral changes.

**License**

This project currently has no license file. Add a `LICENSE` if you intend to publish it publicly.

---
<div align="center">

## 👨‍💻 Connect With Me

<a href="https://github.com/rohann-hub">
  <img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" />
</a>

<a href="https://www.linkedin.com/in/rupjitshil">
  <img src="https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white" />
</a>

</div>

<div align="center">

### ⚡ Backend Ledger

⭐ If you found this project useful, consider giving it a star!
