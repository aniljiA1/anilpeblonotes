# ✦ Peblo Notes — AI-Powered Collaborative Workspace

A full-stack notes application with AI-powered summaries, smart search, public sharing, and productivity insights.

---

# Deploy:
Live: https://anilpeblonotes.vercel.app
Backend: https://anilpeblonotes-1.onrender.com/api/health

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| AI | Anthropic Claude (Haiku) |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| State | Zustand |
| Charts | Recharts |

---

## Features

- **Auth** — Signup/login with JWT sessions, protected routes
- **Notes Workspace** — Create, edit, tag, categorize, archive notes with auto-save
- **AI Integration** — Generate summaries, extract action items, suggest titles via Claude
- **Search & Filter** — Full-text search, tag/category filters, sort options
- **Public Sharing** — Generate shareable links for notes, clean public view
- **Insights Dashboard** — Stats, weekly activity chart, top tags, category breakdown

---

## Project Structure

```
peblo-notes/
├── backend/
│   ├── src/
│   │   ├── controllers/   # auth, note, insight, shared
│   │   ├── middleware/    # JWT auth middleware
│   │   ├── models/        # User, Note (Mongoose)
│   │   ├── routes/        # Express route definitions
│   │   ├── services/      # AI service (Anthropic)
│   │   └── index.js       # Express app entry point
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── notes/     # NoteList, NoteEditor, SearchBar
    │   │   └── Layout.jsx
    │   ├── pages/         # Login, Signup, Workspace, Dashboard, SharedNote
    │   ├── services/      # Axios instance
    │   ├── store/         # Zustand stores (auth, notes)
    │   └── App.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## Setup & Installation

### Prerequisites

- Node.js 18+
- MongoDB (local or MongoDB Atlas)
- Anthropic API key ([get one here](https://console.anthropic.com))

---

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/peblo-notes
JWT_SECRET=your_very_secret_key_here
JWT_EXPIRES_IN=7d
ANTHROPIC_API_KEY=sk-ant-...your-key-here...
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start the backend:

```bash
npm run dev   # development (nodemon)
npm start     # production
```

Backend runs at `http://localhost:5000`

---

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
```

Edit `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at `http://localhost:5173`

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Create account |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user (protected) |

### Notes (all protected)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/notes` | List notes (with search/filter/sort) |
| POST | `/api/notes` | Create note |
| GET | `/api/notes/:id` | Get single note |
| PATCH | `/api/notes/:id` | Update note |
| DELETE | `/api/notes/:id` | Delete note |
| POST | `/api/notes/:id/generate-summary` | Generate AI summary |
| POST | `/api/notes/:id/share` | Generate share link |
| DELETE | `/api/notes/:id/share` | Make note private |

### Public
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/shared/:shareId` | View shared note (no auth needed) |

### Insights (protected)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/insights` | Get productivity dashboard data |

---

## Notes on AI Integration

The AI feature uses Anthropic's Claude Haiku model. When you click **"AI Summary"** in the editor:

1. The note content is sent to the backend
2. The backend calls the Anthropic API with a structured prompt
3. The model returns a JSON object with `summary`, `action_items`, and `suggested_title`
4. Results are saved in the note's `aiSummary` field and displayed in the editor

Without a valid API key, AI summaries will return an error — all other features work normally.

---

## Environment Variables Reference

### Backend
| Variable | Description | Required |
|---|---|---|
| `MONGODB_URI` | MongoDB connection string | Yes |
| `JWT_SECRET` | Secret for signing JWTs | Yes |
| `JWT_EXPIRES_IN` | Token expiry (e.g. `7d`) | Yes |
| `ANTHROPIC_API_KEY` | Anthropic API key | For AI features |
| `CLIENT_URL` | Frontend URL (for CORS) | Yes |
| `PORT` | Server port (default: 5000) | No |

### Frontend
| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL |

---

## Security Notes

- Passwords hashed with bcryptjs (salt rounds: 12)
- JWT tokens expire in 7 days
- Rate limiting: 200 requests per 15 minutes per IP
- CORS restricted to `CLIENT_URL`
- Helmet.js for HTTP security headers
- Never commit `.env` files — use `.env.example` as template

---

## Design Decisions

- **Auto-save**: Notes debounce-save every 1.2 seconds after typing stops
- **MongoDB text index**: Full-text search across title, content, and tags
- **Word count**: Computed on save for dashboard stats
- **Shared notes**: Use UUID-based share IDs (not MongoDB _id) for security
- **AI model**: Claude Haiku chosen for speed and cost-efficiency in summaries
