import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { extractTextFromPdf } from './services/pdfExtractor.js';
import { extractWithGemini, generateDesignInspirationWithGemini } from './services/geminiExtractor.js';
import { extractWithFallback } from './services/fallbackExtractor.js';
import { generatePortfolioHtml } from './services/portfolioHtmlGenerator.js';
import { getTemplates, getTemplateById, getRandomInspirationTemplate, pickRandomLayout } from './services/templateService.js';
import { validateDesignConfig } from './services/designConfigValidator.js';
import { toJsonResume } from './services/jsonResumeConverter.js';
import { normalizePortfolioData } from './services/schemaNormalizer.js';
import { downloadGoogleDrivePdf } from './services/driveService.js';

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

function getConfiguredApiKey() {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  return apiKey && apiKey !== 'your_api_key_here' ? apiKey : '';
}

function formatGeminiWarning(err) {
  const status = err?.status ? ` (${err.status})` : '';
  const reason = err?.message || 'Unknown Gemini API error';
  if (err?.isTimeout || err?.name === 'AbortError' || /timed out|timeout|budget/i.test(reason)) {
    return 'Gemini AI request timed out; used built-in heuristic parser instead.';
  }
  if (err?.status === 403 || /billing|free tier/i.test(reason)) {
    return 'Gemini API returned 403 (free tier unavailable / billing required for this API key); used built-in heuristic parser instead.';
  }
  if (err?.status === 400 || err?.status === 401 || /API_KEY_INVALID|API key not valid/i.test(reason)) {
    return 'Gemini API key is invalid or unauthorized; used built-in heuristic parser instead.';
  }
  if (err?.status === 429) {
    return 'Gemini API rate limit or quota exceeded; used built-in heuristic parser instead.';
  }
  if (err?.status === 503 || /high demand|unavailable/i.test(reason)) {
    return 'Gemini API is temporarily experiencing high demand (503); used built-in heuristic parser instead.';
  }
  return `Gemini API unavailable${status}; used built-in heuristic parser instead.`;
}

function attachDisconnectAbort(res) {
  const controller = new AbortController();
  const onClose = () => {
    if (!res.writableFinished) {
      controller.abort();
    }
  };
  res.on('close', onClose);
  return {
    signal: controller.signal,
    cleanup: () => res.off('close', onClose),
  };
}

async function processResumeBuffer(buffer, { signal } = {}) {
  const { text, numPages, embeddedLinks } = await extractTextFromPdf(buffer);
  const apiKey = getConfiguredApiKey();
  const inspirationTemplate = await getRandomInspirationTemplate();

  let data;
  let designConfig;
  let extractionMethod = 'fallback';
  let warning = null;

  if (apiKey && !signal?.aborted) {
    try {
      const geminiResult = await extractWithGemini(text, apiKey, inspirationTemplate, { signal });
      data = geminiResult.data;
      designConfig = geminiResult.designConfig;
      extractionMethod = geminiResult.modelUsed || 'gemini-flash-lite-latest';
    } catch (err) {
      if (signal?.aborted) {
        throw err;
      }
      const status = err?.status ? ` (${err.status})` : '';
      console.warn(`[Gemini Fallback] Gemini extraction failed${status}:`, err?.message || err);
      data = extractWithFallback(text, embeddedLinks);
      designConfig = validateDesignConfig(null, inspirationTemplate, data.headline);
      extractionMethod = 'fallback';
      warning = formatGeminiWarning(err);
    }
  } else {
    data = extractWithFallback(text, embeddedLinks);
    designConfig = validateDesignConfig(null, inspirationTemplate, data.headline);
  }

  const html = generatePortfolioHtml(data, designConfig);
  const jsonResume = toJsonResume(data);

  return {
    data,
    designConfig,
    html,
    jsonResume,
    meta: {
      extractionMethod,
      numPages,
      extractedChars: text.length,
      ...(warning ? { warning } : {}),
    },
  };
}

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    geminiConfigured: Boolean(getConfiguredApiKey()),
  });
});

app.get('/api/templates', async (_req, res) => {
  try {
    const result = await getTemplates();
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: `Failed to fetch templates: ${err.message}` });
  }
});

