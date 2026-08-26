# Aapka Sahayak 🇮🇳

**Aapka Sahayak** is a full-stack civic grievance management platform designed to handle citizen complaints in a structured, transparent, and scalable way. The system connects **citizens**, **administrators**, and **authorities** through a single interface, focusing on clean workflows, secure access, and real-world backend architecture.

---

## 🚀 Features

### 🤖 AI-Powered Voice Agent
- Handles **inbound and outbound calls** for civic complaints
- Captures citizen details **via voice conversations**
- Automatically categorizes issues using AI
- Generates **unique complaint IDs** for every request
- Stores complaints in a **centralized database**
- Auto-calls citizens after resolution to **confirm closure or reopen cases**

### 👤 Citizen Side
- Register complaints through **voice calls** or digital interface
- Secure user authentication (JWT based)
- Track complaint status in real time
- View complaint history and activity

### 🛠️ Admin Panel
- Role-based protected routes
- View and manage complaints
- Update complaint status (open / resolved / reopened)
- Dashboard with structured data tables

### 🔐 Security
- JWT Authentication & Authorization
- Password hashing using bcrypt
- Protected admin APIs
- Middleware-based access control

---

## 🧱 Tech Stack

### Frontend
- HTML5
- CSS3
- Typescript
- React.js

### Backend
- Node.js
- Express.js
- Prisma ORM
- MySQL

### Auth & Utilities
- JSON Web Tokens (JWT)
- bcrypt
- REST APIs

---

## 📁 Project Structure (Simplified)

```
AAPKA-SAHAYAK/
│
├── backend/
│   ├── constants/
│   ├── http/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   └── services/
│   ├── prisma/
│   ├── scripts/
│   ├── sockets/
│   ├── utils/
│   └── app.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── data/
│   │   ├── lib/
│   │   ├── types/
│   │   └── test/
│   ├── index.html
│   └── vite.config.ts
│
└── README.md
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/your-username/aapka-sahayak.git
cd aapka-sahayak
```

### 2️⃣ Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file:
```env
DATABASE_URL="mysql://user:password@localhost:3306/aapka_sahayak"
JWT_SECRET="your_secret_key"
```

Run Prisma:
```bash
npx prisma migrate dev
npx prisma generate
```

Start the server:
```bash
npm start
```

### 3️⃣ Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

---

## 🔄 API Overview (Sample)

| Method | Endpoint | Description |
|------|---------|-------------|
| POST | /auth/register | Citizen registration |
| POST | /auth/login | Login & JWT issue |
| GET | /complaints | Fetch complaints |
| POST | /complaints | Create complaint |
| PATCH | /complaints/:id | Update status |

---



## 🎯 Learning Outcomes

- Real‑world JWT authentication flow
- Role‑based access control
- Backend architecture with Prisma
- Admin dashboard design
- Secure REST API development

---

## 🤝 Contributing

Contributions are welcome! If you’d like to improve the project:
1. Fork the repo
2. Create a new branch
3. Commit your changes
4. Open a Pull Request

---

## 📜 License

This project is licensed under the **MIT License**.


---

## 🙌 Acknowledgements

Built as a learning‑driven, real‑world inspired project to understand **full‑stack development**, **system design**, and **backend security**.

> _“Aapka Sahayak – Technology that serves people.”_ 🇮🇳

---

## Testing & Validation

The application was tested using the existing production codebase without modifying the source code.

### API Performance Testing
- **1,000 sequential requests** tested against `GET /api/admin/complaints`
- **Average response time:** 1.89 ms
- **P95 latency:** 3 ms
- **Maximum latency:** 11 ms
- **Result:** 100% requests completed successfully

### Authentication Testing
- **100 API authentication checks** performed
- **40/40** valid JWT requests accepted
- **30/30** requests without JWT rejected with `401`
- **30/30** invalid JWT requests rejected with `401`
- **Overall expected-response compliance:** 100%