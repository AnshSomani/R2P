import { createRequire } from 'node:module';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';

const require = createRequire(import.meta.url);
// Import internal parser directly to avoid pdf-parse's index.js test-file side effect
const pdfParse = require('pdf-parse/lib/pdf-parse.js');

/**
 * Extracts text using pdfjs-dist with coordinate-aware horizontal and vertical spacing
 * so words are not concatenated across PDF text runs and wrapped lines remain structured.
 */
async function extractWithPdfJs(buffer) {
  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(buffer),
    useSystemFonts: true,
    verbosity: 0,
  });
  const doc = await loadingTask.promise;
  const pageTexts = [];

  for (let pageNum = 1; pageNum <= doc.numPages; pageNum++) {
    const page = await doc.getPage(pageNum);
    const content = await page.getTextContent();
    const lines = [];
    let currentLine = '';
    let lastY = null;
    let lastEndX = null;

    for (const item of content.items) {
      if (!('str' in item)) continue;
      const text = item.str;
      if (!text && !item.hasEOL) continue;

      const x = item.transform?.[4];
      const y = item.transform?.[5];
      const fontSize = Math.abs(item.transform?.[0] || item.height || 10);
      const width = item.width || 0;

      if (lastY !== null && y !== undefined && Math.abs(y - lastY) > Math.max(2.5, fontSize * 0.35)) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = text;
        lastEndX = x !== undefined ? x + width : null;
      } else {
        if (currentLine && text) {
          const gap = x !== undefined && lastEndX !== null ? x - lastEndX : null;
          const needsSpace =
            !currentLine.endsWith(' ') &&
            !text.startsWith(' ') &&
            (gap === null ? true : gap > Math.max(1.2, fontSize * 0.16));
          currentLine += (needsSpace ? ' ' : '') + text;
        } else {
          currentLine += text;
        }
        if (x !== undefined) {
          lastEndX = x + width;
        }
      }

      if (item.hasEOL) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = '';
        lastY = null;
        lastEndX = null;
      } else if (y !== undefined) {
        lastY = y;
      }
    }

    if (currentLine.trim()) lines.push(currentLine.trim());
    pageTexts.push(lines.join('\n'));
  }

  return {
    text: pageTexts.join('\n\n'),
    numPages: doc.numPages,
  };
}

/**
 * Extracts and normalizes raw text from a PDF buffer.
 * Uses coordinate-aware pdfjs-dist first to avoid word-concatenation bugs,
 * with pdf-parse as fallback.
 * @param {Buffer} buffer - Uploaded PDF file buffer.
 * @returns {Promise<{ text: string, numPages: number }>}
 */
export async function extractTextFromPdf(buffer) {
  if (!buffer || buffer.length === 0) {
    throw new Error('The uploaded PDF file is empty.');
  }

  // Verify PDF magic header (%PDF-)
  const header = buffer.subarray(0, 5).toString('ascii');
  if (header !== '%PDF-') {
    throw new Error('Invalid PDF file. Please upload a valid, uncorrupted PDF document.');
  }

  let rawText = '';
  let numPages = 1;

  try {
    const parsed = await extractWithPdfJs(buffer);
    rawText = parsed.text;
    numPages = parsed.numPages;
  } catch (_pdfJsErr) {
    try {
      const fallbackParsed = await pdfParse(buffer);
      rawText = fallbackParsed?.text || '';
      numPages = fallbackParsed?.numpages || 1;
    } catch (err) {
      throw new Error(
        `Unable to read PDF contents: ${err.message || 'File may be corrupted or password-protected.'}`
      );
    }
  }

  const normalizedText = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (!normalizedText || normalizedText.length < 30) {
    throw new Error(
      'No readable text could be extracted from this PDF. If it is a scanned image-only PDF, please upload a text-based PDF.'
    );
  }

  return {
    text: normalizedText,
    numPages,
  };
}
