import { validateDesignConfig } from './designConfigValidator.js';
import { BUILT_IN_TRACKS } from './musicTracksData.js';

function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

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
 * Applies validated designConfig tokens and strictly omits any section with no data.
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

  const contactChips = [
    contact.email
      ? `<a class="chip" href="mailto:${escapeHtml(contact.email)}"><span>&#9993;</span> ${escapeHtml(contact.email)}</a>`
      : '',
    contact.phone
      ? `<a class="chip" href="tel:${escapeHtml(contact.phone)}"><span>&#9742;</span> ${escapeHtml(contact.phone)}</a>`
      : '',
    contact.location
      ? `<span class="chip"><span>&#128205;</span> ${escapeHtml(contact.location)}</span>`
      : '',
    contact.github
      ? `<a class="chip chip-accent" href="${escapeHtml(contact.github)}" target="_blank" rel="noopener noreferrer">GitHub &#8599;</a>`
      : '',
    contact.linkedin
      ? `<a class="chip chip-accent" href="${escapeHtml(contact.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn &#8599;</a>`
      : '',
    contact.website
      ? `<a class="chip chip-accent" href="${escapeHtml(contact.website)}" target="_blank" rel="noopener noreferrer">Website &#8599;</a>`
      : '',
  ]
    .filter(Boolean)
    .join('\n          ');

  const navHtml = navItems
    .map((item) => `<a href="#${item.id}" class="nav-link">${escapeHtml(item.label)}</a>`)
    .join('\n          ');

  const experienceHtml = hasExperience
    ? `
    <section id="experience" class="section">
      <div class="section-header">
        <span class="section-kicker">Career</span>
        <h2>Experience</h2>
      </div>
      <div class="timeline">
        ${experience
          .map(
            (exp) => `
        <article class="card timeline-card">
          <div class="card-top">
            <div>
              <h3>${escapeHtml(exp.role || 'Role')}</h3>
              ${exp.company ? `<p class="company">${escapeHtml(exp.company)}</p>` : ''}
            </div>
            ${exp.duration ? `<span class="badge">${escapeHtml(exp.duration)}</span>` : ''}
          </div>
          ${
            exp.highlights?.length
              ? `<ul class="highlights">
            ${exp.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('\n            ')}
          </ul>`
              : ''
          }
        </article>`
          )
          .join('\n')}
      </div>
    </section>`
    : '';

  const projectsHtml = hasProjects
    ? `
    <section id="projects" class="section">
      <div class="section-header">
        <span class="section-kicker">Selected Work</span>
        <h2>Projects</h2>
      </div>
      <div class="${design.layoutStyle === 'bento-grid' ? 'bento-grid' : 'grid-2'}">
        ${projects
          .map(
            (proj, idx) => `
        <article class="card project-card${design.layoutStyle === 'bento-grid' && idx === 0 ? ' bento-featured' : ''}">
          <div class="card-top">
            <h3>${escapeHtml(proj.title || 'Project')}</h3>
            <div class="project-links">
              ${
                proj.repoUrl
                  ? `<a href="${escapeHtml(proj.repoUrl)}" target="_blank" rel="noopener noreferrer" class="icon-link">Code &#8599;</a>`
                  : ''
              }
              ${
                proj.liveUrl
                  ? `<a href="${escapeHtml(proj.liveUrl)}" target="_blank" rel="noopener noreferrer" class="icon-link">Live &#8599;</a>`
                  : ''
              }
            </div>
          </div>
          ${proj.description ? `<p class="muted">${escapeHtml(proj.description)}</p>` : ''}
          ${
            proj.techStack?.length
              ? `<div class="tags">
            ${proj.techStack.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
          </div>`
              : ''
          }
        </article>`
          )
          .join('\n')}
      </div>
    </section>`
    : '';

  const skillsHtml = hasSkills
    ? `
    <section id="skills" class="section">
      <div class="section-header">
        <span class="section-kicker">Capabilities</span>
        <h2>Skills &amp; Technologies</h2>
      </div>
      <div class="skills-grid">
        ${skills
          .map(
            (group) => `
        <div class="card skill-group">
          <h3>${escapeHtml(group.category)}</h3>
          <div class="tags">
            ${group.items.map((item) => `<span class="tag tag-solid">${escapeHtml(item)}</span>`).join('')}
          </div>
        </div>`
          )
          .join('\n')}
      </div>
    </section>`
    : '';

  const educationHtml = hasEducation
    ? `
    <section id="education" class="section">
      <div class="section-header">
        <span class="section-kicker">Academic</span>
        <h2>Education</h2>
      </div>
      <div class="grid-2">
        ${education
          .map(
            (edu) => `
        <article class="card">
          <div class="card-top">
            <div>
              <h3>${escapeHtml(edu.degree || edu.institution)}</h3>
              ${edu.degree && edu.institution ? `<p class="company">${escapeHtml(edu.institution)}</p>` : ''}
            </div>
            ${edu.dates ? `<span class="badge">${escapeHtml(edu.dates)}</span>` : ''}
          </div>
          ${edu.gpa ? `<p class="muted gpa">Score / GPA: <strong>${escapeHtml(edu.gpa)}</strong></p>` : ''}
        </article>`
          )
          .join('\n')}
      </div>
    </section>`
    : '';

  const certsHtml = hasCerts
    ? `
    <section id="achievements" class="section">
      <div class="section-header">
        <span class="section-kicker">Recognition</span>
        <h2>Certifications &amp; Achievements</h2>
      </div>
      <div class="grid-2">
        ${certifications_and_achievements
          .map(
            (cert) => `
        <article class="card cert-card">
          <div class="card-top">
            <div>
              <h3>${escapeHtml(cert.title)}</h3>
              ${cert.issuer ? `<p class="company">${escapeHtml(cert.issuer)}</p>` : ''}
            </div>
            <div class="project-links">
              ${cert.date ? `<span class="badge">${escapeHtml(cert.date)}</span>` : ''}
              ${
                cert.url
                  ? `<a href="${escapeHtml(cert.url)}" target="_blank" rel="noopener noreferrer" class="icon-link">Credential &#8599;</a>`
                  : ''
              }
            </div>
          </div>
        </article>`
          )
          .join('\n')}
      </div>
    </section>`
    : '';

  const contactSectionHtml = hasContact
    ? `
    <section id="contact" class="section">
      <div class="section-header">
        <span class="section-kicker">Get In Touch</span>
        <h2>Contact</h2>
      </div>
      <div class="card">
        <div class="chips">${contactChips}</div>
      </div>
    </section>`
    : '';

  const isSplitHero = design.layoutStyle === 'developer-split';

  return `<!DOCTYPE html>
<html lang="en" data-theme="${escapeHtml(design.themeMode)}" data-layout="${escapeHtml(design.layoutStyle)}">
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

    html[data-layout="minimal-clean"] .card {
      box-shadow: none;
      border-radius: 10px;
    }

    /* 15 Curated Layout & Theme Presets */
    html[data-layout="ansh-signature"][data-theme="dark"] {
      --bg: #07090f;
      --bg-elevated: #0d121f;
      --bg-card: rgba(13, 18, 31, 0.88);
    }
    html[data-layout="ansh-signature"] .bg-glow {
      background-image:
        linear-gradient(to right, rgba(148, 163, 184, 0.05) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(148, 163, 184, 0.05) 1px, transparent 1px),
        radial-gradient(circle at 20% 15%, color-mix(in srgb, var(--accent) 18%, transparent), transparent 45%);
      background-size: 42px 42px, 42px 42px, 100% 100%;
    }

    html[data-layout="navy-teal"][data-theme="dark"] {
      --bg: #0a192f;
      --bg-elevated: #112240;
      --bg-card: rgba(17, 34, 64, 0.9);
      --border: rgba(100, 255, 218, 0.16);
      --text-muted: #94a3b8;
    }
    html[data-layout="navy-teal"] .section-header h2 {
      border-left: 3px solid var(--accent);
      padding-left: 12px;
    }

    html[data-layout="monochrome-minimal"] .bg-glow { display: none; }
    html[data-layout="monochrome-minimal"] .card {
      box-shadow: none;
      border-radius: 6px;
    }
    html[data-layout="monochrome-minimal"][data-theme="light"] {
      --bg: #ffffff;
      --bg-elevated: #fafafa;
      --bg-card: #ffffff;
      --border: rgba(0, 0, 0, 0.12);
    }

    html[data-layout="terminal-cli"][data-theme="dark"] {
      --bg: #050805;
      --bg-elevated: #0a120a;
      --bg-card: rgba(10, 18, 10, 0.92);
      --border: rgba(34, 197, 94, 0.25);
      --text: #dcfce7;
      --text-muted: #86efac;
    }
    html[data-layout="terminal-cli"] .card {
      border-radius: 4px;
      box-shadow: none;
    }
    html[data-layout="terminal-cli"] .section-header h2::before {
      content: "$ ";
      color: var(--accent);
      font-family: var(--font-mono);
    }

    html[data-layout="editorial-magazine"][data-theme="light"] {
      --bg: #faf7f2;
      --bg-elevated: #fffdf9;
      --bg-card: #fffdf9;
      --border: rgba(24, 24, 27, 0.14);
    }
    html[data-layout="editorial-magazine"] .card {
      border-radius: 2px;
      border-top: 3px solid var(--accent);
      box-shadow: none;
    }

    html[data-layout="cyberpunk-neon"][data-theme="dark"] {
      --bg: #090514;
      --bg-elevated: #130a26;
      --bg-card: rgba(19, 10, 38, 0.88);
      --border: rgba(217, 70, 239, 0.28);
    }
    html[data-layout="cyberpunk-neon"] .bg-glow {
      background:
        radial-gradient(circle at 12% 14%, rgba(217, 70, 239, 0.2), transparent 40%),
        radial-gradient(circle at 88% 24%, rgba(34, 211, 238, 0.16), transparent 38%);
    }

    html[data-layout="nordic-slate"][data-theme="light"] {
      --bg: #f1f5f9;
      --bg-elevated: #ffffff;
      --bg-card: #ffffff;
      --border: rgba(51, 65, 85, 0.12);
    }
    html[data-layout="nordic-slate"] .card {
      border-radius: 20px;
      box-shadow: 0 4px 20px -8px rgba(15, 23, 42, 0.08);
    }

    html[data-layout="warm-paper"][data-theme="light"] {
      --bg: #fdf6ec;
      --bg-elevated: #fffaf2;
      --bg-card: #fffaf2;
      --border: rgba(120, 53, 15, 0.14);
      --text: #292524;
      --text-muted: #57534e;
    }
    html[data-layout="warm-paper"] .bg-glow { display: none; }

    html[data-layout="glass-aurora"][data-theme="dark"] {
      --bg: #070b1a;
      --bg-elevated: rgba(15, 23, 42, 0.72);
      --bg-card: rgba(15, 23, 42, 0.56);
      --border: rgba(168, 85, 247, 0.22);
    }
    html[data-layout="glass-aurora"] .bg-glow {
      background:
        radial-gradient(circle at 20% 20%, rgba(168, 85, 247, 0.22), transparent 42%),
        radial-gradient(circle at 80% 18%, rgba(56, 189, 248, 0.16), transparent 38%),
        radial-gradient(circle at 50% 80%, rgba(16, 185, 129, 0.12), transparent 40%);
    }
    html[data-layout="glass-aurora"] .card {
      backdrop-filter: blur(16px);
    }

    html[data-layout="brutalist-bold"][data-theme="light"] {
      --bg: #fffdf5;
      --bg-elevated: #ffffff;
      --bg-card: #ffffff;
      --border: #0f172a;
      --text: #0f172a;
      --text-muted: #334155;
    }
    html[data-layout="brutalist-bold"] .bg-glow { display: none; }
    html[data-layout="brutalist-bold"] .card {
      border: 2px solid var(--border);
      border-radius: 4px;
      box-shadow: 4px 4px 0 var(--border);
    }
    html[data-layout="brutalist-bold"] .card:hover {
      transform: translate(-2px, -2px);
      box-shadow: 6px 6px 0 var(--accent);
    }

    html[data-layout="corporate-executive"][data-theme="light"] {
      --bg: #ffffff;
      --bg-elevated: #f8fafc;
      --bg-card: #ffffff;
      --border: rgba(30, 58, 138, 0.14);
    }
    html[data-layout="corporate-executive"] .bg-glow { display: none; }
    html[data-layout="corporate-executive"] .card {
      border-radius: 8px;
      border-top: 2px solid var(--accent);
      box-shadow: 0 2px 10px -4px rgba(15, 23, 42, 0.08);
    }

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
      background:
        radial-gradient(circle at 15% 10%, color-mix(in srgb, var(--accent) 16%, transparent), transparent 42%),
        radial-gradient(circle at 85% 25%, rgba(16, 185, 129, 0.07), transparent 36%);
    }
    html[data-layout="minimal-clean"] .bg-glow { display: none; }

    .container {
      max-width: 1040px;
      margin: 0 auto;
      padding: 0 24px;
    }

    /* Navbar */
    .navbar {
      position: sticky;
      top: 0;
      z-index: 40;
      backdrop-filter: blur(14px);
      background: color-mix(in srgb, var(--bg) 84%, transparent);
      border-bottom: 1px solid var(--border);
    }
    .nav-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 64px;
      gap: 16px;
    }
    .brand {
      font-weight: 700;
      font-size: 1.05rem;
      letter-spacing: -0.02em;
      color: var(--text);
      text-decoration: none;
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 18px;
    }
    .nav-link {
      font-size: 0.88rem;
      font-weight: 500;
      color: var(--text-muted);
      text-decoration: none;
      transition: color 0.15s ease;
    }
    .nav-link:hover { color: var(--text); }

    .nav-actions {
      display: flex;
      align-items: center;
      gap: 10px;
      position: relative;
    }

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
      transition: border-color 0.15s ease, transform 0.15s ease, background 0.15s ease;
      white-space: nowrap;
    }
    .theme-btn:hover, .music-pill-btn:hover { border-color: var(--accent); transform: translateY(-1px); }
    .music-pill-btn.playing {
      border-color: var(--accent);
      background: var(--accent-soft);
      color: var(--accent-text);
    }
    .eq-bars {
      display: inline-flex;
      align-items: flex-end;
      gap: 2px;
      height: 11px;
    }
    .eq-bars span {
      width: 2px;
      background: currentColor;
      border-radius: 2px;
      height: 3px;
    }
    .music-pill-btn.playing .eq-bars span:nth-child(1) { animation: eqBounce 0.7s ease-in-out infinite alternate; }
    .music-pill-btn.playing .eq-bars span:nth-child(2) { animation: eqBounce 0.55s ease-in-out 0.15s infinite alternate; }
    .music-pill-btn.playing .eq-bars span:nth-child(3) { animation: eqBounce 0.8s ease-in-out 0.3s infinite alternate; }
    @keyframes eqBounce {
      from { height: 3px; }
      to { height: 11px; }
    }

    /* Hero */
    .hero {
      padding: 72px 0 48px;
      border-bottom: 1px solid var(--border);
      scroll-margin-top: 80px;
    }
    .hero-split {
      display: grid;
      grid-template-columns: 1.35fr 0.85fr;
      gap: 28px;
      align-items: center;
    }
    .hero-eyebrow {
      display: inline-block;
      font-family: var(--font-mono);
      font-size: 0.78rem;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--accent-text);
      background: var(--accent-soft);
      padding: 5px 12px;
      border-radius: 999px;
      margin-bottom: 18px;
    }
    .hero h1 {
      font-size: clamp(2.2rem, 5vw, 3.4rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      line-height: 1.12;
      margin-bottom: 12px;
    }
    .hero-headline {
      font-size: clamp(1.1rem, 2.2vw, 1.4rem);
      font-weight: 500;
      color: var(--text-muted);
      margin-bottom: 20px;
    }
    .hero-about {
      max-width: 72ch;
      font-size: 1.02rem;
      color: var(--text-muted);
      margin-bottom: 26px;
    }
    .split-panel {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 20px;
      box-shadow: var(--shadow);
    }
    .split-panel-title {
      font-family: var(--font-mono);
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--accent-text);
      margin-bottom: 12px;
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 7px 13px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--bg-card);
      color: var(--text);
      text-decoration: none;
      font-size: 0.85rem;
      transition: border-color 0.15s ease, transform 0.15s ease;
    }
    a.chip:hover { border-color: var(--accent); transform: translateY(-1px); }
    .chip-accent {
      background: var(--accent-soft);
      color: var(--accent-text);
      border-color: transparent;
      font-weight: 600;
    }

    /* Sections */
    .section {
      padding: 56px 0;
      border-bottom: 1px solid var(--border);
      scroll-margin-top: 80px;
      animation: fadeUp 0.5s ease both;
    }
    .section-header { margin-bottom: 28px; }
    .section-kicker {
      display: block;
      font-family: var(--font-mono);
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: var(--accent-text);
      margin-bottom: 6px;
    }
    .section-header h2 {
      font-size: 1.75rem;
      font-weight: 700;
      letter-spacing: -0.02em;
    }

    .grid-2 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 20px;
    }
    .bento-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 18px;
    }
    .bento-featured {
      grid-column: span 2;
    }
    .skills-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 18px;
    }
    .timeline {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 22px 24px;
      box-shadow: var(--shadow);
      transition: border-color 0.2s ease, transform 0.2s ease;
    }
    .card:hover {
      border-color: color-mix(in srgb, var(--accent) 48%, var(--border));
      transform: translateY(-2px);
    }
    .card-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 10px;
    }
    .card h3 {
      font-size: 1.1rem;
      font-weight: 650;
      letter-spacing: -0.01em;
    }
    .company {
      color: var(--accent-text);
      font-weight: 500;
      font-size: 0.94rem;
      margin-top: 2px;
    }
    .badge {
      flex-shrink: 0;
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--text-muted);
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      padding: 4px 10px;
      border-radius: 999px;
      white-space: nowrap;
    }
    .muted {
      color: var(--text-muted);
      font-size: 0.94rem;
    }
    .gpa { margin-top: 8px; }
    .highlights {
      margin-top: 12px;
      padding-left: 18px;
      color: var(--text-muted);
      font-size: 0.94rem;
    }
    .highlights li + li { margin-top: 6px; }

    .project-links {
      display: flex;
      gap: 10px;
      flex-shrink: 0;
    }
    .icon-link {
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--accent-text);
      text-decoration: none;
      padding: 4px 9px;
      border-radius: 8px;
      background: var(--accent-soft);
    }
    .icon-link:hover { text-decoration: underline; }

    .tags {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 14px;
    }
    .tag {
      font-size: 0.78rem;
      font-weight: 500;
      padding: 4px 10px;
      border-radius: 8px;
      border: 1px solid var(--border);
      color: var(--text-muted);
      background: var(--bg-elevated);
    }
    .tag-solid {
      background: var(--accent-soft);
      color: var(--accent-text);
      border-color: transparent;
      font-weight: 600;
    }

    footer {
      padding: 36px 0;
      text-align: center;
      color: var(--text-muted);
      font-size: 0.86rem;
    }

    /* Navbar-anchored Music Popover */
    .r2p-music-popover {
      position: absolute;
      top: calc(100% + 10px);
      right: 0;
      width: 310px;
      max-width: calc(100vw - 32px);
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      border-radius: 14px;
      box-shadow: var(--shadow);
      padding: 14px;
      display: none;
      flex-direction: column;
      gap: 10px;
      z-index: 60;
    }
    .r2p-music-popover.open { display: flex; }
    .r2p-player-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--text);
    }
    .r2p-controls-row {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .r2p-icon-btn {
      width: 30px;
      height: 30px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--text);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.78rem;
      cursor: pointer;
      flex-shrink: 0;
    }
    .r2p-icon-btn:hover { border-color: var(--accent); }
    .r2p-icon-btn.primary {
      background: var(--accent);
      border-color: var(--accent);
      color: #ffffff;
    }
    .r2p-track-select {
      width: 100%;
      padding: 7px 10px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--text);
      font-size: 0.78rem;
      outline: none;
      cursor: pointer;
    }
    .r2p-track-select:focus { border-color: var(--accent); }
    .r2p-vol-row {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.75rem;
      color: var(--text-muted);
    }
    .r2p-vol {
      flex: 1;
      accent-color: var(--accent);
      cursor: pointer;
    }
    .r2p-upload-label {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 8px 10px;
      border-radius: 8px;
      border: 1px dashed var(--border);
      background: var(--bg);
      color: var(--text);
      font-size: 0.76rem;
      font-weight: 500;
      cursor: pointer;
      transition: border-color 0.15s ease;
    }
    .r2p-upload-label:hover { border-color: var(--accent); color: var(--accent-text); }
    .r2p-player-msg {
      font-size: 0.71rem;
      color: var(--accent-text);
      line-height: 1.35;
    }

    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @media (max-width: 760px) {
      .nav-links { display: none; }
      .hero { padding: 48px 0 36px; }
      .hero-split { grid-template-columns: 1fr; }
      .bento-featured { grid-column: span 1; }
      .card-top { flex-direction: column; }
    }
  </style>
</head>
<body>
  <div class="bg-glow"></div>
  <header class="navbar">
    <div class="container nav-inner">
      <a href="#" class="brand">${escapeHtml(name)}</a>
      <nav class="nav-links" aria-label="Portfolio sections">
        ${navHtml}
      </nav>
      <div class="nav-actions">
        <button class="music-pill-btn" id="musicToggleBtn" type="button" aria-label="Toggle background music" aria-expanded="false">
          <span id="musicPillIcon">&#128263;</span>
          <span>Music</span>
          <span class="eq-bars" aria-hidden="true"><span></span><span></span><span></span></span>
        </button>
        <button class="theme-btn" id="themeToggle" type="button" aria-label="Toggle color theme">Light Mode</button>

        <div class="r2p-music-popover" id="r2pMusicPopover" aria-label="Background music controls">
          <div class="r2p-player-header">
            <span>Background Music</span>
            <button type="button" class="r2p-icon-btn" id="r2pClosePopover" aria-label="Close music controls">&times;</button>
          </div>
          <div class="r2p-controls-row">
            <button type="button" class="r2p-icon-btn" id="r2pPrevBtn" aria-label="Previous track" title="Previous">&#9664;</button>
            <button type="button" class="r2p-icon-btn primary" id="r2pPlayBtn" aria-label="Play or pause">&#9654;</button>
            <button type="button" class="r2p-icon-btn" id="r2pNextBtn" aria-label="Next track" title="Next">&#9654;&#9654;</button>
            <button type="button" class="r2p-icon-btn" id="r2pShuffleBtn" aria-label="Random track" title="Random Track">&#8646;</button>
            <span id="r2pTrackBadge" style="font-size:0.74rem;color:var(--text-muted);margin-left:auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:110px;">Midnight Lo-Fi</span>
          </div>
          <select id="r2pTrackSelect" class="r2p-track-select" aria-label="Select background track"></select>
          <div class="r2p-vol-row">
            <button type="button" class="r2p-icon-btn" id="r2pMuteBtn" aria-label="Mute or unmute">&#128266;</button>
            <input type="range" min="0" max="100" value="35" class="r2p-vol" id="r2pVolSlider" aria-label="Music volume" />
          </div>
          <label class="r2p-upload-label">
            <span>&#128193; Browse from Device</span>
            <input type="file" id="r2pAudioUpload" accept="audio/*" style="display:none" />
          </label>
          <div class="r2p-player-msg" id="r2pPlayerMsg" role="status"></div>
        </div>
      </div>
    </div>
  </header>

  <main class="container">
    <section id="${hasAbout ? 'about' : 'intro'}" class="hero">
      <div class="${isSplitHero ? 'hero-split' : ''}">
        <div>
          ${
            design.heroTagline && design.heroTagline.toLowerCase() !== (headline || '').toLowerCase()
              ? `<span class="hero-eyebrow">${escapeHtml(design.heroTagline)}</span>`
              : ''
          }
          <h1>${escapeHtml(name)}</h1>
          ${headline ? `<p class="hero-headline">${escapeHtml(headline)}</p>` : ''}
          ${about ? `<p class="hero-about">${escapeHtml(about)}</p>` : ''}
          ${!isSplitHero && hasContact ? `<div class="chips">${contactChips}</div>` : ''}
        </div>
        ${
          isSplitHero && hasContact
            ? `<aside class="split-panel">
            <div class="split-panel-title">Connect</div>
            <div class="chips">${contactChips}</div>
          </aside>`
            : ''
        }
      </div>
    </section>

    ${experienceHtml}
    ${projectsHtml}
    ${skillsHtml}
    ${educationHtml}
    ${certsHtml}
    ${contactSectionHtml}
  </main>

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

      // Background Music Player (paused by default; inspired by portfolio_website navbar pill)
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
      const msgEl = document.getElementById('r2pPlayerMsg');
      const audioEl = document.getElementById('r2pAudioEl');

      function setMsg(text) { msgEl.textContent = text || ''; }

      function stopSynth() {
        if (synthTimer) {
          clearInterval(synthTimer);
          synthTimer = null;
        }
      }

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
        if (!Ctx) {
          setMsg('Web Audio API is not supported in this browser.');
          return;
        }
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

      function stopAll() {
        stopSynth();
        audioEl.pause();
      }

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

      syncControls();
    })();
  </script>
</body>
</html>`;
}
