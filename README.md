# 🔍 IntelliForensics AI

An AI-powered digital forensics investigation platform for ingesting, visualizing, analyzing, and reporting on mobile device extraction (UFDR) data.

## ✨ Features

- **📁 Case Management** — Create, search, filter, sort, and track forensic cases through `Open`, `In Progress`, `Closed`, and `Archived` stages.
- **📤 UFDR Evidence Ingestion** — Drag-and-drop upload for `.json`, `.xml`, and `.csv` extraction files (contacts, calls, messages, locations, media metadata, and browser history).
- **🧠 Automated AI Analysis** — Runs communication analysis, suspicious activity detection, behavioral profiling, timeline reconstruction, and suspect priority ranking automatically after each upload.
- **💬 AI Investigation Assistant (RAG)** — Local vector embeddings via `@xenova/transformers` (`Xenova/all-MiniLM-L6-v2`) stored in FAISS, paired with Groq LLM chat (`openai/gpt-oss-120b`) to answer natural-language questions grounded in case evidence. Automatically builds the evidence index on the first question if missing.
- **🕸️ Relationship Map** — Interactive communication graph built with React Flow, highlighting suspects and high-frequency connections with an inspector details panel and suspect-only filter.
- **🗺️ Location Mapping & Timeline** — Leaflet map visualization of GPS trails and chronological event timeline with inline investigator notes and CSV export.
- **📄 Investigation Reports** — Generate and download PDF forensic reports with case summaries, flagged messages, risk assessments, and timelines.
- **🛡️ Admin Control Center** — User status management, inline case assignment, system-wide reports, activity audit logs, and AI usage metrics.
- **🔐 Authentication & Security** — JWT access/refresh tokens, bcrypt password hashing, Helmet headers, CORS, rate limiting, and XSS-safe markdown rendering.

## 🛠️ Tech Stack

| Layer | Technologies |
| --- | --- |
| **🎨 Frontend** | React 18, Vite 5, Tailwind CSS 3, React Router 6, Axios, Recharts, React Flow, Leaflet, Lucide Icons |
| **⚙️ Backend** | Node.js, Express 4, MongoDB (Mongoose 8), JWT, Multer, PDFKit, ExcelJS, csv-parse, xml2js |
| **🤖 AI / Search** | `@xenova/transformers` (local embeddings), `faiss-node` (vector store), Groq API (`openai/gpt-oss-120b`) |

## 📂 Project Structure

```text
intelliforensics/
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/     # Route handlers
│   ├── middleware/      # Auth, rate limiting, upload, validation
│   ├── models/          # Mongoose schemas & queries
│   ├── routes/          # Express API routes
│   ├── samples/         # Sample UFDR JSON file
│   ├── services/        # Extraction, RAG, graph, report & AI analysis services
│   ├── utils/           # Groq client, local embeddings, JWT, file parsers
│   ├── .env.example
│   └── server.js
└── frontend/
    └── intelliforensics-frontend-complete/
        ├── public/      # Favicon
        ├── src/         # Components, context, API client, pages
        └── .env.example
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ and npm
- **MongoDB** (Atlas free tier or local instance)
- **Groq API Key** (free tier at https://console.groq.com/keys) for AI chat
- Internet connection on the first embedding run (`all-MiniLM-L6-v2` downloads ~90 MB once and caches locally)

### 1️⃣ Clone the repository

```bash
git clone https://github.com/Loahith/intelliforensics.git
cd intelliforensics
```

### 2️⃣ Configure & start the backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` and set your values:

| Variable | Description |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string (URL-encode special characters like `@` as `%40` in passwords) |
| `JWT_SECRET` | Strong random secret for access tokens |
| `JWT_REFRESH_SECRET` | Strong random secret for refresh tokens |
| `GROQ_API_KEY` | Your Groq API key |
| `GROQ_CHAT_MODEL` | Optional; defaults to `openai/gpt-oss-120b` |
| `PORT` | Optional; defaults to `5000` |
| `CLIENT_URL` | Optional; defaults to `http://localhost:5173` |

Start the backend server:

```bash
npm start
# or for development with auto-reload:
npm run dev
```

Health check: `http://localhost:5000/api/health`

### 3️⃣ Configure & start the frontend

```bash
cd ../frontend/intelliforensics-frontend-complete
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. If your backend runs on a different URL, copy `.env.example` to `.env` and update `VITE_API_BASE_URL`.

## 🔑 Admin Account Setup

Self-registration assigns the `investigator` role by default. To access the Admin Panel, register a user through the UI and update their document in MongoDB:

```js
db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```

## 🧪 Sample Data

A sample extraction file is included at `backend/samples/sample_ufdr.json` so you can create a case and test evidence extraction, graphing, AI chat, and PDF report generation right away.

## 👨‍💻 Developer

Developed by **Loahith V** — [@Loahith](https://github.com/Loahith)

## 📜 License

This project is licensed under the [MIT License](LICENSE).
