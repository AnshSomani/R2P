# Resume2Portfolio (R2P)

> **Transform any PDF resume into a responsive, standalone developer portfolio website with zero manual data entry.**

**Resume2Portfolio** takes an uploaded PDF resume, extracts raw text and embedded PDF hyperlink annotations in-memory, structures the candidate's profile using **Google Gemini** (with a hardened offline heuristic/regex fallback parser when no API key is configured), pairs it with a **Template Gallery & AI Design Inspiration** system, and exports both a self-contained static `.html` portfolio and a standard `resume.json` file.

---

## Application Screenshots

### 1. Main Page — Upload, Google Drive Import & Sample Resume
![Main Upload Page](./screenshots/01-main-upload-page.png)

### 2. Select Template Page — Template Gallery & "Surprise Me"
![Select Template Gallery](./screenshots/02-select-template-gallery.png)

### 3. Ansh's Signature Layout Showcase (`ansh-signature`)
![Ansh Signature Showcase](./screenshots/03-ansh-signature-showcase.png)

### 4. Random Layout Showcase (`brutalist` via Surprise Me)
![Random Layout Showcase](./screenshots/04-random-layout-showcase.png)

### 5. Another Random Layout Showcase + Background Music Player (`editorial`)
![Random Layout and Music Player](./screenshots/05-random-layout-music-player.png)

---

## Key Features

- **Zero-Entry PDF Parsing & Embedded Hyperlink Extraction:**
  - Validates `.pdf` file type, `%PDF-` magic header, and size (max 10 MB) with clear errors for empty, corrupted, or image-only PDFs.
  - Uses coordinate-aware `pdfjs-dist` (`page.getTextContent()` + `page.getAnnotations()`) to prevent word concatenation and extract hidden PDF `Link` annotations (GitHub repos, live project demos, LinkedIn, personal websites, `mailto:` emails, and certificate verification URLs) rendered as clickable links.
- **Structured AI Extraction + Hardened Offline Fallback:**
  - Uses `@google/generative-ai` with strict JSON `responseSchema` across an active Gemini Flash fallback chain (`gemini-flash-lite-latest` → `gemini-3-flash-preview` → `gemini-3.1-flash-lite-preview`, 18s shared AI budget with a 6s per-model cap) and strips markdown fences before parsing.
  - Includes a deterministic regex/heuristic fallback parser (`fallbackExtractor.js`) that merges wrapped continuation lines, filters standalone sub-headers/link labels, and maps extracted hyperlinks cleanly when `GEMINI_API_KEY` is omitted or unavailable.
- **Graceful Omission Rule:**
  - Any section missing from the uploaded resume (e.g., Experience, Projects, Certifications) is completely hidden from both the page body and the navbar—no empty placeholders or fabricated data.
- **Template Gallery & Safe AI Design Inspiration:**
  - Fetches curated open-source HTML portfolio templates from the **GitHub REST API** (`api.github.com`, cached in-memory for 1 hour) alongside 4 built-in presets (**Modern Dark**, **Minimal Clean**, **Developer Split**, **Bento Grid**).
  - Passes only safe template metadata/style cues to Gemini to generate a `designConfig` (`themeMode`, `accentColor`, `layoutStyle`, `fontPairing`, `heroTagline`, `inspirationSource`), strictly validated by `designConfigValidator.js` against allowlists and 6-digit hex regexes.
  - Supports instant template switching and **"Surprise Me (AI Style)"** via `POST /api/render-portfolio` without re-uploading the PDF.
- **Responsive Preview, Smooth Navigation & Dual Exports:**
  - Live **Desktop / Mobile** preview with a Light/Dark theme toggle, `scroll-margin-top` offset, and smooth anchor scrolling across `#about`, `#experience`, `#projects`, `#skills`, `#education`, `#achievements`, and `#contact`.
  - One-click **Download Portfolio (.html)** (zero external CSS/JS dependencies) and **Export `resume.json`** (standard JSON Resume schema compatible with `registry.jsonresume.org` themes).
- **Google Drive PDF Import:**
  - Paste any shareable Google Drive PDF link (`Anyone with the link`) right on the upload screen to import and parse it via `POST /api/parse-resume-url` through the exact same PDF + hyperlink + AI/fallback pipeline.
