# Resume2Portfolio

> **Transform any PDF resume into a responsive, standalone developer portfolio website with zero manual data entry.**

**Resume2Portfolio** is a full-stack web application that takes an uploaded PDF resume, extracts raw text in-memory, maps it into a strict JSON profile schema using **Google Gemini Flash (`gemini-flash-lite-latest` / `gemini-3-flash-preview` / `gemini-2.5-flash`)** (with a built-in deterministic regex/heuristic fallback parser when no API key is configured), renders a live desktop/mobile preview, and exports a completely self-contained `.html` portfolio ready to host anywhere.

---

## Application Screenshots

### 1. Landing & PDF Upload Screen
![Upload Screen](./screenshots/01-upload-screen.png)

### 2. Generated Portfolio — Hero, About & Experience
![Generated Portfolio Top](./screenshots/02-generated-portfolio-top.png)

### 3. Template Gallery & AI Design Inspiration
![Template Gallery](./screenshots/03-template-gallery.png)

### 4. Generated Portfolio — Projects, Skills, Education & Achievements
![Generated Portfolio Lower Sections](./screenshots/04-generated-portfolio-projects.png)

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 6, Tailwind CSS v4, Lucide Icons (`lucide-react`) |
| **Backend** | Node.js, Express 4, Multer (in-memory upload), `cors`, `dotenv` |
| **PDF Parsing** | `pdf-parse` (primary) + `pdfjs-dist` (automatic fallback for modern compressed XRef PDFs) |
| **AI & Fallback Extraction** | `@google/generative-ai` (Gemini Flash (`gemini-flash-lite-latest` / `gemini-3-flash-preview` / `gemini-2.5-flash`) with Structured JSON Outputs) + deterministic regex/heuristic fallback parser |
| **Sample Data** | `pdfkit` (`backend/scripts/generateSamplePdf.js`) |

---

## Implementation Approach & Architecture

```text
  PDF Upload (React + Vite)
         │
         ▼  POST /api/parse-resume (multipart/form-data)
  PDF Text Extraction (backend/services/pdfExtractor.js)
    ├─ Primary: pdf-parse
    └─ Fallback: pdfjs-dist (for modern compressed XRef streams)
         │
         ▼
  Structured Profile Extraction
    ├─ GEMINI_API_KEY set? ──▶ Gemini Flash (Structured JSON Schema)
    └─ No API key / error  ──▶ Heuristic & Regex Fallback Parser
         │
         ▼
  Schema Normalization (backend/services/schemaNormalizer.js)
    └─ Strips empty fields, deduplicates tags, normalizes URLs
         │
         ▼
  Static Portfolio Generator (backend/services/portfolioHtmlGenerator.js)
    ├─ Graceful Omission: hides any empty section & its navbar link
    └─ Self-contained HTML + CSS + Light/Dark Theme Toggle
         │
         ▼
  Live Preview (Desktop / Mobile Toggle) + One-Click .html Download
```

1. **PDF Upload & Text Extraction Pipeline:**
   - The frontend validates `.pdf` file type and size (max 10 MB) before sending `multipart/form-data` to `POST /api/parse-resume`.
   - The backend verifies the `%PDF-` magic header, extracts text in-memory with `pdf-parse` (falling back to `pdfjs-dist` if needed), and returns clear errors for empty, corrupted, or image-only PDFs.
2. **Structured JSON Profile Mapping & Fallback Mode:**
   - When `GEMINI_API_KEY` is configured, Gemini Flash (`gemini-flash-lite-latest` / `gemini-3-flash-preview` / `gemini-2.5-flash`) is called with `responseMimeType: "application/json"` and a strict `responseSchema` (`name`, `headline`, `about`, `contact`, `education`, `experience`, `skills`, `projects`, `certifications_and_achievements`) and instructed never to invent or hallucinate details.
   - If `GEMINI_API_KEY` is omitted or an API call fails, `fallbackExtractor.js` parses sections, dates, contact links, skills, projects, and bullet highlights deterministically so the app works out-of-the-box.
3. **Graceful Omission & Standalone HTML Export:**
   - `schemaNormalizer.js` removes blank entries and normalizes URLs.
   - `portfolioHtmlGenerator.js` dynamically omits any empty section—along with its navbar link—and outputs a single-file static `.html` document with embedded CSS, responsive layout, and a built-in Dark/Light theme toggle.
