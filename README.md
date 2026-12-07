

<h2 align="center">LedgerFlow</h2>

<p align="center">
  <img src="https://img.shields.io/badge/language-JavaScript-F7DF1E?logo=javascript&logoColor=F7DF1E" alt="JavaScript" />
  <img src="https://img.shields.io/badge/node-%3E%3D18-brightgreen?logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/GSAP-3-88CE02?logo=greensock&logoColor=white" alt="GSAP 3" />
  <img src="https://img.shields.io/badge/JWT-Auth-D63AFF?logo=jsonwebtokens&logoColor=white" alt="JWT" />
</p>



<h2 align="center">Overview</h2>

This service provides a ledger-style backend to create accounts, calculate balances from immutable ledger entries, and process monetary transactions using atomic operations and idempotency keys. It is intended as a foundation for financial-style applications, demos, or learning projects.


<h2 align="center">UI Preview</h2>

<p align="center">
  <img src="assets/ui_1.jpeg" alt="Backend Ledger UI Preview 1" width="100%" />
</p>

<p align="center">
  <img src="assets/ui_2.jpeg" alt="Backend Ledger UI Preview 2" width="100%" />
</p>

<p align="center">
  <img src="assets/ui_3.jpeg" alt="Backend Ledger UI Preview 3" width="100%" />
</p>


**Features**
- User registration, login and JWT-based authentication.
- Account creation and per-account balance calculation derived from ledger entries.
- Transaction flow that writes immutable `DEBIT` and `CREDIT` ledger entries and updates transaction status atomically.
- Email notifications via Gmail OAuth2 for registration and transaction events.
- Protective middleware for system-only endpoints.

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



Notes:
- `src/services/email.service.js` is configured for Gmail OAuth2. Replace or reconfigure the transporter if you use another provider.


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
