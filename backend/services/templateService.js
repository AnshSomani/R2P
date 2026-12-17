import { ALL_LAYOUTS, pickRandomLayout } from './designConfigValidator.js';

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

export const BUILTIN_TEMPLATES = [
  // 1-2: Bound to ansh-signature (AnshSomani/portfolio_website spiral-track layout)
  {
    id: 'ansh-signature',
    name: "Ansh's Signature",
    description: 'Signature hero + alternating center-spine spiral track with cyan-indigo glow.',
    credit: 'Inspired by AnshSomani/portfolio_website',
    layoutEngine: 'ansh-signature',
    source: 'builtin',
    stars: null,
    url: 'https://github.com/AnshSomani/portfolio_website',
    styleCues: {
      themeMode: 'dark',
      accentColor: '#38bdf8',
      layoutStyle: 'ansh-signature',
      layoutEngine: 'ansh-signature',
      fontPairing: 'spacegrotesk-inter',
      mood: 'signature dark engineer, spiral timeline, music-ready',
    },
  },
  {
    id: 'ansh-signature-midnight',
    name: 'Ansh Signature — Midnight',
    description: 'Warm amber-gold variant of the signature spiral-track layout on deep obsidian.',
    credit: 'Inspired by AnshSomani/portfolio_website',
    layoutEngine: 'ansh-signature',
    source: 'builtin',
    stars: null,
    url: 'https://github.com/AnshSomani/portfolio_website',
    styleCues: {
      themeMode: 'dark',
      accentColor: '#f59e0b',
      layoutStyle: 'ansh-signature-midnight',
      layoutEngine: 'ansh-signature',
      fontPairing: 'sora-inter',
      mood: 'obsidian gold, spiral timeline, refined contrast',
    },
  },

  // 3-4: Bound to classic-top
  {
    id: 'modern-dark',
    name: 'Modern Dark',
    description: 'Centered hero with indigo glow, glassmorphic cards, and single-column flow.',
    credit: 'Original R2P Preset',
    layoutEngine: 'classic-top',
    source: 'builtin',
    stars: null,
    url: '',
    styleCues: {
      themeMode: 'dark',
      accentColor: '#6366f1',
      layoutStyle: 'modern-dark',
      layoutEngine: 'classic-top',
      fontPairing: 'inter-mono',
      mood: 'sleek, high-contrast, modern developer',
    },
  },
  {
    id: 'glass-aurora',
    name: 'Glass Aurora',
    description: 'Multi-orb aurora gradient backdrop with frosted translucent cards.',
    credit: 'Inspired by aurora-glass UI (MIT)',
    layoutEngine: 'classic-top',
    source: 'builtin',
    stars: null,
    url: '',
    styleCues: {
      themeMode: 'dark',
      accentColor: '#a855f7',
      layoutStyle: 'glass-aurora',
      layoutEngine: 'classic-top',
      fontPairing: 'sora-inter',
      mood: 'aurora, frosted glass, violet glow',
    },
  },

  // 5-6: Bound to sidebar-fixed
  {
    id: 'navy-teal',
    name: 'Navy & Teal',
    description: 'Sticky left bio/nav sidebar with midnight navy canvas and mint-teal highlights.',
    credit: 'Inspired by bchiang7/v4 (MIT)',
    layoutEngine: 'sidebar-fixed',
    source: 'builtin',
    stars: null,
    url: 'https://github.com/bchiang7/v4',
    styleCues: {
      themeMode: 'dark',
      accentColor: '#2dd4bf',
      layoutStyle: 'navy-teal',
      layoutEngine: 'sidebar-fixed',
      fontPairing: 'inter-mono',
      mood: 'deep navy, mint teal, sticky sidebar',
    },
  },
  {
    id: 'nordic-slate',
    name: 'Nordic Slate',
    description: 'Cool Scandinavian slate-blue sidebar layout with soft rounded content cards.',
    credit: 'Inspired by nordic-minimal (MIT)',
    layoutEngine: 'sidebar-fixed',
    source: 'builtin',
    stars: null,
    url: '',
    styleCues: {
      themeMode: 'light',
      accentColor: '#2563eb',
      layoutStyle: 'nordic-slate',
      layoutEngine: 'sidebar-fixed',
      fontPairing: 'sora-inter',
      mood: 'scandinavian, calm, cool slate blue',
    },
  },

  // 7-8: Bound to split-hero
  {
    id: 'developer-split',
    name: 'Developer Split',
    description: 'Two-column hero split with snapshot metrics and compact project list rows.',
    credit: 'Original R2P Preset',
    layoutEngine: 'split-hero',
    source: 'builtin',
    stars: null,
    url: '',
    styleCues: {
      themeMode: 'dark',
      accentColor: '#0ea5e9',
      layoutStyle: 'developer-split',
      layoutEngine: 'split-hero',
      fontPairing: 'spacegrotesk-inter',
      mood: 'technical, structured, split-hero',
    },
  },
  {
    id: 'minimal-clean',
    name: 'Minimal Clean',
    description: 'Crisp light split-hero theme with hairline dividers and compact project rows.',
    credit: 'Original R2P Preset',
    layoutEngine: 'split-hero',
    source: 'builtin',
    stars: null,
    url: '',
    styleCues: {
      themeMode: 'light',
      accentColor: '#0f766e',
      layoutStyle: 'minimal-clean',
      layoutEngine: 'split-hero',
      fontPairing: 'sora-inter',
      mood: 'minimalist, editorial, airy',
    },
  },

  // 9-10: Bound to bento-grid
  {
    id: 'bento-grid',
    name: 'Bento Grid',
    description: 'Asymmetric 12-column CSS Bento dashboard with emerald accents.',
    credit: 'Original R2P Preset',
    layoutEngine: 'bento-grid',
    source: 'builtin',
    stars: null,
    url: '',
    styleCues: {
      themeMode: 'dark',
      accentColor: '#10b981',
      layoutStyle: 'bento-grid',
      layoutEngine: 'bento-grid',
      fontPairing: 'spacegrotesk-inter',
      mood: 'modular, bento-style, energetic',
    },
  },
  {
    id: 'cyberpunk-neon',
    name: 'Cyberpunk Neon',
    description: 'Neon magenta-violet Bento dashboard with high-contrast futuristic borders.',
    credit: 'Inspired by neon-cyberpunk (Open Source)',
    layoutEngine: 'bento-grid',
    source: 'builtin',
    stars: null,
    url: '',
    styleCues: {
      themeMode: 'dark',
      accentColor: '#d946ef',
      layoutStyle: 'cyberpunk-neon',
      layoutEngine: 'bento-grid',
      fontPairing: 'spacegrotesk-inter',
      mood: 'neon, cyberpunk, bento dashboard',
    },
  },

  // 11: Bound to terminal-cli
  {
    id: 'terminal-cli',
    name: 'Terminal / CLI',
    description: 'Phosphor green-on-black console windows ($ whoami, cat experience.log).',
    credit: 'Inspired by terminal-portfolio (MIT)',
    layoutEngine: 'terminal-cli',
    source: 'builtin',
    stars: null,
    url: 'https://github.com/topics/terminal-portfolio',
    styleCues: {
      themeMode: 'dark',
      accentColor: '#22c55e',
      layoutStyle: 'terminal-cli',
      layoutEngine: 'terminal-cli',
      fontPairing: 'mono-terminal',
      mood: 'cli, monospace, green-on-black',
    },
  },

  // 12-13: Bound to editorial
  {
    id: 'editorial-magazine',
    name: 'Editorial Magazine',
    description: 'Warm ivory masthead, serif display headings, and numbered sections (01, 02...).',
    credit: 'Inspired by editorial-cv (Open Source)',
    layoutEngine: 'editorial',
    source: 'builtin',
    stars: null,
    url: '',
    styleCues: {
      themeMode: 'light',
      accentColor: '#be123c',
      layoutStyle: 'editorial-magazine',
      layoutEngine: 'editorial',
      fontPairing: 'serif-inter',
      mood: 'editorial, serif headings, magazine grid',
    },
  },
  {
    id: 'warm-paper',
    name: 'Warm Paper',
    description: 'Cream parchment editorial layout with terracotta accents and ruled sections.',
    credit: 'Inspired by warm-paper themes (Open Source)',
    layoutEngine: 'editorial',
    source: 'builtin',
    stars: null,
    url: '',
    styleCues: {
      themeMode: 'light',
      accentColor: '#c2410c',
      layoutStyle: 'warm-paper',
      layoutEngine: 'editorial',
      fontPairing: 'serif-inter',
      mood: 'warm cream, terracotta, tactile paper',
    },
  },

  // 14-15: Bound to brutalist
  {
    id: 'brutalist-bold',
    name: 'Brutalist Bold',
    description: 'Thick ink borders, sharp corners, and punchy offset shadows.',
    credit: 'Inspired by neobrutalism-portfolio (MIT)',
    layoutEngine: 'brutalist',
    source: 'builtin',
    stars: null,
    url: '',
    styleCues: {
      themeMode: 'light',
      accentColor: '#2563eb',
      layoutStyle: 'brutalist-bold',
      layoutEngine: 'brutalist',
      fontPairing: 'spacegrotesk-inter',
      mood: 'brutalist, bold borders, offset shadows',
    },
  },
  {
    id: 'corporate-executive',
    name: 'Corporate Executive',
    description: 'Crisp white structured neo-grid with royal navy borders and sharp hierarchy.',
    credit: 'Inspired by executive-resume (MIT)',
    layoutEngine: 'brutalist',
    source: 'builtin',
    stars: null,
    url: '',
    styleCues: {
      themeMode: 'light',
      accentColor: '#1e3a8a',
      layoutStyle: 'corporate-executive',
      layoutEngine: 'brutalist',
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

const FONT_PAIRINGS = ['inter-mono', 'sora-inter', 'spacegrotesk-inter'];
const ACCENT_PALETTE = ['#6366f1', '#0ea5e9', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899'];

function inferStyleCuesFromRepo(repo, index) {
  const text = `${repo.name || ''} ${repo.description || ''}`.toLowerCase();
  const isLight = /\b(light|minimal|clean|paper|white)\b/.test(text);
  const layoutEngine = text.includes('bento')
    ? 'bento-grid'
    : text.includes('terminal')
    ? 'terminal-cli'
    : text.includes('sidebar')
    ? 'sidebar-fixed'
    : ALL_LAYOUTS[index % ALL_LAYOUTS.length];

  return {
    themeMode: isLight ? 'light' : 'dark',
    accentColor: ACCENT_PALETTE[index % ACCENT_PALETTE.length],
    layoutStyle: isLight ? 'minimal-clean' : 'modern-dark',
    layoutEngine,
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
      githubTemplates = items.slice(0, 6).map((repo, idx) => {
        const cues = inferStyleCuesFromRepo(repo, idx);
        return {
          id: `gh-${repo.id}`,
          name: repo.name
            .replace(/[-_]+/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase())
            .slice(0, 42),
          description: (repo.description || 'Open-source HTML portfolio template on GitHub.').slice(0, 140),
          credit: `GitHub (${repo.full_name || 'Open Source'})`,
          layoutEngine: cues.layoutEngine,
          source: 'github',
          stars: repo.stargazers_count || 0,
          url: repo.html_url || '',
          styleCues: cues,
        };
      });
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

export { ALL_LAYOUTS, pickRandomLayout };
