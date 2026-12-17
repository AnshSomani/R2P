const ALLOWED_THEMES = new Set(['dark', 'light']);
const ALLOWED_LAYOUTS = new Set([
  'ansh-signature',
  'modern-dark',
  'minimal-clean',
  'developer-split',
  'bento-grid',
  'navy-teal',
  'monochrome-minimal',
  'terminal-cli',
  'editorial-magazine',
  'cyberpunk-neon',
  'nordic-slate',
  'warm-paper',
  'glass-aurora',
  'brutalist-bold',
  'corporate-executive',
]);
const ALLOWED_FONTS = new Set([
  'inter-mono',
  'sora-inter',
  'spacegrotesk-inter',
  'serif-inter',
  'mono-terminal',
]);
const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

/**
 * Validates and sanitizes an AI-generated or preset designConfig against strict allowlists.
 * Guarantees safe fallback tokens so invalid/missing values never break layout or styling.
 */
export function validateDesignConfig(rawConfig, fallbackTemplate = null, fallbackHeadline = '') {
  const cfg = rawConfig && typeof rawConfig === 'object' ? rawConfig : {};
  const cues = fallbackTemplate?.styleCues || {};

  const themeMode = ALLOWED_THEMES.has(cfg.themeMode)
    ? cfg.themeMode
    : ALLOWED_THEMES.has(cues.themeMode)
    ? cues.themeMode
    : 'dark';

  const defaultAccent = themeMode === 'light' ? '#0f766e' : '#6366f1';
  const rawAccent = typeof cfg.accentColor === 'string' ? cfg.accentColor.trim() : '';
  const accentColor = HEX_COLOR_REGEX.test(rawAccent)
    ? rawAccent
    : HEX_COLOR_REGEX.test(cues.accentColor)
    ? cues.accentColor
    : defaultAccent;

  const layoutStyle = ALLOWED_LAYOUTS.has(cfg.layoutStyle)
    ? cfg.layoutStyle
    : ALLOWED_LAYOUTS.has(cues.layoutStyle)
    ? cues.layoutStyle
    : 'modern-dark';

  const fontPairing = ALLOWED_FONTS.has(cfg.fontPairing)
    ? cfg.fontPairing
    : ALLOWED_FONTS.has(cues.fontPairing)
    ? cues.fontPairing
    : 'inter-mono';

  const rawTagline = typeof cfg.heroTagline === 'string' ? cfg.heroTagline.replace(/[\r\n]+/g, ' ').trim() : '';
  const heroTagline = (rawTagline || fallbackHeadline || 'Developer Portfolio').slice(0, 120);

  const rawSource =
    typeof cfg.inspirationSource === 'string' ? cfg.inspirationSource.replace(/[\r\n]+/g, ' ').trim() : '';
  const inspirationSource = (rawSource || fallbackTemplate?.name || 'Modern Dark').slice(0, 80);

  return {
    themeMode,
    accentColor,
    layoutStyle,
    fontPairing,
    heroTagline,
    inspirationSource,
  };
}
