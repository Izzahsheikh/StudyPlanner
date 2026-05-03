# 📚 StudyPlanner

A full-stack student productivity web application for managing tasks, classes, exams, focus sessions, and more — built for CS4032 Web Programming.

## 🌟 Features

- **Authentication** — JWT-based login/signup with bcrypt password hashing, forgot/reset password flow
- **Role-Based Access Control** — Admin and User roles; admin dashboard with user management
- **Task Management** — Add, complete, and delete tasks and exams with priority levels
- **Weekly Class Schedule** — Visual weekly grid showing your class timetable
- **Calendar View** — Interactive calendar highlighting days with due tasks/exams
- **Focus Timer** — Pomodoro (25/5), Marathon (90/20), and Custom modes with Web Audio API alerts
- **Leaderboard** — Weekly study hours ranking among all users
- **Dark Mode** — Full dark/light theme toggle saved to localStorage
- **Responsive Design** — Works on mobile (375px) through desktop (1440px)
- **Session Security** — JWT expiry triggers automatic re-login via axios interceptor

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite, React Router v6, Tailwind CSS |
| Backend | Node.js + Express |
| Database | MongoDB with Mongoose |
| Auth | JWT + bcryptjs |
| Notifications | react-hot-toast |
| Calendar | react-calendar |

## 🚀 Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free tier works)

### 1. Clone the repository
```bash
git clone https://github.com/your-username/study-planner.git
cd study-planner
```

### 2. Install server dependencies
```bash
cd server
npm install
```

### 3. Configure server environment
Edit `server/.env` and fill in your MongoDB URI:
```
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/studyplanner
JWT_SECRET=supersecretjwtkey123!
JWT_EXPIRES_IN=1h
CLIENT_URL=http://localhost:5173
```

### 4. Install client dependencies
```bash
cd ../client
npm install
```

### 5. Run the development servers

**Terminal 1 — Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
```

The app will be available at **http://localhost:5173**

## 🔐 Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Server port (default: 5000) |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret key for signing JWT tokens |
| `JWT_EXPIRES_IN` | Token expiry duration (e.g. `1h`, `7d`) |
| `CLIENT_URL` | Frontend URL for CORS (default: `http://localhost:5173`) |
| `VITE_API_URL` | Backend API base URL (client-side) |

## 👤 Creating the First Admin User

After registering a user through the UI, manually set their role to `admin` in MongoDB Atlas:

1. Open your cluster in MongoDB Atlas
2. Navigate to **Browse Collections → studyplanner → users**
3. Find the user document and click **Edit**
4. Change `"role": "user"` to `"role": "admin"`
5. Save — the user will now see the Admin Panel in the sidebar

## 🌐 Live Demo

> **Demo link:** _[Coming soon — deploy to Vercel/Render]_

## 📁 Project Structure

```
study-planner/
├── server/
│   ├── models/          # Mongoose schemas (User, Task, FocusSession)
│   ├── middleware/      # JWT verification, admin guard
│   ├── routes/          # Auth, tasks, focus, admin, leaderboard
│   └── index.js         # Express app entry point
└── client/
    └── src/
        ├── api/         # Axios instance with interceptors
        ├── context/     # AuthContext (JWT state management)
        ├── components/  # Navbar, Sidebar, Footer, Layout, ProtectedRoute
        └── pages/       # All page components
```

## 🔒 Security Notes

- Passwords are **always** hashed with bcrypt (salt rounds: 10) before storage
- Plain-text passwords are **never** logged or stored
- Password comparison uses `bcrypt.compare()` only — never string equality
- Password reset tokens are SHA-256 hashed before storage (raw token never persisted)
- All protected API routes verify JWT via middleware before processing
- Admin routes require both `verifyToken` AND `requireAdmin` middleware
- Expired JWT returns 401 → frontend interceptor clears storage and redirects to `/login`

---

Built with ❤️ for CS4032 Web Programming Final Project
