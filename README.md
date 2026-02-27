# 🚀 ProjectFlow

A full-stack **MERN** project management application with real-time Kanban boards, Gantt chart timelines, task comments, and analytics dashboards.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, React Router, Zustand, @hello-pangea/dnd |
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB Atlas |
| Auth | JWT (jsonwebtoken, bcryptjs) |
| Styling | Vanilla CSS (premium dark theme) |

## Features

- ✅ **User Authentication** — JWT-based register/login
- 📋 **Kanban Board** — Drag-and-drop task management
- 📊 **Gantt Chart** — Timeline view with auto-calculated date ranges
- 💬 **Comments** — Task-level discussions
- 📈 **Analytics** — Donut charts, bar graphs, completion rate, assignee breakdown
- 🎨 **Premium UI** — Dark theme with glassmorphism, gradients, micro-animations

## Setup

### 1. Backend
```bash
cd backend
cp .env.example .env  # Add your MongoDB URI & JWT secret
npm install
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

### Environment Variables

**Backend (.env)**
```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/projectflow
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
```

**Frontend (.env)**
```
VITE_API_URL=http://localhost:5000/api
```

## Deployment

1. **Backend** → Deploy to Render (free tier)
2. **Frontend** → Deploy to Vercel
3. **Database** → MongoDB Atlas (free tier)

## License

MIT 
