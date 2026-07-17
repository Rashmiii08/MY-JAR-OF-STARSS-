<div align="center">

# ✨ My Jar of Stars

*A cozy digital jar for keeping the memories you never want to lose.*

[Live Demo](#) • [Docs](./docs) • [License](./LICENSE)

</div>

---

## 🌟 What is this?

Write a memory. Pick a mood. Choose a color. Drop it into your jar as a paper star.
Click any star to revisit it. Search. Filter by feeling or date. Keep only what matters.

Built with care. No accounts. No clouds. Just you and your memories in a glass jar.

---

## 🛠 Tech Stack

| Layer | Tech |
|-------|------|
| **Frontend** | React 18 (Vite) + React Router + CSS |
| **Backend** | Python Flask + Flask-CORS |
| **Database** | SQLite |
| **Images** | Local upload, served from Flask |
| **Deploy** | Vercel (frontend) + Render (backend) |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- Python 3.8+

### Local Setup

**1. Backend** (terminal 1)
```powershell
cd backend
python -m venv venv
venv\Scripts\Activate.ps1
pip install -r requirements.txt
python init_db.py
python app.py
```
→ API runs at `http://localhost:5000`

**2. Frontend** (terminal 2)
```powershell
cd frontend
npm install
npm run dev
```
→ App runs at `http://localhost:5173`

Open your browser and start creating stars. 🌟

---

## ✨ Features

- ✅ Create memories with title, description, date, time, mood, color, photo
- ✅ Browse all memories as floating paper stars inside an illustrated glass jar
- ✅ Click any star to view the full memory in a beautiful modal
- ✅ Edit and delete memories (with confirmation)
- ✅ Search memories by keyword
- ✅ Filter by mood, date, or date range
- ✅ Surprise me: Random memory button
- ✅ Responsive design (mobile to desktop)
- ✅ Respects `prefers-reduced-motion`
- ✅ Form validation (client + server)
- ✅ Character counters for inputs

---

## 📁 Project Structure

```
my-jar-of-stars/
├── backend/                    # Flask REST API
│   ├── app.py                  # Main app + all routes
│   ├── init_db.py              # One-time DB setup
│   ├── requirements.txt
│   ├── Procfile
│   └── uploads/                # User-uploaded images
│
├── frontend/                   # React Vite SPA
│   ├── src/
│   │   ├── components/         # Button, Hero, Star, StarModal
│   │   ├── pages/              # Home, CreateStar, Jar, NotFound
│   │   ├── api.js              # Backend API client
│   │   ├── index.css           # Design tokens + global styles
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── database/                   # SQLite (created at runtime)
├── docs/                       # SRS, user stories, features, roadmap
├── tests/                      # Backend pytest tests
├── render.yaml                 # Render deployment config
├── README.md
└── LICENSE
```

## 🎨 Design

**Aesthetic:** Minimal, calm, paper-and-glass.

- Soft cream background (`#F6F1E4`)
- Elegant serif headings (Cormorant Garamond)
- Typewriter body font (Space Mono)
- Pastel star colors (rosewood, marigold, sage, periwinkle, lilac, honey)
- Torn-paper card edges & masking tape effects
- Floating animations & glass jar illustration

---

## 🧪 Testing

Run the backend test suite:
```bash
cd backend
pip install pytest
pytest tests/test_api.py -v
```

8 tests pass. ✅

---

## 🌐 Deployment

### Frontend → Vercel
1. Import this repo into Vercel
2. Set root directory to `frontend`
3. Add env var: `VITE_API_URL` = your backend URL
4. Deploy

### Backend → Render
1. Create new Web Service from this repo
2. Use the included `render.yaml` blueprint, or set:
   - Build: `pip install -r backend/requirements.txt`
   - Start: `cd backend && python init_db.py && gunicorn app:app`
3. Images stored on disk (ephemeral on free tier — add a Disk for persistence)

---

## 📖 Documentation

- [**Features**](./docs/features.md) — Data model, API routes, pages
- [**SRS**](./docs/SRS.md) — Requirements and scope
- [**User Stories**](./docs/USER_STORIES.md) — What users can do
- [**Roadmap**](./docs/ROADMAP.md) — v1.1, v2 plans

---

## 📝 License

MIT — see [LICENSE](./LICENSE).

---

<div align="center">

Made for the memories worth keeping. 🌟

</div>
