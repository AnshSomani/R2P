function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Generates a completely self-contained, responsive static HTML portfolio page.
 * Strictly omits any section that has no data.
 * @param {object} data - Normalized portfolio JSON
 * @returns {string} Standalone HTML string
 */
export function generatePortfolioHtml(data) {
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
      <div class="grid-2">
        ${projects
          .map(
            (proj) => `
        <article class="card project-card">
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
            ${cert.date ? `<span class="badge">${escapeHtml(cert.date)}</span>` : ''}
          </div>
        </article>`
          )
          .join('\n')}
      </div>
    </section>`
    : '';

  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(name)}${headline ? ` — ${escapeHtml(headline)}` : ''}</title>
  <style>
    :root {
      --bg: #0b0f19;
      --bg-elevated: #111827;
      --bg-card: rgba(17, 24, 39, 0.78);
      --border: rgba(148, 163, 184, 0.16);
      --text: #f1f5f9;
      --text-muted: #94a3b8;
      --accent: #6366f1;
      --accent-soft: rgba(99, 102, 241, 0.14);
      --accent-text: #a5b4fc;
      --shadow: 0 12px 32px -12px rgba(0, 0, 0, 0.55);
    }

    html[data-theme="light"] {
      --bg: #f8fafc;
      --bg-elevated: #ffffff;
      --bg-card: rgba(255, 255, 255, 0.92);
      --border: rgba(15, 23, 42, 0.1);
      --text: #0f172a;
      --text-muted: #475569;
      --accent: #4f46e5;
      --accent-soft: rgba(79, 70, 229, 0.09);
      --accent-text: #4338ca;
      --shadow: 0 10px 28px -12px rgba(15, 23, 42, 0.12);
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, Helvetica, Arial, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.65;
      -webkit-font-smoothing: antialiased;
      transition: background 0.25s ease, color 0.25s ease;
    }

    .bg-glow {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: -1;
      background:
        radial-gradient(circle at 15% 10%, rgba(99, 102, 241, 0.14), transparent 40%),
        radial-gradient(circle at 85% 25%, rgba(16, 185, 129, 0.08), transparent 35%);
    }

    .container {
      max-width: 1020px;
      margin: 0 auto;
      padding: 0 24px;
    }

    /* Navbar */
    .navbar {
      position: sticky;
      top: 0;
      z-index: 40;
      backdrop-filter: blur(14px);
      background: color-mix(in srgb, var(--bg) 82%, transparent);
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
      gap: 20px;
    }
    .nav-link {
      font-size: 0.9rem;
      font-weight: 500;
      color: var(--text-muted);
      text-decoration: none;
      transition: color 0.15s ease;
    }
    .nav-link:hover { color: var(--text); }

    .theme-btn {
      border: 1px solid var(--border);
      background: var(--bg-elevated);
      color: var(--text);
      border-radius: 999px;
      padding: 6px 12px;
      font-size: 0.82rem;
      font-weight: 500;
      cursor: pointer;
      transition: border-color 0.15s ease, transform 0.15s ease;
    }
    .theme-btn:hover { border-color: var(--accent); transform: translateY(-1px); }

    /* Hero */
    .hero {
      padding: 72px 0 48px;
      border-bottom: 1px solid var(--border);
      scroll-margin-top: 80px;
    }
    .hero-eyebrow {
      display: inline-block;
      font-size: 0.8rem;
      font-weight: 600;
      letter-spacing: 0.08em;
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
      margin-bottom: 22px;
    }
    .hero-about {
      max-width: 72ch;
      font-size: 1.03rem;
      color: var(--text-muted);
      margin-bottom: 28px;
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
      font-size: 0.86rem;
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
      font-size: 0.76rem;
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
      border-color: color-mix(in srgb, var(--accent) 45%, var(--border));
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

    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @media (max-width: 680px) {
      .nav-links { display: none; }
      .hero { padding: 48px 0 36px; }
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
      <button class="theme-btn" id="themeToggle" type="button" aria-label="Toggle color theme">Light Mode</button>
    </div>
  </header>

  <main class="container">
    <section id="${hasAbout ? 'about' : 'intro'}" class="hero">
      <span class="hero-eyebrow">Portfolio</span>
      <h1>${escapeHtml(name)}</h1>
      ${headline ? `<p class="hero-headline">${escapeHtml(headline)}</p>` : ''}
      ${about ? `<p class="hero-about">${escapeHtml(about)}</p>` : ''}
      ${hasContact ? `<div class="chips">${contactChips}</div>` : ''}
    </section>

    ${experienceHtml}
    ${projectsHtml}
    ${skillsHtml}
    ${educationHtml}
    ${certsHtml}
  </main>

  <footer>
    <div class="container">
      <p>&copy; ${new Date().getFullYear()} ${escapeHtml(name)}. Built with Resume2Portfolio.</p>
    </div>
  </footer>

  <script>
    (function () {
      const root = document.documentElement;
      const btn = document.getElementById('themeToggle');
      const saved = localStorage.getItem('r2p-theme');
      if (saved === 'light' || saved === 'dark') {
        root.setAttribute('data-theme', saved);
      }
      function syncLabel() {
        const isDark = root.getAttribute('data-theme') !== 'light';
        btn.textContent = isDark ? 'Light Mode' : 'Dark Mode';
      }
      syncLabel();
      btn.addEventListener('click', function () {
        const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        root.setAttribute('data-theme', next);
        localStorage.setItem('r2p-theme', next);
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
    })();
  </script>
</body>
</html>`;
}
