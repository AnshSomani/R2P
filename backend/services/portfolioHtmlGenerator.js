import { validateDesignConfig } from './designConfigValidator.js';
import { BUILT_IN_TRACKS } from './musicTracksData.js';
import { escapeHtml, LAYOUT_ENGINE_MAP, buildPortfolioBodyByEngine } from './layoutBuilders.js';

const FONT_STACKS = {
  'inter-mono': {
    body: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    heading: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  },
  'sora-inter': {
    body: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    heading: 'Sora, Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  },
  'spacegrotesk-inter': {
    body: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    heading: '"Space Grotesk", Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  },
  'serif-inter': {
    body: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    heading: 'Georgia, "Times New Roman", Cambria, serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  },
  'mono-terminal': {
    body: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    heading: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  },
};

/**
 * Generates a completely self-contained, responsive static HTML portfolio page.
 * Renders one of 7 distinct DOM layout engines based on the selected template.
 */
export function generatePortfolioHtml(data, rawDesignConfig = null, extraEmbeddedTracks = []) {
  const {
    name,
    headline,
    about,
    contact = {},
    education = [],
    experience = [],
    skills = [],
    projects = [],
    certifications_and_achievements = [],
  } = data;

  const design = validateDesignConfig(rawDesignConfig, null, headline);
  const engine = design.layoutEngine || LAYOUT_ENGINE_MAP[design.layoutStyle] || 'classic-top';
  const fonts = FONT_STACKS[design.fontPairing] || FONT_STACKS['inter-mono'];

  const hasAbout = Boolean(about);
  const hasExperience = experience.length > 0;
  const hasProjects = projects.length > 0;
  const hasSkills = skills.length > 0;
  const hasEducation = education.length > 0;
  const hasCerts = certifications_and_achievements.length > 0;
  const hasContact = Boolean(
    contact.email || contact.phone || contact.location || contact.github || contact.linkedin || contact.website
  );

  const navItems = [
    hasAbout ? { id: 'about', label: 'About' } : null,
    hasExperience ? { id: 'experience', label: 'Experience' } : null,
    hasProjects ? { id: 'projects', label: 'Projects' } : null,
    hasSkills ? { id: 'skills', label: 'Skills' } : null,
    hasEducation ? { id: 'education', label: 'Education' } : null,
    hasCerts ? { id: 'achievements', label: 'Achievements' } : null,
    hasContact ? { id: 'contact', label: 'Contact' } : null,
  ].filter(Boolean);

  const bodyHtml = buildPortfolioBodyByEngine(engine, {
    name,
    headline,
    about,
    contact,
    education,
    experience,
    skills,
    projects,
    certifications_and_achievements,
    design,
    navItems,
    hasAbout,
    hasExperience,
    hasProjects,
    hasSkills,
    hasEducation,
    hasCerts,
    hasContact,
  });

  return `<!DOCTYPE html>
<html lang="en" data-theme="${escapeHtml(design.themeMode)}" data-layout="${escapeHtml(design.layoutStyle)}" data-engine="${escapeHtml(engine)}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(name)}${headline ? ` — ${escapeHtml(headline)}` : ''}</title>
  <style>
    :root {
      --bg: #0b0f19;
      --bg-elevated: #111827;
      --bg-card: rgba(17, 24, 39, 0.8);
      --border: rgba(148, 163, 184, 0.16);
      --text: #f1f5f9;
      --text-muted: #94a3b8;
      --accent: ${escapeHtml(design.accentColor)};
      --accent-soft: color-mix(in srgb, var(--accent) 16%, transparent);
      --accent-text: color-mix(in srgb, var(--accent) 72%, #ffffff);
      --shadow: 0 12px 32px -12px rgba(0, 0, 0, 0.55);
      --font-body: ${fonts.body};
      --font-heading: ${fonts.heading};
      --font-mono: ${fonts.mono};
    }

    html[data-theme="light"] {
      --bg: #f8fafc;
      --bg-elevated: #ffffff;
      --bg-card: rgba(255, 255, 255, 0.96);
      --border: rgba(15, 23, 42, 0.11);
      --text: #0f172a;
      --text-muted: #475569;
      --accent: ${escapeHtml(design.accentColor)};
      --accent-soft: color-mix(in srgb, var(--accent) 11%, transparent);
      --accent-text: color-mix(in srgb, var(--accent) 82%, #000000);
      --shadow: 0 8px 24px -12px rgba(15, 23, 42, 0.12);
    }

    /* Preset Color & Surface Overrides */
    html[data-layout="ansh-signature"][data-theme="dark"] { --bg: #07090f; --bg-elevated: #0d121f; --bg-card: rgba(13, 18, 31, 0.9); }
    html[data-layout="ansh-signature-midnight"][data-theme="dark"] { --bg: #0b0805; --bg-elevated: #17120c; --bg-card: rgba(23, 18, 12, 0.92); --border: rgba(245, 158, 11, 0.2); }
    html[data-layout="ansh-signature"] .bg-glow,
    html[data-layout="ansh-signature-midnight"] .bg-glow {
      background-image: linear-gradient(to right, rgba(148,163,184,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.05) 1px, transparent 1px), radial-gradient(circle at 20% 15%, color-mix(in srgb, var(--accent) 18%, transparent), transparent 45%);
      background-size: 42px 42px, 42px 42px, 100% 100%;
    }
    html[data-layout="navy-teal"][data-theme="dark"] { --bg: #0a192f; --bg-elevated: #112240; --bg-card: rgba(17, 34, 64, 0.9); --border: rgba(100, 255, 218, 0.16); }
    html[data-layout="monochrome-minimal"] .bg-glow { display: none; }
    html[data-layout="monochrome-minimal"][data-theme="light"] { --bg: #ffffff; --bg-elevated: #fafafa; --bg-card: #ffffff; --border: rgba(0,0,0,0.12); }
    html[data-layout="terminal-cli"][data-theme="dark"] { --bg: #050805; --bg-elevated: #0a120a; --bg-card: rgba(10, 18, 10, 0.92); --border: rgba(34, 197, 94, 0.25); --text: #dcfce7; --text-muted: #86efac; }
    html[data-layout="editorial-magazine"][data-theme="light"] { --bg: #faf7f2; --bg-elevated: #fffdf9; --bg-card: #fffdf9; --border: rgba(24,24,27,0.14); }
    html[data-layout="cyberpunk-neon"][data-theme="dark"] { --bg: #090514; --bg-elevated: #130a26; --bg-card: rgba(19, 10, 38, 0.88); --border: rgba(217, 70, 239, 0.28); }
    html[data-layout="nordic-slate"][data-theme="light"] { --bg: #f1f5f9; --bg-elevated: #ffffff; --bg-card: #ffffff; }
    html[data-layout="warm-paper"][data-theme="light"] { --bg: #fdf6ec; --bg-elevated: #fffaf2; --bg-card: #fffaf2; --border: rgba(120,53,15,0.14); --text: #292524; --text-muted: #57534e; }
    html[data-layout="glass-aurora"][data-theme="dark"] { --bg: #070b1a; --bg-elevated: rgba(15,23,42,0.72); --bg-card: rgba(15,23,42,0.56); }
    html[data-layout="brutalist-bold"][data-theme="light"] { --bg: #fffdf5; --bg-elevated: #ffffff; --bg-card: #ffffff; --border: #0f172a; --text: #0f172a; --text-muted: #334155; }
    html[data-layout="corporate-executive"][data-theme="light"] { --bg: #ffffff; --bg-elevated: #f8fafc; --bg-card: #ffffff; }

    * { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; }
    body {
      font-family: var(--font-body);
      background: var(--bg);
      color: var(--text);
      line-height: 1.65;
      -webkit-font-smoothing: antialiased;
      transition: background 0.25s ease, color 0.25s ease;
    }
    h1, h2, h3 { font-family: var(--font-heading); }

    .bg-glow {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: -1;
      background: radial-gradient(circle at 15% 10%, color-mix(in srgb, var(--accent) 16%, transparent), transparent 42%);
    }

    .container { max-width: 1080px; margin: 0 auto; padding: 0 24px; }

    /* Shared Navbar */
    .navbar {
      position: sticky;
      top: 0;
      z-index: 40;
      backdrop-filter: blur(14px);
      background: color-mix(in srgb, var(--bg) 86%, transparent);
      border-bottom: 1px solid var(--border);
    }
    .nav-inner { display: flex; align-items: center; justify-content: space-between; height: 64px; gap: 16px; }
    .brand { font-weight: 700; font-size: 1.05rem; letter-spacing: -0.02em; color: var(--text); text-decoration: none; }
    .nav-links { display: flex; align-items: center; gap: 18px; }
    .nav-link { font-size: 0.88rem; font-weight: 500; color: var(--text-muted); text-decoration: none; transition: color 0.15s ease; }
    .nav-link:hover { color: var(--text); }
    .nav-actions { display: flex; align-items: center; gap: 10px; position: relative; }

    .theme-btn, .music-pill-btn {
      border: 1px solid var(--border);
      background: var(--bg-elevated);
      color: var(--text);
      border-radius: 999px;
      padding: 6px 12px;
      font-size: 0.82rem;
      font-weight: 500;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
    }
    .theme-btn:hover, .music-pill-btn:hover { border-color: var(--accent); }
    .music-pill-btn.playing { border-color: var(--accent); background: var(--accent-soft); color: var(--accent-text); }
    .eq-bars { display: inline-flex; align-items: flex-end; gap: 2px; height: 11px; }
    .eq-bars span { width: 2px; background: currentColor; border-radius: 2px; height: 3px; }
    .music-pill-btn.playing .eq-bars span:nth-child(1) { animation: eqBounce 0.7s ease-in-out infinite alternate; }
    .music-pill-btn.playing .eq-bars span:nth-child(2) { animation: eqBounce 0.55s ease-in-out 0.15s infinite alternate; }
    .music-pill-btn.playing .eq-bars span:nth-child(3) { animation: eqBounce 0.8s ease-in-out 0.3s infinite alternate; }
    @keyframes eqBounce { from { height: 3px; } to { height: 11px; } }

    /* Shared Cards, Chips & Sections */
    .hero { padding: 64px 0 44px; border-bottom: 1px solid var(--border); scroll-margin-top: 80px; }
    .hero-centered { text-align: center; }
    .hero-centered .hero-about { margin-left: auto; margin-right: auto; }
    .chips-centered { justify-content: center; }
    .hero-eyebrow { display: inline-block; font-family: var(--font-mono); font-size: 0.78rem; font-weight: 600; text-transform: uppercase; color: var(--accent-text); background: var(--accent-soft); padding: 5px 12px; border-radius: 999px; margin-bottom: 16px; }
    .hero h1, .bento-hero h1, .editorial-masthead h1, .brutal-hero h1 { font-size: clamp(2.1rem, 4.6vw, 3.3rem); font-weight: 800; letter-spacing: -0.03em; line-height: 1.12; margin-bottom: 12px; }
    .hero-headline { font-size: clamp(1.05rem, 2vw, 1.35rem); font-weight: 500; color: var(--text-muted); margin-bottom: 16px; }
    .hero-about { max-width: 72ch; font-size: 1rem; color: var(--text-muted); margin-bottom: 22px; }

    .section { padding: 48px 0; border-bottom: 1px solid var(--border); scroll-margin-top: 80px; }
    .section-header { margin-bottom: 24px; }
    .section-kicker { display: block; font-family: var(--font-mono); font-size: 0.74rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: var(--accent-text); margin-bottom: 6px; }
    .section-header h2 { font-size: 1.65rem; font-weight: 700; letter-spacing: -0.02em; }

    .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 18px; }
    .skills-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px; }
    .timeline { display: flex; flex-direction: column; gap: 16px; }

    .card { background: var(--bg-card); border: 1px solid var(--border); border-radius: 16px; padding: 20px 22px; box-shadow: var(--shadow); }
    .card-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 8px; }
    .card h3 { font-size: 1.08rem; font-weight: 650; }
    .company { color: var(--accent-text); font-weight: 500; font-size: 0.92rem; margin-top: 2px; }
    .badge { flex-shrink: 0; font-size: 0.76rem; font-weight: 600; color: var(--text-muted); background: var(--bg-elevated); border: 1px solid var(--border); padding: 4px 10px; border-radius: 999px; white-space: nowrap; }
    .muted { color: var(--text-muted); font-size: 0.92rem; }
    .gpa { margin-top: 8px; }
    .highlights { margin-top: 10px; padding-left: 18px; color: var(--text-muted); font-size: 0.92rem; }
    .highlights li + li { margin-top: 5px; }
    .project-links { display: flex; gap: 8px; flex-shrink: 0; }
    .icon-link { font-size: 0.8rem; font-weight: 600; color: var(--accent-text); text-decoration: none; padding: 4px 9px; border-radius: 8px; background: var(--accent-soft); }
    .tags { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 12px; }
    .tag { font-size: 0.76rem; font-weight: 500; padding: 4px 10px; border-radius: 8px; border: 1px solid var(--border); color: var(--text-muted); background: var(--bg-elevated); }
    .tag-solid { background: var(--accent-soft); color: var(--accent-text); border-color: transparent; font-weight: 600; }
    .chips { display: flex; flex-wrap: wrap; gap: 10px; }
    .chip { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 999px; border: 1px solid var(--border); background: var(--bg-card); color: var(--text); text-decoration: none; font-size: 0.84rem; }
    .chip-accent { background: var(--accent-soft); color: var(--accent-text); border-color: transparent; font-weight: 600; }

    /* Engine 2: Sticky Left Sidebar */
    .sidebar-shell { display: grid; grid-template-columns: 320px 1fr; gap: 40px; align-items: start; padding-top: 24px; }
    .sidebar-pane { position: sticky; top: 24px; min-height: calc(100vh - 48px); display: flex; flex-direction: column; justify-content: space-between; gap: 24px; padding: 24px; border: 1px solid var(--border); border-radius: 18px; background: var(--bg-card); }
    .sidebar-brand { font-size: 1.75rem; font-weight: 800; display: block; margin-bottom: 6px; }
    .sidebar-headline { color: var(--accent-text); font-weight: 600; font-size: 0.98rem; margin-bottom: 12px; }
    .sidebar-bio { color: var(--text-muted); font-size: 0.9rem; margin-bottom: 20px; scroll-margin-top: 40px; }
    .side-nav { display: flex; flex-direction: column; gap: 8px; }
    .side-nav-link { display: flex; align-items: center; gap: 10px; color: var(--text-muted); text-decoration: none; font-size: 0.84rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; padding: 4px 0; }
    .side-line { width: 20px; height: 1px; background: var(--border); transition: width 0.2s ease, background 0.2s ease; }
    .side-nav-link:hover { color: var(--text); }
    .side-nav-link:hover .side-line { width: 34px; background: var(--accent); }
    .sidebar-bottom { display: flex; flex-direction: column; gap: 12px; }
    .sidebar-bottom .r2p-music-popover { left: 0; right: auto; top: auto; bottom: calc(100% + 10px); }
    .sidebar-main .section:first-child { padding-top: 12px; }

    /* Engine 3: Split Hero + Compact Project List */
    .hero-split { display: grid; grid-template-columns: 1.35fr 0.85fr; gap: 28px; align-items: center; }
    .split-panel { background: var(--bg-card); border: 1px solid var(--border); border-radius: 16px; padding: 20px; }
    .split-panel-title { font-family: var(--font-mono); font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--accent-text); margin-bottom: 10px; }
    .split-stats { display: flex; gap: 20px; margin-bottom: 14px; }
    .split-stats div { display: flex; flex-direction: column; }
    .split-stats strong { font-size: 1.35rem; color: var(--text); }
    .split-stats span { font-size: 0.74rem; color: var(--text-muted); }
    .project-list { display: flex; flex-direction: column; gap: 12px; }
    .project-row { border-radius: 10px; box-shadow: none; }

    /* Engine 4: Bento Grid Dashboard */
    .bento-container { padding-top: 28px; }
    .bento-hero { margin-bottom: 18px; }
    .bento-dashboard { display: grid; grid-template-columns: repeat(12, 1fr); gap: 18px; }
    .bento-span-7 { grid-column: span 7; }
    .bento-span-5 { grid-column: span 5; }
    .bento-stack { display: flex; flex-direction: column; gap: 18px; }
    .bento-inner-list { display: flex; flex-direction: column; gap: 12px; }
    .bento-subcard { border: 1px solid var(--border); border-radius: 12px; padding: 14px; background: var(--bg-elevated); }
    .bento-tile { scroll-margin-top: 80px; }

    /* Engine 5: Terminal / CLI */
    .terminal-main { padding-top: 28px; display: flex; flex-direction: column; gap: 18px; }
    .term-window { border: 1px solid var(--border); border-radius: 6px; background: var(--bg-card); overflow: hidden; scroll-margin-top: 80px; }
    .term-bar { display: flex; justify-content: space-between; padding: 7px 14px; border-bottom: 1px solid var(--border); background: var(--bg-elevated); font-family: var(--font-mono); font-size: 0.75rem; color: var(--text-muted); }
    .term-body { padding: 18px 20px; }
    .term-cmd { font-family: var(--font-mono); color: var(--accent); font-size: 0.85rem; margin-bottom: 6px; }
    .term-role { font-family: var(--font-mono); color: var(--text-muted); margin-bottom: 10px; }
    .term-window h2 { font-family: var(--font-mono); font-size: 1.15rem; margin-bottom: 14px; color: var(--accent); }
    .term-window h2::before { content: "$ "; }
    .term-entry { padding: 10px 0; border-bottom: 1px dashed var(--border); }
    .term-entry:last-child { border-bottom: none; }
    .term-kv { font-family: var(--font-mono); font-size: 0.86rem; margin-bottom: 8px; color: var(--text-muted); }
    .term-kv strong { color: var(--accent); }

    /* Engine 6: Editorial Magazine */
    .editorial-masthead { padding: 56px 0 36px; border-bottom: 2px solid var(--border); scroll-margin-top: 80px; }
    .editorial-meta { font-family: var(--font-mono); font-size: 0.75rem; letter-spacing: 0.14em; color: var(--accent-text); margin-bottom: 12px; }
    .editorial-columns { display: grid; grid-template-columns: 0.9fr 1.1fr; gap: 28px; margin-top: 18px; }
    .editorial-lead { font-size: 1.35rem; font-family: var(--font-heading); font-style: italic; color: var(--text); }
    .editorial-main .card { border-radius: 4px; border-top: 3px solid var(--accent); box-shadow: none; }

    /* Engine 7: Brutalist Bold */
    .brutal-hero { margin-top: 28px; }
    html[data-engine="brutalist"] .card { border: 2px solid var(--border); border-radius: 4px; box-shadow: 5px 5px 0 var(--border); }
    html[data-engine="brutalist"] .card:hover { transform: translate(-2px, -2px); box-shadow: 7px 7px 0 var(--accent); }

    /* Engine 8: Ansh Signature Spiral Track (from AnshSomani/portfolio_website) */
    .ansh-hero { padding: 72px 0 44px; border-bottom: 1px solid var(--border); }
    .ansh-intro-pill { display: inline-block; font-family: var(--font-mono); font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--accent-text); background: var(--accent-soft); padding: 5px 14px; border-radius: 999px; margin-bottom: 18px; }
    .ansh-h1 { font-size: clamp(2.4rem, 5.5vw, 3.8rem); font-weight: 800; letter-spacing: -0.03em; line-height: 1.08; margin-bottom: 14px; }
    .ansh-tw { font-family: var(--font-mono); font-size: 0.96rem; color: var(--text-muted); margin-bottom: 18px; }
    .ansh-tw-prefix { color: var(--accent); font-weight: 600; }
    .ansh-desc { max-width: 68ch; color: var(--text-muted); font-size: 1.02rem; }
    .spiral-track { position: relative; padding: 48px 0 24px; display: flex; flex-direction: column; gap: 36px; }
    .spiral-center-line { position: absolute; left: 50%; top: 0; bottom: 0; width: 2px; background: linear-gradient(to bottom, transparent, var(--border) 8%, var(--border) 92%, transparent); transform: translateX(-50%); }
    .spiral-card { position: relative; width: calc(50% - 34px); background: var(--bg-card); border: 1px solid var(--border); border-radius: 18px; padding: 24px; box-shadow: var(--shadow); scroll-margin-top: 84px; }
    .spiral-card.card-left { align-self: flex-start; }
    .spiral-card.card-right { align-self: flex-end; }
    .card-node { position: absolute; top: 28px; width: 12px; height: 12px; border-radius: 999px; background: var(--accent); box-shadow: 0 0 0 4px var(--accent-soft); }
    .card-left .card-node { right: -40px; }
    .card-right .card-node { left: -40px; }
    .card-connector { position: absolute; top: 33px; width: 28px; height: 2px; background: var(--border); }
    .card-left .card-connector { right: -28px; }
    .card-right .card-connector { left: -28px; }
    .spiral-card-header { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
    .card-index { font-family: var(--font-mono); font-size: 0.78rem; font-weight: 700; color: var(--accent-text); background: var(--accent-soft); padding: 2px 8px; border-radius: 999px; }
    .card-label { font-family: var(--font-mono); font-size: 0.76rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted); }
    .spiral-card-title { font-size: 1.45rem; font-weight: 700; margin-bottom: 14px; letter-spacing: -0.02em; }
    .spiral-card-title em { color: var(--accent-text); font-style: italic; }
    .spiral-skills-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px; }
    .sk-mini { border: 1px solid var(--border); border-radius: 10px; padding: 10px 12px; background: var(--bg-elevated); }
    .sk-mini-name { font-size: 0.84rem; font-weight: 600; color: var(--text); }
    .spiral-subitem { padding: 10px 0; border-bottom: 1px dashed var(--border); }
    .spiral-subitem:last-child { border-bottom: none; padding-bottom: 0; }

    .r2p-drive-row { display: flex; gap: 6px; }
    .r2p-drive-input { flex: 1; min-width: 0; padding: 5px 8px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg); color: var(--text); font-size: 0.74rem; outline: none; }
    .r2p-drive-btn { padding: 5px 10px; border-radius: 8px; border: 1px solid var(--border); background: var(--accent-soft); color: var(--accent-text); font-size: 0.74rem; font-weight: 600; cursor: pointer; }

    footer { padding: 36px 0; text-align: center; color: var(--text-muted); font-size: 0.86rem; }

    /* Navbar-anchored Music Popover */
    .r2p-music-popover { position: absolute; top: calc(100% + 10px); right: 0; width: 310px; max-width: calc(100vw - 32px); background: var(--bg-elevated); border: 1px solid var(--border); border-radius: 14px; box-shadow: var(--shadow); padding: 14px; display: none; flex-direction: column; gap: 10px; z-index: 60; }
    .r2p-music-popover.open { display: flex; }
    .r2p-player-header { display: flex; align-items: center; justify-content: space-between; font-size: 0.8rem; font-weight: 600; color: var(--text); }
    .r2p-controls-row { display: flex; align-items: center; gap: 6px; }
    .r2p-icon-btn { width: 30px; height: 30px; border-radius: 999px; border: 1px solid var(--border); background: var(--bg); color: var(--text); display: inline-flex; align-items: center; justify-content: center; font-size: 0.78rem; cursor: pointer; flex-shrink: 0; }
    .r2p-icon-btn.primary { background: var(--accent); border-color: var(--accent); color: #ffffff; }
    .r2p-track-select { width: 100%; padding: 7px 10px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg); color: var(--text); font-size: 0.78rem; outline: none; }
    .r2p-vol-row { display: flex; align-items: center; gap: 8px; font-size: 0.75rem; color: var(--text-muted); }
    .r2p-vol { flex: 1; accent-color: var(--accent); cursor: pointer; }
    .r2p-upload-label { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 8px 10px; border-radius: 8px; border: 1px dashed var(--border); background: var(--bg); color: var(--text); font-size: 0.76rem; font-weight: 500; cursor: pointer; }
    .r2p-player-msg { font-size: 0.71rem; color: var(--accent-text); line-height: 1.35; }

    @media (max-width: 820px) {
      .nav-links { display: none; }
      .sidebar-shell { grid-template-columns: 1fr; gap: 20px; }
      .sidebar-pane { position: static; min-height: auto; }
      .hero-split, .editorial-columns { grid-template-columns: 1fr; }
      .bento-span-7, .bento-span-5 { grid-column: span 12; }
      .spiral-center-line { left: 10px; transform: none; }
      .spiral-card { width: calc(100% - 28px); align-self: flex-end !important; }
      .card-left .card-node, .card-right .card-node { left: -24px; right: auto; }
      .card-left .card-connector, .card-right .card-connector { left: -14px; right: auto; width: 14px; }
      .card-top { flex-direction: column; }
    }
  </style>
</head>
<body>
  <div class="bg-glow"></div>
  ${bodyHtml}
  <footer>
    <div class="container">
      <p>&copy; ${new Date().getFullYear()} ${escapeHtml(name)}.</p>
    </div>
  </footer>
  <audio id="r2pAudioEl"></audio>

  <script>
    (function () {
      const root = document.documentElement;
      const btn = document.getElementById('themeToggle');
      function syncLabel() {
        const isDark = root.getAttribute('data-theme') !== 'light';
        btn.textContent = isDark ? 'Light Mode' : 'Dark Mode';
      }
      syncLabel();
      btn.addEventListener('click', function () {
        const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        root.setAttribute('data-theme', next);
        syncLabel();
      });

      document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
          const href = anchor.getAttribute('href');
          if (!href || href === '#') {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
          }
          const target = document.getElementById(href.slice(1));
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        });
      });

      // Background Music Player (paused by default)
      const builtIn = ${JSON.stringify(BUILT_IN_TRACKS)};
      const extra = ${JSON.stringify(Array.isArray(extraEmbeddedTracks) ? extraEmbeddedTracks : [])};
      const tracks = builtIn.concat(extra);
      let activeIndex = 0;
      let isPlaying = false;
      let isMuted = false;
      let volume = 0.35;
      let audioCtx = null;
      let masterGain = null;
      let synthTimer = null;
      let stepIdx = 0;

      const musicToggleBtn = document.getElementById('musicToggleBtn');
      const musicPillIcon = document.getElementById('musicPillIcon');
      const popover = document.getElementById('r2pMusicPopover');
      const closePopoverBtn = document.getElementById('r2pClosePopover');
      const prevBtn = document.getElementById('r2pPrevBtn');
      const playBtn = document.getElementById('r2pPlayBtn');
      const nextBtn = document.getElementById('r2pNextBtn');
      const shuffleBtn = document.getElementById('r2pShuffleBtn');
      const trackBadge = document.getElementById('r2pTrackBadge');
      const trackSelect = document.getElementById('r2pTrackSelect');
      const muteBtn = document.getElementById('r2pMuteBtn');
      const volSlider = document.getElementById('r2pVolSlider');
      const audioInput = document.getElementById('r2pAudioUpload');
      const driveInput = document.getElementById('r2pDriveAudioUrl');
      const addDriveBtn = document.getElementById('r2pAddDriveAudio');
      const msgEl = document.getElementById('r2pPlayerMsg');
      const audioEl = document.getElementById('r2pAudioEl');

      function setMsg(text) { msgEl.textContent = text || ''; }
      function stopSynth() { if (synthTimer) { clearInterval(synthTimer); synthTimer = null; } }

      function playSynthStep(track) {
        if (!audioCtx || !masterGain) return;
        const now = audioCtx.currentTime;
        const freq = track.notes[stepIdx % track.notes.length];
        stepIdx++;
        const osc = audioCtx.createOscillator();
        const filter = audioCtx.createBiquadFilter();
        const env = audioCtx.createGain();
        osc.type = track.waveform || 'sine';
        osc.frequency.setValueAtTime(freq, now);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(track.filterFreq || 700, now);
        env.gain.setValueAtTime(0.001, now);
        env.gain.exponentialRampToValueAtTime(0.22, now + 0.35);
        env.gain.exponentialRampToValueAtTime(0.001, now + (track.intervalMs / 1000) * 1.15);
        osc.connect(filter);
        filter.connect(env);
        env.connect(masterGain);
        osc.start(now);
        osc.stop(now + (track.intervalMs / 1000) * 1.2);
      }

      function startCurrentTrack() {
        stopSynth();
        audioEl.pause();
        const track = tracks[activeIndex];
        if (!track) return;
        setMsg('');
        if (track.type === 'audio') {
          audioEl.src = track.src;
          audioEl.loop = true;
          audioEl.volume = isMuted ? 0 : volume;
          audioEl.play().catch(function () {
            isPlaying = false;
            syncControls();
            setMsg('Unable to play this audio file.');
          });
          return;
        }
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) { setMsg('Web Audio API is not supported in this browser.'); return; }
        if (!audioCtx) {
          audioCtx = new Ctx();
          masterGain = audioCtx.createGain();
          masterGain.connect(audioCtx.destination);
        }
        if (audioCtx.state === 'suspended') audioCtx.resume();
        masterGain.gain.setValueAtTime(isMuted ? 0 : volume, audioCtx.currentTime);
        stepIdx = 0;
        playSynthStep(track);
        synthTimer = setInterval(function () { playSynthStep(track); }, track.intervalMs || 1800);
      }

      function stopAll() { stopSynth(); audioEl.pause(); }

      function renderSelectOptions() {
        trackSelect.innerHTML = '';
        tracks.forEach(function (t, idx) {
          const opt = document.createElement('option');
          opt.value = String(idx);
          opt.textContent = (idx + 1) + '. ' + t.name + (t.mood ? ' — ' + t.mood : '');
          if (idx === activeIndex) opt.selected = true;
          trackSelect.appendChild(opt);
        });
      }

      function syncControls() {
        const track = tracks[activeIndex];
        trackBadge.textContent = track ? track.name : 'Track';
        playBtn.innerHTML = isPlaying ? '&#10074;&#10074;' : '&#9654;';
        musicPillIcon.innerHTML = isPlaying && !isMuted ? '&#128266;' : '&#128263;';
        musicToggleBtn.classList.toggle('playing', isPlaying && !isMuted);
        muteBtn.innerHTML = isMuted || volume === 0 ? '&#128263;' : '&#128266;';
        renderSelectOptions();
      }

      musicToggleBtn.addEventListener('click', function () {
        const willOpen = !popover.classList.contains('open');
        popover.classList.toggle('open', willOpen);
        musicToggleBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });
      closePopoverBtn.addEventListener('click', function () {
        popover.classList.remove('open');
        musicToggleBtn.setAttribute('aria-expanded', 'false');
      });
      playBtn.addEventListener('click', function () {
        isPlaying = !isPlaying;
        if (isPlaying) startCurrentTrack();
        else stopAll();
        syncControls();
      });
      prevBtn.addEventListener('click', function () {
        activeIndex = (activeIndex - 1 + tracks.length) % tracks.length;
        if (isPlaying) startCurrentTrack();
        syncControls();
      });
      nextBtn.addEventListener('click', function () {
        activeIndex = (activeIndex + 1) % tracks.length;
        if (isPlaying) startCurrentTrack();
        syncControls();
      });
      shuffleBtn.addEventListener('click', function () {
        if (tracks.length > 1) {
          let next = activeIndex;
          while (next === activeIndex) next = Math.floor(Math.random() * tracks.length);
          activeIndex = next;
        }
        if (isPlaying) startCurrentTrack();
        syncControls();
      });
      trackSelect.addEventListener('change', function () {
        activeIndex = Number(trackSelect.value) || 0;
        if (isPlaying) startCurrentTrack();
        syncControls();
      });
      muteBtn.addEventListener('click', function () {
        isMuted = !isMuted;
        const effectiveVol = isMuted ? 0 : volume;
        audioEl.volume = effectiveVol;
        if (masterGain && audioCtx) masterGain.gain.setValueAtTime(effectiveVol, audioCtx.currentTime);
        syncControls();
      });
      volSlider.addEventListener('input', function () {
        volume = Number(volSlider.value) / 100;
        isMuted = volume === 0;
        audioEl.volume = volume;
        if (masterGain && audioCtx) masterGain.gain.setValueAtTime(volume, audioCtx.currentTime);
        syncControls();
      });
      audioInput.addEventListener('change', function (e) {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const objectUrl = URL.createObjectURL(file);
        const cleanName = file.name.replace(/\.[^.]+$/, '').slice(0, 32);
        const newTrack = { id: 'pc-' + Date.now(), name: cleanName, mood: 'Device Audio', type: 'audio', src: objectUrl };
        tracks.push(newTrack);
        activeIndex = tracks.length - 1;
        if (file.size < 2 * 1024 * 1024) {
          const reader = new FileReader();
          reader.onload = function () {
            if (typeof reader.result === 'string' && window.parent && window.parent !== window) {
              window.parent.postMessage({ type: 'r2p-custom-track', track: { id: newTrack.id, name: newTrack.name, mood: 'Embedded Audio', type: 'audio', src: reader.result } }, '*');
            }
          };
          reader.readAsDataURL(file);
          setMsg('Added "' + cleanName + '" (embeds in .html export).');
        } else {
          setMsg('Added "' + cleanName + '" for this session (>= 2 MB files are not embedded in .html).');
        }
        isPlaying = true;
        startCurrentTrack();
        syncControls();
        e.target.value = '';
      });

      if (addDriveBtn && driveInput) {
        addDriveBtn.addEventListener('click', function () {
          const raw = (driveInput.value || '').trim();
          if (!raw) {
            setMsg('Paste a shareable Google Drive audio link first.');
            return;
          }
          const m1 = raw.match(new RegExp('drive\\\\.google\\\\.com/file/d/([a-zA-Z0-9_-]{10,})', 'i'));
          const m2 = raw.match(new RegExp('drive\\\\.google\\\\.com/(?:open|uc)\\\\?[^#]*\\\\bid=([a-zA-Z0-9_-]{10,})', 'i'));
          const fileId = (m1 && m1[1]) || (m2 && m2[1]);
          if (!fileId) {
            setMsg('Invalid Google Drive link format.');
            return;
          }
          const streamUrl = 'https://drive.google.com/uc?export=download&id=' + encodeURIComponent(fileId);
          tracks.push({ id: 'drive-' + fileId, name: 'Drive Audio', mood: 'Google Drive', type: 'audio', src: streamUrl });
          activeIndex = tracks.length - 1;
          driveInput.value = '';
          isPlaying = true;
          startCurrentTrack();
          syncControls();
        });
      }

      syncControls();
    })();
  </script>
</body>
</html>`;
}
