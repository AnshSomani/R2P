export const BUILT_IN_TRACKS = [
  {
    id: 'midnight-lofi',
    name: 'Midnight Lo-Fi',
    mood: 'Warm Lo-Fi Chords',
    type: 'synth',
    intervalMs: 1800,
    waveform: 'triangle',
    filterFreq: 680,
    notes: [220, 261.63, 329.63, 392.0, 246.94, 293.66, 349.23, 440.0],
  },
  {
    id: 'soft-rain-keys',
    name: 'Soft Rain Keys',
    mood: 'Gentle Electric Keys',
    type: 'synth',
    intervalMs: 1500,
    waveform: 'sine',
    filterFreq: 950,
    notes: [261.63, 329.63, 392.0, 493.88, 293.66, 349.23, 440.0, 523.25],
  },
  {
    id: 'warm-rhodes',
    name: 'Warm Rhodes',
    mood: 'Soulful Jazz Pad',
    type: 'synth',
    intervalMs: 2100,
    waveform: 'triangle',
    filterFreq: 560,
    notes: [196.0, 246.94, 293.66, 369.99, 220.0, 261.63, 329.63, 392.0],
  },
  {
    id: 'ambient-horizon',
    name: 'Ambient Horizon',
    mood: 'Spacious Drift',
    type: 'synth',
    intervalMs: 2400,
    waveform: 'sine',
    filterFreq: 720,
    notes: [174.61, 220.0, 261.63, 329.63, 196.0, 246.94, 293.66, 392.0],
  },
  {
    id: 'deep-focus-drone',
    name: 'Deep Focus Drone',
    mood: 'Minimal Sub Pad',
    type: 'synth',
    intervalMs: 2800,
    waveform: 'sine',
    filterFreq: 420,
    notes: [130.81, 196.0, 261.63, 146.83, 220.0, 293.66],
  },
  {
    id: 'sunset-pad',
    name: 'Sunset Pad',
    mood: 'Golden Hour Synth',
    type: 'synth',
    intervalMs: 1900,
    waveform: 'triangle',
    filterFreq: 820,
    notes: [293.66, 369.99, 440.0, 554.37, 261.63, 329.63, 392.0, 493.88],
  },
  {
    id: 'oceanic-pulse',
    name: 'Oceanic Pulse',
    mood: 'Calm Wave Arpeggio',
    type: 'synth',
    intervalMs: 1400,
    waveform: 'sine',
    filterFreq: 640,
    notes: [220.0, 277.18, 329.63, 440.0, 246.94, 329.63, 392.0, 493.88],
  },
  {
    id: 'minimal-piano',
    name: 'Minimal Piano',
    mood: 'Clean Felt Notes',
    type: 'synth',
    intervalMs: 1650,
    waveform: 'sine',
    filterFreq: 1100,
    notes: [329.63, 392.0, 493.88, 587.33, 293.66, 349.23, 440.0, 523.25],
  },
  {
    id: 'cyber-chill',
    name: 'Cyber Chill',
    mood: 'Late Night Synthwave',
    type: 'synth',
    intervalMs: 1350,
    waveform: 'sawtooth',
    filterFreq: 480,
    notes: [164.81, 196.0, 246.94, 329.63, 146.83, 174.61, 220.0, 293.66],
  },
  {
    id: 'morning-breeze',
    name: 'Morning Breeze',
    mood: 'Bright Acoustic Air',
    type: 'synth',
    intervalMs: 1700,
    waveform: 'triangle',
    filterFreq: 980,
    notes: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
  },
];

/**
 * Converts a shareable Google Drive audio link into a direct stream/download URL.
 */
export function convertDriveAudioUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  const pathMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]{10,})/i);
  if (pathMatch) {
    return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(pathMatch[1])}`;
  }
  const queryMatch = trimmed.match(/drive\.google\.com\/(?:open|uc)\?[^#]*\bid=([a-zA-Z0-9_-]{10,})/i);
  if (queryMatch) {
    return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(queryMatch[1])}`;
  }
  return trimmed;
}
