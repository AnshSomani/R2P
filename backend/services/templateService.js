const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

export const BUILTIN_TEMPLATES = [
  {
    id: 'ansh-signature',
    name: 'Ansh Signature',
    description: 'Obsidian canvas with crisp grid lines, cyan-indigo glow, and Space Grotesk typography.',
    credit: 'Inspired by AnshSomani/portfolio_website',
    source: 'builtin',
    stars: null,
    url: 'https://github.com/AnshSomani/portfolio_website',
    styleCues: {
      themeMode: 'dark',
      accentColor: '#38bdf8',
      layoutStyle: 'ansh-signature',
      fontPairing: 'spacegrotesk-inter',
      mood: 'signature dark engineer, crisp grid, music-ready',
    },
  },
  {
    id: 'modern-dark',
    name: 'Modern Dark',
    description: 'Sleek dark slate canvas with indigo glow, glassmorphic cards, and high-contrast typography.',
    credit: 'Original R2P Preset',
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
    credit: 'Original R2P Preset',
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
    credit: 'Original R2P Preset',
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
    credit: 'Original R2P Preset',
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
  {
    id: 'navy-teal',
    name: 'Navy & Teal',
    description: 'Deep midnight navy background with mint-teal accents and clean left-accented section headers.',
    credit: 'Inspired by bchiang7/v4 (MIT)',
    source: 'builtin',
    stars: null,
    url: 'https://github.com/bchiang7/v4',
    styleCues: {
      themeMode: 'dark',
      accentColor: '#2dd4bf',
      layoutStyle: 'navy-teal',
      fontPairing: 'inter-mono',
      mood: 'deep navy, mint teal, classic developer',
    },
  },
  {
    id: 'monochrome-minimal',
    name: 'Monochrome Minimal',
    description: 'Ultra-clean black-and-white editorial layout with sharp typography and zero visual clutter.',
    credit: 'Inspired by leerob/site (MIT)',
    source: 'builtin',
    stars: null,
    url: 'https://github.com/leerob/site',
    styleCues: {
      themeMode: 'light',
      accentColor: '#171717',
      layoutStyle: 'monochrome-minimal',
      fontPairing: 'inter-mono',
      mood: 'monochrome, minimal, fast editorial',
    },
  },
  {
    id: 'terminal-cli',
    name: 'Terminal / CLI',
    description: 'Phosphor green-on-black hacker aesthetic with monospace typography and command-line prompts.',
    credit: 'Inspired by terminal-portfolio (MIT)',
    source: 'builtin',
    stars: null,
    url: 'https://github.com/topics/terminal-portfolio',
    styleCues: {
      themeMode: 'dark',
      accentColor: '#22c55e',
      layoutStyle: 'terminal-cli',
      fontPairing: 'mono-terminal',
      mood: 'cli, monospace, green-on-black',
    },
  },
  {
    id: 'editorial-magazine',
    name: 'Editorial Magazine',
    description: 'Warm ivory canvas with classic serif display headings, crisp rules, and crimson accents.',
    credit: 'Inspired by editorial-cv (Open Source)',
    source: 'builtin',
    stars: null,
    url: '',
    styleCues: {
      themeMode: 'light',
      accentColor: '#be123c',
      layoutStyle: 'editorial-magazine',
      fontPairing: 'serif-inter',
      mood: 'editorial, serif headings, magazine grid',
    },
  },
  {
    id: 'cyberpunk-neon',
    name: 'Cyberpunk Neon',
    description: 'Deep violet-black backdrop with vivid magenta-cyan neon glow and sharp futuristic borders.',
    credit: 'Inspired by neon-cyberpunk (Open Source)',
    source: 'builtin',
    stars: null,
    url: '',
    styleCues: {
      themeMode: 'dark',
      accentColor: '#d946ef',
      layoutStyle: 'cyberpunk-neon',
      fontPairing: 'spacegrotesk-inter',
      mood: 'neon, cyberpunk, high-energy dark',
    },
  },
  {
    id: 'nordic-slate',
    name: 'Nordic Slate',
    description: 'Cool Scandinavian slate-blue minimalism with calm breathing room and soft rounded cards.',
    credit: 'Inspired by nordic-minimal (MIT)',
    source: 'builtin',
    stars: null,
    url: '',
    styleCues: {
      themeMode: 'light',
      accentColor: '#2563eb',
      layoutStyle: 'nordic-slate',
      fontPairing: 'sora-inter',
      mood: 'scandinavian, calm, cool slate blue',
    },
  },
  {
    id: 'warm-paper',
    name: 'Warm Paper',
    description: 'Soft cream parchment background with warm terracotta accents and approachable serif touches.',
    credit: 'Inspired by warm-paper themes (Open Source)',
    source: 'builtin',
    stars: null,
    url: '',
    styleCues: {
      themeMode: 'light',
      accentColor: '#c2410c',
      layoutStyle: 'warm-paper',
      fontPairing: 'serif-inter',
      mood: 'warm cream, terracotta, tactile paper',
    },
  },
  {
    id: 'glass-aurora',
    name: 'Glass Aurora',
    description: 'Soft multi-hue aurora gradient orbs behind frosted translucent cards and violet accents.',
    credit: 'Inspired by aurora-glass UI (MIT)',
    source: 'builtin',
    stars: null,
    url: '',
    styleCues: {
      themeMode: 'dark',
      accentColor: '#a855f7',
      layoutStyle: 'glass-aurora',
      fontPairing: 'sora-inter',
      mood: 'aurora, frosted glass, violet glow',
    },
  },
  {
    id: 'brutalist-bold',
    name: 'Brutalist Bold',
    description: 'Thick ink borders, sharp corners, and punchy offset shadows on a high-contrast canvas.',
    credit: 'Inspired by neobrutalism-portfolio (MIT)',
    source: 'builtin',
    stars: null,
    url: '',
    styleCues: {
      themeMode: 'light',
      accentColor: '#2563eb',
      layoutStyle: 'brutalist-bold',
      fontPairing: 'spacegrotesk-inter',
      mood: 'brutalist, bold borders, offset shadows',
    },
  },
  {
    id: 'corporate-executive',
    name: 'Corporate Executive',
    description: 'Crisp white executive layout with royal navy accents and structured top-bordered cards.',
    credit: 'Inspired by executive-resume (MIT)',
    source: 'builtin',
    stars: null,
    url: '',
    styleCues: {
      themeMode: 'light',
      accentColor: '#1e3a8a',
      layoutStyle: 'corporate-executive',
      fontPairing: 'inter-mono',
      mood: 'executive, structured, royal navy',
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
 * Returns the 15 curated built-in templates plus optional GitHub open-source inspirations
 * cached in memory for 1 hour.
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
        credit: `GitHub (${repo.full_name || 'Open Source'})`,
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
    console.warn('[Template Gallery] GitHub API unreachable or timed out, using 15 built-in presets:', err.message);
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
