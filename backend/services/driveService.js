/**
 * Extracts a Google Drive file ID from common shareable link formats:
 * - https://drive.google.com/file/d/<FILE_ID>/view
 * - https://drive.google.com/open?id=<FILE_ID>
 * - https://drive.google.com/uc?id=<FILE_ID>&export=download
 */
export function extractGoogleDriveFileId(rawUrl) {
  if (typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  const pathMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]{10,})/i);
  if (pathMatch) return pathMatch[1];

  const queryMatch = trimmed.match(/drive\.google\.com\/(?:open|uc)\?[^#]*\bid=([a-zA-Z0-9_-]{10,})/i);
  if (queryMatch) return queryMatch[1];

  return '';
}

/**
 * Downloads a publicly shared PDF from Google Drive and validates its size and %PDF- header.
 */
export async function downloadGoogleDrivePdf(driveUrl, maxBytes = 10 * 1024 * 1024) {
  const fileId = extractGoogleDriveFileId(driveUrl);
  if (!fileId) {
    throw new Error(
      'Invalid Google Drive link. Paste a shareable link like https://drive.google.com/file/d/<FILE_ID>/view.'
    );
  }

  const downloadUrl = `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  let response;
  try {
    response = await fetch(downloadUrl, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Resume2Portfolio-App',
      },
    });
  } catch (err) {
    clearTimeout(timeout);
    if (err.name === 'AbortError') {
      throw new Error('Timed out while downloading from Google Drive. Please try again.');
    }
    throw new Error(`Unable to reach Google Drive: ${err.message}`);
  }
  clearTimeout(timeout);

  if (!response.ok) {
    throw new Error(
      'Unable to access this Google Drive file. Make sure sharing is set to "Anyone with the link".'
    );
  }

  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.length === 0) {
    throw new Error('The downloaded Google Drive file is empty.');
  }

  if (buffer.length > maxBytes) {
    throw new Error('The Google Drive PDF exceeds the 10 MB size limit.');
  }

  const header = buffer.subarray(0, 5).toString('ascii');
  if (header !== '%PDF-') {
    if (contentType.includes('text/html')) {
      throw new Error(
        'Google Drive returned a permission or HTML page instead of a PDF. Ensure the file is a PDF and sharing is set to "Anyone with the link".'
      );
    }
    throw new Error('The Google Drive link does not point to a valid PDF file.');
  }

  return buffer;
}
