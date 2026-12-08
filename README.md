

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



**Contributing**

- Fork the repository and open a pull request. Keep scope small and include tests for behavioral changes.

**License**

This project currently has no license file. Add a `LICENSE` if you intend to publish it publicly.

---
<div align="center">

<br />

<!-- Terminal Typing Header (Dynamic SVG) -->
<a href="https://github.com/rohann-hub/Bank-Transaction-System-Backend-Ledger-">
  <img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=700&size=24&duration=3000&pause=1000&color=00E5FF&center=true&vCenter=true&width=520&lines=BACKEND+LEDGER;ATOMIC+TRANSACTIONS+%7C+DOUBLE-ENTRY;IMMUTABLE+FINANCIAL+CORE" alt="Backend Ledger" />
</a>

<p>
  <sub><b>Engineered for transactional integrity, idempotency, and auditability.</b></sub>
</p>

<!-- Live Repository Telemetry Badges -->
<p>
  <a href="https://github.com/rohann-hub/Bank-Transaction-System-Backend-Ledger-/stargazers">
    <img src="https://img.shields.io/github/stars/rohann-hub/Bank-Transaction-System-Backend-Ledger-?style=for-the-badge&logo=github&label=Star%20Repo&color=10B981&labelColor=0B0F19" alt="Stars" />
  </a>
  &nbsp;
  <a href="https://github.com/rohann-hub/Bank-Transaction-System-Backend-Ledger-/network/members">
    <img src="https://img.shields.io/github/forks/rohann-hub/Bank-Transaction-System-Backend-Ledger-?style=for-the-badge&logo=git&label=Fork&color=00E5FF&labelColor=0B0F19" alt="Forks" />
  </a>
  &nbsp;
  <a href="https://github.com/rohann-hub/Bank-Transaction-System-Backend-Ledger-/issues">
    <img src="https://img.shields.io/github/issues/rohann-hub/Bank-Transaction-System-Backend-Ledger-?style=for-the-badge&logo=github&label=Issues&color=1E293B&labelColor=0B0F19" alt="Issues" />
  </a>
</p>

<br />

---

### Architected & Maintained By

<a href="https://github.com/rohann-hub" target="_blank">
  <img src="https://img.shields.io/badge/GitHub-@rohann--hub-0B0F19?style=for-the-badge&logo=github&logoColor=00E5FF" alt="GitHub" />
</a>
&nbsp;
<a href="https://www.linkedin.com/in/rupjitshil" target="_blank">
  <img src="https://img.shields.io/badge/LinkedIn-Rupjit_Shil-0B0F19?style=for-the-badge&logo=linkedin&logoColor=00E5FF" alt="LinkedIn" />
</a>
&nbsp;
<a href="https://rohanhub.netlify.app" target="_blank">
  <img src="https://img.shields.io/badge/Portfolio-rohanhub.netlify.app-0B0F19?style=for-the-badge&logo=vercel&logoColor=10B981" alt="Portfolio" />
</a>

<br />

<sub>If this architecture helped you, drop a <b>Star</b> to support open-source fintech engineering.</sub>

</div>