- **Background Music Player (10 Built-in Tracks + Device Browse):**
  - Navbar `Music` pill (paused/muted by default) with an animated equalizer indicator and compact popover inspired by `portfolio_website`.
  - Includes **10 offline Web Audio API tracks** (*Midnight Lo-Fi* through *Morning Breeze*) with Prev/Next/Random, track selector, Volume/Mute, and **Browse from Device** (`accept="audio/*"`), embedding `< 2 MB` uploaded audio into exported `.html` files.
- **Synthetic Sample Resume:**
  - Includes a one-click **"Try with Sample Resume"** flow powered by `/sample-data/akhil_sharma_sample_resume.pdf` (100% synthetic, anonymized **Akhil Sharma** profile).

---

### 15 Built-in Portfolio Templates

| # | Template | Layout Engine | Style & Palette | Credit / Inspiration |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Ansh's Signature** | `ansh-signature` | Obsidian spiral-track, cyan-indigo glow | Inspired by [`AnshSomani/portfolio_website`](https://github.com/AnshSomani/portfolio_website) |
| 2 | **Ansh Signature — Midnight** | `ansh-signature` | Obsidian spiral-track, warm amber-gold | Inspired by [`AnshSomani/portfolio_website`](https://github.com/AnshSomani/portfolio_website) |
| 3 | **Modern Dark** | `classic-top` | Dark slate, indigo glassmorphic cards | Original R2P Preset |
| 4 | **Glass Aurora** | `classic-top` | Multi-orb aurora backdrop, frosted glass | Inspired by `aurora-glass` (MIT) |
| 5 | **Navy & Teal** | `sidebar-fixed` | Sticky sidebar, midnight navy & mint teal | Inspired by [`bchiang7/v4`](https://github.com/bchiang7/v4) (MIT) |
| 6 | **Nordic Slate** | `sidebar-fixed` | Sticky sidebar, cool Scandinavian slate | Inspired by `nordic-minimal` (MIT) |
| 7 | **Developer Split** | `split-hero` | Two-column hero split, compact project rows | Original R2P Preset |
| 8 | **Minimal Clean** | `split-hero` | Crisp light split-hero, hairline dividers | Original R2P Preset |
| 9 | **Bento Grid** | `bento-grid` | Asymmetric 12-col Bento dashboard, emerald | Original R2P Preset |
| 10 | **Cyberpunk Neon** | `bento-grid` | Neon magenta-violet Bento dashboard | Inspired by `neon-cyberpunk` (Open Source) |
| 11 | **Terminal / CLI** | `terminal-cli` | Phosphor green-on-black, `$ ` prompts | Inspired by `terminal-portfolio` (MIT) |
| 12 | **Editorial Magazine** | `editorial` | Warm ivory masthead, numbered sections | Inspired by `editorial-cv` (Open Source) |
| 13 | **Warm Paper** | `editorial` | Cream parchment, terracotta accents | Inspired by `warm-paper` (Open Source) |
| 14 | **Brutalist Bold** | `brutalist` | Thick ink borders, sharp offset shadows | Inspired by `neobrutalism-portfolio` (MIT) |
| 15 | **Corporate Executive** | `brutalist` | Crisp white neo-grid, royal navy borders | Inspired by `executive-resume` (MIT) |

---

## Technology Stack & Technical Changes

| Layer | Technologies & Implementation Details |
| :--- | :--- |
| **Frontend** | React 19, Vite 6, Tailwind CSS v4, Lucide Icons (`lucide-react`), `AbortController` 25s request timeout, dynamic `<iframe>` key re-rendering |
| **Backend** | Node.js, Express 4, Multer (in-memory 10 MB PDF upload), `cors`, `dotenv` |
| **PDF & Link Extraction** | `pdfjs-dist` (coordinate-aware spacing + `getAnnotations()` for embedded `Link` URIs) + `pdf-parse` fallback |
| **AI & Fallback Extraction** | `@google/generative-ai` (`gemini-flash-lite-latest`, `gemini-3-flash-preview`, `gemini-3.1-flash-lite-preview` with `responseSchema`) + `fallbackExtractor.js` |
| **Templates & Standards** | GitHub REST API (`1h` in-memory cache) + 4 built-in presets, `designConfigValidator.js`, `jsonResumeConverter.js` |
| **Sample Data** | `pdfkit` (`backend/scripts/generateSamplePdf.js`) |

---

## Implementation Approach & Architecture

```text
  PDF Upload (React + Vite)
         │
         ▼  POST /api/parse-resume (multipart/form-data)
  PDF Text & Link Extraction (backend/services/pdfExtractor.js)
    ├─ Primary: pdfjs-dist (coordinate-aware text + Link annotations)
    └─ Fallback: pdf-parse
         │
         ▼
  Structured Profile & Style Extraction
    ├─ GEMINI_API_KEY set? ──▶ Gemini Flash chain (Resume JSON + designConfig)
    └─ No API key / error  ──▶ Heuristic Fallback Parser + Template styleCues
         │
         ▼
  Normalization & Validation
    ├─ schemaNormalizer.js     ──▶ Strips empty fields, normalizes URLs
    └─ designConfigValidator.js ──▶ Allowlist & hex-color validation
         │
         ▼
  Output & Live Preview
    ├─ portfolioHtmlGenerator.js ──▶ Self-contained .html (Graceful Omission)
    ├─ jsonResumeConverter.js    ──▶ Standard resume.json export
    └─ PortfolioPreview.jsx      ──▶ Desktop/Mobile toggle, Templates, Surprise Me
```

---

## Project Structure

```text
R2P/
├── backend/
│   ├── scripts/
│   │   └── generateSamplePdf.js         # Generates Akhil Sharma synthetic sample PDF
│   ├── services/
│   │   ├── designConfigValidator.js     # Allowlist & hex validator for AI designConfig
│   │   ├── fallbackExtractor.js         # Deterministic regex/heuristic parser
│   │   ├── geminiExtractor.js           # Gemini Flash structured JSON & design extractor
│   │   ├── jsonResumeConverter.js       # Converts parsed data to JSON Resume schema
│   │   ├── layoutBuilders.js            # 7 structural HTML/DOM layout engines
│   │   ├── musicTracksData.js           # 10 built-in Web Audio API ambient tracks
│   │   ├── pdfExtractor.js              # pdfjs-dist text + Link annotation extractor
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
│   └── akhil_sharma_sample_resume.pdf   # Synthetic anonymized resume for 1-click testing
├── screenshots/
│   ├── 01-main-upload-page.png
│   ├── 02-select-template-gallery.png
│   ├── 03-ansh-signature-showcase.png
│   ├── 04-random-layout-showcase.png
│   └── 05-random-layout-music-player.png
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

### 3. Configure Environment Variables (Optional)
Copy `.env.example` into `backend/.env`:
```bash
cp .env.example backend/.env
```

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | No | *(empty)* | Google Gemini API key. Enables Gemini Flash structured extraction & AI design inspiration. When omitted or unavailable, the backend automatically uses the built-in heuristic fallback parser. |
| `PORT` | No | `5000` | Port for the Express API server. |

### 4. Start Both Servers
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

## API Endpoints

- `GET /api/health` — Returns `{ status: "ok", geminiConfigured: boolean }`.
- `GET /api/templates` — Returns `{ templates, cached, source }` from the GitHub REST API (1-hour cache) + built-in presets.
- `GET /api/templates/:id` — Returns `{ template }` metadata for a specific template ID.
- `POST /api/parse-resume` — Accepts `multipart/form-data` with field `resume` (`.pdf` only, max 10 MB). Returns `{ data, designConfig, html, jsonResume, meta }`.
- `POST /api/parse-resume-url` — Accepts `{ url }` for a publicly shared Google Drive PDF link and returns `{ data, designConfig, html, jsonResume, meta }`.
- `POST /api/sample-resume` — Parses `/sample-data/akhil_sharma_sample_resume.pdf` and returns `{ data, designConfig, html, jsonResume, meta }`.
- `POST /api/render-portfolio` — Re-renders `{ designConfig, html, jsonResume }` for existing parsed `data` using a selected `templateId` or `surpriseMe: true`.