app.get('/api/templates/:id', async (req, res) => {
  try {
    const template = await getTemplateById(req.params.id);
    if (!template) {
      return res.status(404).json({ error: 'Template not found.' });
    }
    res.json({ template });
  } catch (err) {
    res.status(500).json({ error: `Failed to fetch template: ${err.message}` });
  }
});

app.post('/api/render-portfolio', async (req, res) => {
  const { signal, cleanup } = attachDisconnectAbort(res);
  try {
    const { data: rawData, templateId, surpriseMe, currentInspiration, currentLayoutEngine } = req.body || {};
    if (!rawData || typeof rawData !== 'object') {
      return res.status(400).json({ error: 'Portfolio data is required to render.' });
    }

    const data = normalizePortfolioData(rawData);
    let template = null;
    let randomLayoutOverride = null;

    if (surpriseMe) {
      const { templates } = await getTemplates();
      const current = templates.find((t) => t.name === currentInspiration);
      template = await getRandomInspirationTemplate(current?.id || null);
      randomLayoutOverride = pickRandomLayout(currentLayoutEngine || null);
    } else if (templateId) {
      template = await getTemplateById(templateId);
      if (!template) {
        return res.status(404).json({ error: 'Selected template was not found.' });
      }
    }

    let designConfig;
    const apiKey = getConfiguredApiKey();

    if (surpriseMe && apiKey && template && !signal.aborted) {
      try {
        designConfig = await generateDesignInspirationWithGemini(data, template, apiKey, { signal });
      } catch (_err) {
        designConfig = validateDesignConfig(null, template, data.headline);
      }
    } else {
      designConfig = validateDesignConfig(null, template, data.headline);
    }

    if (signal.aborted || res.writableEnded) return;

    // For Surprise Me, override layoutEngine independently (1/8 uniform chance across ALL_LAYOUTS)
    if (randomLayoutOverride) {
      designConfig = validateDesignConfig(
        { ...designConfig, layoutEngine: randomLayoutOverride },
        template,
        data.headline
      );
    }

    const html = generatePortfolioHtml(data, designConfig);
    const jsonResume = toJsonResume(data);

    res.json({
      designConfig,
      html,
      jsonResume,
    });
  } catch (err) {
    if (!signal.aborted && !res.headersSent) {
      res.status(500).json({ error: `Failed to render portfolio: ${err.message}` });
    }
  } finally {
    cleanup();
  }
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

    const { signal, cleanup } = attachDisconnectAbort(res);
    try {
      const result = await processResumeBuffer(req.file.buffer, { signal });
      if (!signal.aborted && !res.headersSent) {
        return res.json(result);
      }
    } catch (err) {
      if (!signal.aborted && !res.headersSent) {
        return res.status(422).json({ error: err.message || 'Failed to parse resume PDF.' });
      }
    } finally {
      cleanup();
    }
  });
});

app.post('/api/parse-resume-url', async (req, res) => {
  const { url } = req.body || {};
  if (!url || typeof url !== 'string' || !url.trim()) {
    return res.status(400).json({ error: 'Please provide a Google Drive PDF link.' });
  }

  const { signal, cleanup } = attachDisconnectAbort(res);
  try {
    const buffer = await downloadGoogleDrivePdf(url, MAX_FILE_SIZE_BYTES);
    const result = await processResumeBuffer(buffer, { signal });
    if (!signal.aborted && !res.headersSent) {
      return res.json(result);
    }
  } catch (err) {
    if (!signal.aborted && !res.headersSent) {
      return res.status(422).json({ error: err.message || 'Failed to import PDF from Google Drive.' });
    }
  } finally {
    cleanup();
  }
});

app.post('/api/sample-resume', async (_req, res) => {
  const { signal, cleanup } = attachDisconnectAbort(res);
  try {
    const samplePath = path.resolve(__dirname, '..', 'sample-data', 'akhil_sharma_sample_resume.pdf');
    const buffer = await fs.readFile(samplePath);
    const result = await processResumeBuffer(buffer, { signal });
    if (!signal.aborted && !res.headersSent) {
      return res.json(result);
    }
  } catch (err) {
    if (!signal.aborted && !res.headersSent) {
      return res.status(500).json({
        error: `Failed to process sample resume: ${err.message}`,
      });
    }
  } finally {
    cleanup();
  }
});

app.listen(PORT, () => {
  console.log(`Resume2Portfolio backend listening on http://localhost:${PORT}`);
});
