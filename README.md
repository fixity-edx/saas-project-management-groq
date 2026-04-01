# SaaS-Style Project Management Tool (Mini Jira/Trello) ✅
Groq AI + JWT Auth + RBAC + Security

✅ React (Vite) + TailwindCSS (Liquid Glass UI)  
✅ Node.js + Express + MongoDB Atlas  
✅ AI: Groq API generates task description + summarizes updates  
✅ Security: JWT, bcrypt, RBAC, validation, sanitization, Helmet, rate-limit, optional CSRF  

---

## Folder Structure
```
saas-project-management-groq-rbac/
  frontend/
  backend/
  README.md
```

---

# Features

## User
- View assigned tasks
- Update status (Pending/In Progress/Completed)
- Status update auto-generates AI summary

## Admin
- Create projects
- Create tasks (AI generates description)
- Assign member to tasks
- Generate AI summary manually (button)

## Optional
- Search/filter tasks
- Basic analytics count (projects/tasks)
- Optional email notifications via Resend

---

# 1) Backend Setup
```bash
cd backend
npm install
cp .env.example .env
npm start
```

Backend: `http://localhost:5000`

Fill `.env`:
- `MONGODB_URI`
- `JWT_SECRET`
- `GROQ_API_KEY`

---

# 2) Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend: `http://localhost:5173`

---

# RBAC - Create Admin
All signups are created as `role=user`.

Make admin:
MongoDB Atlas → `users` collection → change role:
```json
"role": "admin"
```

---

# Groq AI Setup
From console.groq.com:
```
GROQ_API_KEY=...
GROQ_MODEL=llama-3.1-8b-instant
```

---

# Deployment (Free Tier)

## Backend → Render
- Root: `backend`
- Build: `npm install`
- Start: `npm start`

## Frontend → Vercel
- Root: `frontend`
- Env var:
```
VITE_API_BASE_URL=https://<render-backend-url>
```

---

# Security Notes (for Viva)
- bcrypt hashing
- JWT + token expiry
- logout token invalidation (blacklist TTL)
- helmet
- rate limiter
- validation + sanitization
- optional CSRF (`ENABLE_CSRF=1`)
- HTTPS-ready

---

## Author
Final Year BTech Mini Project - SaaS Project Management Tool
