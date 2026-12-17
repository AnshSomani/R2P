const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

export const BUILTIN_TEMPLATES = [
  {
    id: 'modern-dark',
    name: 'Modern Dark',
    description: 'Sleek dark slate canvas with indigo glow, glassmorphic cards, and high-contrast typography.',
    source: 'builtin',
    stars: null,
    url: '',
    styleCues: {
      themeMode: 'dark',
      accentColor: '#6366f1',
      layoutStyle: 'modern-dark',
      fontPairing: 'inter-mono',
      mood: 'sleek, high-contrast, modern developer',
    },
  },
  {
    id: 'minimal-clean',
    name: 'Minimal Clean',
    description: 'Crisp editorial light theme with generous whitespace, hairline borders, and focused readability.',
    source: 'builtin',
    stars: null,
    url: '',
    styleCues: {
      themeMode: 'light',
      accentColor: '#0f766e',
      layoutStyle: 'minimal-clean',
      fontPairing: 'sora-inter',
      mood: 'minimalist, editorial, airy',
    },
  },
  {
    id: 'developer-split',
    name: 'Developer Split',
    description: 'Two-column hero split with terminal-inspired monospace accents and structured project cards.',
    source: 'builtin',
    stars: null,
    url: '',
    styleCues: {
      themeMode: 'dark',
      accentColor: '#0ea5e9',
      layoutStyle: 'developer-split',
      fontPairing: 'spacegrotesk-inter',
      mood: 'technical, structured, split-hero',
    },
  },
  {
    id: 'bento-grid',
    name: 'Bento Grid',
    description: 'Asymmetric modular bento cards with vibrant emerald accents and compact scannable sections.',
    source: 'builtin',
    stars: null,
    url: '',
    styleCues: {
      themeMode: 'dark',
      accentColor: '#10b981',
      layoutStyle: 'bento-grid',
      fontPairing: 'spacegrotesk-inter',
      mood: 'modular, bento-style, energetic',
    },
  },
];

let cache = {
  templates: null,
  fetchedAt: 0,
  source: 'builtin',
};

const LAYOUT_STYLES = ['modern-dark', 'minimal-clean', 'developer-split', 'bento-grid'];
const FONT_PAIRINGS = ['inter-mono', 'sora-inter', 'spacegrotesk-inter'];
const ACCENT_PALETTE = ['#6366f1', '#0ea5e9', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899'];

function inferStyleCuesFromRepo(repo, index) {
  const text = `${repo.name || ''} ${repo.description || ''}`.toLowerCase();
  const isLight = /\b(light|minimal|clean|paper|white)\b/.test(text);
  const layoutStyle = text.includes('bento')
    ? 'bento-grid'
    : text.includes('split') || text.includes('terminal')
    ? 'developer-split'
    : isLight
    ? 'minimal-clean'
    : LAYOUT_STYLES[index % LAYOUT_STYLES.length];

  return {
    themeMode: isLight ? 'light' : 'dark',
    accentColor: ACCENT_PALETTE[index % ACCENT_PALETTE.length],
    layoutStyle,
    fontPairing: FONT_PAIRINGS[index % FONT_PAIRINGS.length],
    mood: repo.description ? repo.description.slice(0, 90) : 'open-source developer portfolio',
  };
}

/**
 * Fetches curated free HTML portfolio templates from GitHub REST API with 1-hour cache
 * and instant built-in preset fallback.
 */
export async function getTemplates() {
  const now = Date.now();
  if (cache.templates && now - cache.fetchedAt < CACHE_TTL_MS) {
    return { templates: cache.templates, cached: true, source: cache.source };
  }

  let githubTemplates = [];
  let source = 'builtin';

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);

    const url =
      'https://api.github.com/search/repositories?q=topic:portfolio-template+language:html&sort=stars&per_page=6';
    const response = await fetch(url, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'Resume2Portfolio-App',
      },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (response.ok) {
      const json = await response.json();
      const items = Array.isArray(json?.items) ? json.items : [];
      githubTemplates = items.slice(0, 6).map((repo, idx) => ({
        id: `gh-${repo.id}`,
        name: repo.name
          .replace(/[-_]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase())
          .slice(0, 42),
        description: (repo.description || 'Open-source HTML portfolio template on GitHub.').slice(0, 140),
        source: 'github',
        stars: repo.stargazers_count || 0,
        url: repo.html_url || '',
        styleCues: inferStyleCuesFromRepo(repo, idx),
      }));
      if (githubTemplates.length > 0) {
        source = 'github+builtin';
      }
    }
  } catch (err) {
    console.warn('[Template Gallery] GitHub API unreachable or timed out, using built-in presets:', err.message);
  }

  const combined = [...BUILTIN_TEMPLATES, ...githubTemplates];
  cache = {
    templates: combined,
    fetchedAt: now,
    source,
  };

  return { templates: combined, cached: false, source };
}

export async function getTemplateById(id) {
  const { templates } = await getTemplates();
  return templates.find((t) => t.id === id) || null;
}

export async function getRandomInspirationTemplate(excludeId = null) {
  const { templates } = await getTemplates();
  const pool = excludeId ? templates.filter((t) => t.id !== excludeId) : templates;
  const list = pool.length > 0 ? pool : templates;
  return list[Math.floor(Math.random() * list.length)];
}
