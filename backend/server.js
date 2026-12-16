import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { extractTextFromPdf } from './services/pdfExtractor.js';
import { extractWithGemini } from './services/geminiExtractor.js';
import { extractWithFallback } from './services/fallbackExtractor.js';
import { generatePortfolioHtml } from './services/portfolioHtmlGenerator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

app.use(cors());
app.use(express.json({ limit: '2mb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
  fileFilter: (_req, file, cb) => {
    const isPdfMime = file.mimetype === 'application/pdf' || file.mimetype === 'application/x-pdf';
    const isPdfExt = file.originalname?.toLowerCase().endsWith('.pdf');
    if (!isPdfMime && !isPdfExt) {
      return cb(new Error('Only .pdf files are supported. Please upload a valid PDF resume.'));
    }
    cb(null, true);
  },
});

async function processResumeBuffer(buffer) {
  const { text, numPages } = await extractTextFromPdf(buffer);
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const hasValidApiKey = apiKey && apiKey !== 'your_api_key_here';

  let data;
  let extractionMethod = 'fallback';
  let warning = null;

  if (hasValidApiKey) {
    try {
      data = await extractWithGemini(text, apiKey);
      extractionMethod = 'gemini-3.5-flash-lite';
    } catch (err) {
      const status = err?.status ? ` (${err.status})` : '';
      const reason = err?.message || 'Unknown Gemini API error';
      console.warn(`[Gemini Fallback] Gemini extraction failed${status}:`, reason);
      data = extractWithFallback(text);
      extractionMethod = 'fallback';
      if (err?.status === 403 || /billing|free tier/i.test(reason)) {
        warning = 'Gemini API returned 403 (free tier unavailable / billing required for this API key); used built-in heuristic parser instead.';
      } else if (err?.status === 400 || err?.status === 401 || /API_KEY_INVALID|API key not valid/i.test(reason)) {
        warning = 'Gemini API key is invalid or unauthorized; used built-in heuristic parser instead.';
      } else if (err?.status === 429) {
        warning = 'Gemini API rate limit or quota exceeded; used built-in heuristic parser instead.';
      } else {
        warning = `Gemini API error${status}: ${reason.slice(0, 140)} — used built-in heuristic parser instead.`;
      }
    }
  } else {
    data = extractWithFallback(text);
  }

  const html = generatePortfolioHtml(data);

  return {
    data,
    html,
    meta: {
      extractionMethod,
      numPages,
      extractedChars: text.length,
      ...(warning ? { warning } : {}),
    },
  };
}

app.get('/api/health', (_req, res) => {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  res.json({
    status: 'ok',
    geminiConfigured: Boolean(apiKey && apiKey !== 'your_api_key_here'),
  });
});

app.post('/api/parse-resume', (req, res) => {
  upload.single('resume')(req, res, async (uploadErr) => {
    if (uploadErr) {
      const message =
        uploadErr.code === 'LIMIT_FILE_SIZE'
          ? 'File is too large. Maximum allowed size is 10 MB.'
          : uploadErr.message || 'Invalid file upload.';
      return res.status(400).json({ error: message });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded. Please select a .pdf resume.' });
    }

    try {
      const result = await processResumeBuffer(req.file.buffer);
      return res.json(result);
    } catch (err) {
      return res.status(422).json({ error: err.message || 'Failed to parse resume PDF.' });
    }
  });
});

app.post('/api/sample-resume', async (_req, res) => {
  try {
    const samplePath = path.resolve(__dirname, '..', 'sample-data', 'akhil_sharma_sample_resume.pdf');
    const buffer = await fs.readFile(samplePath);
    const result = await processResumeBuffer(buffer);
    return res.json(result);
  } catch (err) {
    return res.status(500).json({
      error: `Failed to process sample resume: ${err.message}`,
    });
  }
});

app.listen(PORT, () => {
  console.log(`Resume2Portfolio backend listening on http://localhost:${PORT}`);
});