4. **Public Template Gallery, Safe AI Design Inspiration & JSON Resume Export:**
   - `templateService.js` fetches curated open-source HTML portfolio templates from the **GitHub REST API** (cached in-memory for 1 hour) and pairs them with 4 built-in presets (**Modern Dark**, **Minimal Clean**, **Developer Split**, **Bento Grid**) as an instant offline fallback.
   - Only safe template metadata/style cues are passed to Gemini to generate a `designConfig` (`themeMode`, `accentColor`, `layoutStyle`, `fontPairing`, `heroTagline`, `inspirationSource`), which is strictly validated by `designConfigValidator.js` against allowlists and hex regexes so untrusted third-party HTML/JS is never executed.
   - Users can switch templates, click **"Surprise Me (AI Style)"** via `POST /api/render-portfolio` without re-uploading their PDF, or export a standard **`resume.json`** (`jsonResumeConverter.js`) compatible with `registry.jsonresume.org` themes.

---

## Project Structure

```text
R2P/
├── backend/
│   ├── scripts/
│   │   └── generateSamplePdf.js         # Generates synthetic sample PDF resume
│   ├── services/
│   │   ├── designConfigValidator.js     # Allowlist & hex validator for AI designConfig
│   │   ├── fallbackExtractor.js         # Deterministic regex/heuristic parser
│   │   ├── geminiExtractor.js           # Gemini Flash structured JSON & design extractor
│   │   ├── jsonResumeConverter.js       # Converts parsed data to JSON Resume schema
│   │   ├── pdfExtractor.js              # pdf-parse + pdfjs-dist text extractor
│   │   ├── portfolioHtmlGenerator.js    # Self-contained static HTML generator
│   │   ├── schemaNormalizer.js          # Schema sanitizer & URL normalizer
│   │   └── templateService.js           # GitHub REST API template gallery + presets
│   ├── package.json
│   └── server.js                        # Express API server
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── PortfolioPreview.jsx     # Live preview, Template Gallery, .html & resume.json export
│   │   │   └── UploadView.jsx           # Drag-and-drop PDF upload & multi-step loader
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── sample-data/
│   └── akhil_sharma_sample_resume.pdf    # Synthetic anonymized resume for 1-click testing
├── screenshots/
│   ├── 01-upload-screen.png
│   ├── 02-generated-portfolio-top.png
│   ├── 03-template-gallery.png
│   └── 04-generated-portfolio-projects.png
├── .env.example
├── .gitignore
└── README.md
```

---

## Local Setup & Execution Instructions

### Prerequisites
- **Node.js** `v18+` and **npm**

### 1. Clone the Repository
```bash
git clone https://github.com/AnshSomani/R2P.git
cd R2P
```

### 2. Install Dependencies
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 3. Start Both Servers
Open two terminals:

**Terminal 1 — Backend (`http://localhost:5000`):**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend (`http://localhost:5173`):**
```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser, upload any `.pdf` resume, or click **"Try with Sample Resume"** to test with `/sample-data/akhil_sharma_sample_resume.pdf`.

---

## API & Environment Configuration

Copy `.env.example` into `backend/.env`:
```bash
cp .env.example backend/.env
```

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | No | *(empty)* | Google Gemini API key. Enables Gemini Flash (`gemini-flash-lite-latest` / `gemini-3-flash-preview` / `gemini-2.5-flash`) structured JSON extraction. When omitted or invalid, the backend automatically uses the built-in heuristic fallback parser. |
| `PORT` | No | `5000` | Port for the Express API server. |

### API Endpoints
- `GET /api/health` — Returns `{ status: "ok", geminiConfigured: boolean }`.
- `GET /api/templates` — Returns `{ templates, cached, source }` from the GitHub REST API (1-hour cache) + built-in presets.
- `GET /api/templates/:id` — Returns `{ template }` metadata for a specific template ID.
- `POST /api/parse-resume` — Accepts `multipart/form-data` with field `resume` (`.pdf` only, max 10 MB). Returns `{ data, designConfig, html, jsonResume, meta }`.
- `POST /api/sample-resume` — Parses `/sample-data/akhil_sharma_sample_resume.pdf` and returns `{ data, designConfig, html, jsonResume, meta }`.
- `POST /api/render-portfolio` — Re-renders `{ designConfig, html, jsonResume }` for existing parsed `data` using a selected `templateId` or `surpriseMe: true`.
