import { createRequire } from 'node:module';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';

const require = createRequire(import.meta.url);
// Import internal parser directly to avoid pdf-parse's index.js test-file side effect
const pdfParse = require('pdf-parse/lib/pdf-parse.js');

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
    let lines = [];
    let currentLine = '';
    let lastY = null;

    for (const item of content.items) {
      if (!('str' in item)) continue;
      const y = item.transform?.[5];
      if (lastY !== null && y !== undefined && Math.abs(y - lastY) > 3) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = item.str;
      } else {
        currentLine += (currentLine && item.str && !currentLine.endsWith(' ') && !item.str.startsWith(' ') ? ' ' : '') + item.str;
      }
      if (item.hasEOL) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = '';
        lastY = null;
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
 * Uses pdf-parse first and falls back to pdfjs-dist for modern PDF XRef formats.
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
    const parsed = await pdfParse(buffer);
    rawText = parsed?.text || '';
    numPages = parsed?.numpages || 1;
  } catch (_pdfParseErr) {
    try {
      const fallbackParsed = await extractWithPdfJs(buffer);
      rawText = fallbackParsed.text;
      numPages = fallbackParsed.numPages;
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
