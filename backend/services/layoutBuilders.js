export function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const LAYOUT_ENGINE_MAP = {
  'modern-dark': 'classic-top',
  'glass-aurora': 'classic-top',
  'nordic-slate': 'classic-top',
  'ansh-signature': 'sidebar-fixed',
  'navy-teal': 'sidebar-fixed',
  'developer-split': 'split-hero',
  'minimal-clean': 'split-hero',
  'monochrome-minimal': 'split-hero',
  'bento-grid': 'bento-grid',
  'cyberpunk-neon': 'bento-grid',
  'terminal-cli': 'terminal-cli',
  'editorial-magazine': 'editorial',
  'warm-paper': 'editorial',
  'corporate-executive': 'editorial',
  'brutalist-bold': 'brutalist',
};

function buildContactChips(contact) {
  return [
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
}

function buildMusicAndThemeControls() {
  return `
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
          <div class="r2p-drive-row">
            <input type="url" id="r2pDriveAudioUrl" class="r2p-drive-input" placeholder="Google Drive audio link..." aria-label="Google Drive audio URL" />
            <button type="button" id="r2pAddDriveAudio" class="r2p-drive-btn">Add</button>
          </div>
          <div class="r2p-player-msg" id="r2pPlayerMsg" role="status"></div>
        </div>
      </div>`;
}

function buildTopNavbar(name, navItems) {
  const navHtml = navItems
    .map((item) => `<a href="#${item.id}" class="nav-link">${escapeHtml(item.label)}</a>`)
    .join('\n          ');
  return `
  <header class="navbar">
    <div class="container nav-inner">
      <a href="#" class="brand">${escapeHtml(name)}</a>
      <nav class="nav-links" aria-label="Portfolio sections">
        ${navHtml}
      </nav>
      ${buildMusicAndThemeControls()}
    </div>
  </header>`;
}

function renderStandardSections(ctx, { numbered = false, listProjects = false } = {}) {
  const {
    experience,
    projects,
    skills,
    education,
    certifications_and_achievements,
    hasExperience,
    hasProjects,
    hasSkills,
    hasEducation,
    hasCerts,
    hasContact,
    contactChips,
  } = ctx;

  let n = 1;
  const numPrefix = () => (numbered ? `0${n++}. ` : '');

  const expHtml = hasExperience
    ? `
    <section id="experience" class="section">
      <div class="section-header">
        <span class="section-kicker">Career</span>
        <h2>${numPrefix()}Experience</h2>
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
              ? `<ul class="highlights">${exp.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>`
              : ''
          }
        </article>`
          )
          .join('\n')}
      </div>
    </section>`
    : '';

  const projHtml = hasProjects
    ? `
    <section id="projects" class="section">
      <div class="section-header">
        <span class="section-kicker">Selected Work</span>
        <h2>${numPrefix()}Projects</h2>
      </div>
      <div class="${listProjects ? 'project-list' : 'grid-2'}">
        ${projects
          .map(
            (proj) => `
        <article class="card ${listProjects ? 'project-row' : 'project-card'}">
          <div class="card-top">
            <h3>${escapeHtml(proj.title || 'Project')}</h3>
            <div class="project-links">
              ${proj.repoUrl ? `<a href="${escapeHtml(proj.repoUrl)}" target="_blank" rel="noopener noreferrer" class="icon-link">Code &#8599;</a>` : ''}
              ${proj.liveUrl ? `<a href="${escapeHtml(proj.liveUrl)}" target="_blank" rel="noopener noreferrer" class="icon-link">Live &#8599;</a>` : ''}
            </div>
          </div>
          ${proj.description ? `<p class="muted">${escapeHtml(proj.description)}</p>` : ''}
          ${proj.techStack?.length ? `<div class="tags">${proj.techStack.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>` : ''}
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
        <h2>${numPrefix()}Skills &amp; Technologies</h2>
      </div>
      <div class="skills-grid">
        ${skills
          .map(
            (group) => `
        <div class="card skill-group">
          <h3>${escapeHtml(group.category)}</h3>
          <div class="tags">${group.items.map((item) => `<span class="tag tag-solid">${escapeHtml(item)}</span>`).join('')}</div>
        </div>`
          )
          .join('\n')}
      </div>
    </section>`
    : '';

  const eduHtml = hasEducation
    ? `
    <section id="education" class="section">
      <div class="section-header">
        <span class="section-kicker">Academic</span>
        <h2>${numPrefix()}Education</h2>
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
        <h2>${numPrefix()}Certifications &amp; Achievements</h2>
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
              ${cert.url ? `<a href="${escapeHtml(cert.url)}" target="_blank" rel="noopener noreferrer" class="icon-link">Credential &#8599;</a>` : ''}
            </div>
          </div>
        </article>`
          )
          .join('\n')}
      </div>
    </section>`
    : '';

  const contactHtml = hasContact
    ? `
    <section id="contact" class="section">
      <div class="section-header">
        <span class="section-kicker">Get In Touch</span>
        <h2>${numPrefix()}Contact</h2>
      </div>
      <div class="card"><div class="chips">${contactChips}</div></div>
    </section>`
    : '';

  return `${expHtml}${projHtml}${skillsHtml}${eduHtml}${certsHtml}${contactHtml}`;
}

/** 1. Top-Nav Centered Hero */
export function buildClassicTopBody(ctx) {
  const { name, headline, about, design, navItems, hasAbout, hasContact, contactChips } = ctx;
  return `
  ${buildTopNavbar(name, navItems)}
  <main class="container">
    <section id="${hasAbout ? 'about' : 'intro'}" class="hero hero-centered">
      ${design.heroTagline && design.heroTagline.toLowerCase() !== (headline || '').toLowerCase() ? `<span class="hero-eyebrow">${escapeHtml(design.heroTagline)}</span>` : ''}
      <h1>${escapeHtml(name)}</h1>
      ${headline ? `<p class="hero-headline">${escapeHtml(headline)}</p>` : ''}
      ${about ? `<p class="hero-about">${escapeHtml(about)}</p>` : ''}
      ${hasContact ? `<div class="chips chips-centered">${contactChips}</div>` : ''}
    </section>
    ${renderStandardSections(ctx)}
  </main>`;
}

/** 2. Sticky Left Sidebar (Ansh Signature / Navy & Teal) */
export function buildSidebarFixedBody(ctx) {
  const { name, headline, about, navItems, hasAbout, hasContact, contactChips } = ctx;
  const sideNav = navItems
    .map((item) => `<a href="#${item.id}" class="side-nav-link"><span class="side-line"></span>${escapeHtml(item.label)}</a>`)
    .join('\n          ');

  return `
  <div class="sidebar-shell container">
    <aside class="sidebar-pane">
      <div class="sidebar-top">
        <a href="#" class="brand sidebar-brand">${escapeHtml(name)}</a>
        ${headline ? `<p class="sidebar-headline">${escapeHtml(headline)}</p>` : ''}
        ${about ? `<p id="${hasAbout ? 'about' : 'intro'}" class="sidebar-bio">${escapeHtml(about)}</p>` : ''}
        <nav class="side-nav" aria-label="Portfolio sections">
          ${sideNav}
        </nav>
      </div>
      <div class="sidebar-bottom">
        ${buildMusicAndThemeControls()}
        ${hasContact ? `<div class="chips sidebar-chips">${contactChips}</div>` : ''}
      </div>
    </aside>
    <main class="sidebar-main">
      ${renderStandardSections(ctx)}
    </main>
  </div>`;
}

/** 3. Asymmetric Split Hero + Compact List Project Rows */
export function buildSplitHeroBody(ctx) {
  const { name, headline, about, design, navItems, hasAbout, hasContact, contactChips, experience, projects } = ctx;
  return `
  ${buildTopNavbar(name, navItems)}
  <main class="container">
    <section id="${hasAbout ? 'about' : 'intro'}" class="hero">
      <div class="hero-split">
        <div>
          ${design.heroTagline && design.heroTagline.toLowerCase() !== (headline || '').toLowerCase() ? `<span class="hero-eyebrow">${escapeHtml(design.heroTagline)}</span>` : ''}
          <h1>${escapeHtml(name)}</h1>
          ${headline ? `<p class="hero-headline">${escapeHtml(headline)}</p>` : ''}
          ${about ? `<p class="hero-about">${escapeHtml(about)}</p>` : ''}
        </div>
        <aside class="split-panel">
          <div class="split-panel-title">Snapshot</div>
          <div class="split-stats">
            ${experience.length ? `<div><strong>${experience.length}</strong><span>Roles</span></div>` : ''}
            ${projects.length ? `<div><strong>${projects.length}</strong><span>Projects</span></div>` : ''}
          </div>
          ${hasContact ? `<div class="chips">${contactChips}</div>` : ''}
        </aside>
      </div>
    </section>
    ${renderStandardSections(ctx, { listProjects: true })}
  </main>`;
}

/** 4. Bento Grid Dashboard */
export function buildBentoGridBody(ctx) {
  const {
    name,
    headline,
    about,
    navItems,
    hasAbout,
    hasExperience,
    hasProjects,
    hasSkills,
    hasEducation,
    hasCerts,
    hasContact,
    experience,
    projects,
    skills,
    education,
    certifications_and_achievements,
    contactChips,
  } = ctx;

  return `
  ${buildTopNavbar(name, navItems)}
  <main class="container bento-container">
    <section id="${hasAbout ? 'about' : 'intro'}" class="bento-hero card">
      <h1>${escapeHtml(name)}</h1>
      ${headline ? `<p class="hero-headline">${escapeHtml(headline)}</p>` : ''}
      ${about ? `<p class="hero-about">${escapeHtml(about)}</p>` : ''}
    </section>

    <div class="bento-dashboard">
      ${
        hasProjects
          ? `<section id="projects" class="bento-tile bento-span-7 card">
          <div class="section-header"><span class="section-kicker">Featured</span><h2>Projects</h2></div>
          <div class="bento-inner-list">
            ${projects
              .map(
                (proj) => `<article class="bento-subcard">
                <div class="card-top">
                  <h3>${escapeHtml(proj.title)}</h3>
                  <div class="project-links">
                    ${proj.repoUrl ? `<a href="${escapeHtml(proj.repoUrl)}" target="_blank" rel="noopener noreferrer" class="icon-link">Code &#8599;</a>` : ''}
                    ${proj.liveUrl ? `<a href="${escapeHtml(proj.liveUrl)}" target="_blank" rel="noopener noreferrer" class="icon-link">Live &#8599;</a>` : ''}
                  </div>
                </div>
                ${proj.description ? `<p class="muted">${escapeHtml(proj.description)}</p>` : ''}
                ${proj.techStack?.length ? `<div class="tags">${proj.techStack.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>` : ''}
              </article>`
              )
              .join('')}
          </div>
        </section>`
          : ''
      }
      ${
        hasSkills
          ? `<section id="skills" class="bento-tile bento-span-5 card">
          <div class="section-header"><span class="section-kicker">Stack</span><h2>Skills</h2></div>
          ${skills
            .map(
              (g) => `<div style="margin-bottom:12px"><h3 style="font-size:0.9rem">${escapeHtml(g.category)}</h3><div class="tags">${g.items.map((i) => `<span class="tag tag-solid">${escapeHtml(i)}</span>`).join('')}</div></div>`
            )
            .join('')}
        </section>`
          : ''
      }
      ${
        hasExperience
          ? `<section id="experience" class="bento-tile bento-span-7 card">
          <div class="section-header"><span class="section-kicker">Career</span><h2>Experience</h2></div>
          <div class="timeline">
            ${experience
              .map(
                (exp) => `<article class="bento-subcard">
                <div class="card-top"><div><h3>${escapeHtml(exp.role)}</h3>${exp.company ? `<p class="company">${escapeHtml(exp.company)}</p>` : ''}</div>${exp.duration ? `<span class="badge">${escapeHtml(exp.duration)}</span>` : ''}</div>
                ${exp.highlights?.length ? `<ul class="highlights">${exp.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>` : ''}
              </article>`
              )
              .join('')}
          </div>
        </section>`
          : ''
      }
      ${
        hasEducation || hasCerts || hasContact
          ? `<div class="bento-tile bento-span-5 bento-stack">
          ${
            hasEducation
              ? `<section id="education" class="card">
              <div class="section-header"><span class="section-kicker">Academic</span><h2>Education</h2></div>
              ${education.map((edu) => `<div style="margin-bottom:10px"><h3>${escapeHtml(edu.degree || edu.institution)}</h3>${edu.institution ? `<p class="company">${escapeHtml(edu.institution)}</p>` : ''}${edu.dates || edu.gpa ? `<p class="muted">${escapeHtml([edu.dates, edu.gpa ? `GPA: ${edu.gpa}` : ''].filter(Boolean).join(' • '))}</p>` : ''}</div>`).join('')}
            </section>`
              : ''
          }
          ${
            hasCerts
              ? `<section id="achievements" class="card">
              <div class="section-header"><span class="section-kicker">Awards</span><h2>Achievements</h2></div>
              ${certifications_and_achievements.map((c) => `<div class="card-top" style="margin-bottom:8px"><div><h3 style="font-size:0.95rem">${escapeHtml(c.title)}</h3>${c.issuer ? `<p class="company">${escapeHtml(c.issuer)}</p>` : ''}</div>${c.url ? `<a href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer" class="icon-link">Link &#8599;</a>` : ''}</div>`).join('')}
            </section>`
              : ''
          }
          ${
            hasContact
              ? `<section id="contact" class="card">
              <div class="section-header"><span class="section-kicker">Connect</span><h2>Contact</h2></div>
              <div class="chips">${contactChips}</div>
            </section>`
              : ''
          }
        </div>`
          : ''
      }
    </div>
  </main>`;
}

/** 5. Terminal / CLI Layout */
export function buildTerminalCliBody(ctx) {
  const {
    name,
    headline,
    about,
    navItems,
    hasAbout,
    hasExperience,
    hasProjects,
    hasSkills,
    hasEducation,
    hasCerts,
    hasContact,
    experience,
    projects,
    skills,
    education,
    certifications_and_achievements,
    contactChips,
  } = ctx;

  return `
  ${buildTopNavbar(`~/portfolio/${name.toLowerCase().replace(/\s+/g, '-')}`, navItems)}
  <main class="container terminal-main">
    <section id="${hasAbout ? 'about' : 'intro'}" class="term-window">
      <div class="term-bar"><span>zsh — whoami</span><span>UTF-8</span></div>
      <div class="term-body">
        <p class="term-cmd">$ whoami</p>
        <h1>${escapeHtml(name)}</h1>
        ${headline ? `<p class="term-role">// ${escapeHtml(headline)}</p>` : ''}
        ${about ? `<p class="hero-about">${escapeHtml(about)}</p>` : ''}
      </div>
    </section>

    ${
      hasExperience
        ? `<section id="experience" class="term-window">
        <div class="term-bar"><span>cat experience.log</span></div>
        <div class="term-body">
          <h2>cat experience.log</h2>
          ${experience.map((exp) => `<div class="term-entry"><div class="card-top"><h3>[${escapeHtml(exp.role)}] @ ${escapeHtml(exp.company)}</h3><span class="badge">${escapeHtml(exp.duration)}</span></div>${exp.highlights?.length ? `<ul class="highlights">${exp.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>` : ''}</div>`).join('')}
        </div>
      </section>`
        : ''
    }
    ${
      hasProjects
        ? `<section id="projects" class="term-window">
        <div class="term-bar"><span>ls -la ./projects</span></div>
        <div class="term-body">
          <h2>ls -la ./projects</h2>
          <div class="grid-2">
            ${projects.map((p) => `<div class="card"><h3>${escapeHtml(p.title)}</h3>${p.description ? `<p class="muted">${escapeHtml(p.description)}</p>` : ''}${p.techStack?.length ? `<div class="tags">${p.techStack.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>` : ''}<div class="project-links" style="margin-top:10px">${p.repoUrl ? `<a href="${escapeHtml(p.repoUrl)}" target="_blank" rel="noopener noreferrer" class="icon-link">[repo]</a>` : ''}${p.liveUrl ? `<a href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener noreferrer" class="icon-link">[live]</a>` : ''}</div></div>`).join('')}
          </div>
        </div>
      </section>`
        : ''
    }
    ${
      hasSkills
        ? `<section id="skills" class="term-window">
        <div class="term-bar"><span>env | grep SKILLS</span></div>
        <div class="term-body">
          <h2>env | grep SKILLS</h2>
          ${skills.map((g) => `<p class="term-kv"><strong>${escapeHtml(g.category.toUpperCase())}=</strong>"${escapeHtml(g.items.join(', '))}"</p>`).join('')}
        </div>
      </section>`
        : ''
    }
    ${
      hasEducation
        ? `<section id="education" class="term-window">
        <div class="term-bar"><span>cat education.txt</span></div>
        <div class="term-body">
          <h2>cat education.txt</h2>
          ${education.map((e) => `<div class="term-entry"><h3>${escapeHtml(e.degree || e.institution)}</h3><p class="muted">${escapeHtml([e.institution, e.dates, e.gpa ? `GPA ${e.gpa}` : ''].filter(Boolean).join(' | '))}</p></div>`).join('')}
        </div>
      </section>`
        : ''
    }
    ${
      hasCerts
        ? `<section id="achievements" class="term-window">
        <div class="term-bar"><span>./achievements.sh</span></div>
        <div class="term-body">
          <h2>./achievements.sh</h2>
          ${certifications_and_achievements.map((c) => `<div class="card-top" style="margin-bottom:8px"><span>&#10003; ${escapeHtml(c.title)} ${c.issuer ? `(${escapeHtml(c.issuer)})` : ''}</span>${c.url ? `<a href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer" class="icon-link">[verify]</a>` : ''}</div>`).join('')}
        </div>
      </section>`
        : ''
    }
    ${
      hasContact
        ? `<section id="contact" class="term-window">
        <div class="term-bar"><span>ping contact</span></div>
        <div class="term-body"><h2>ping contact</h2><div class="chips">${contactChips}</div></div>
      </section>`
        : ''
    }
  </main>`;
}

/** 6. Editorial / Magazine Numbered Layout */
export function buildEditorialBody(ctx) {
  const { name, headline, about, navItems, hasAbout, hasContact, contactChips } = ctx;
  return `
  ${buildTopNavbar(name, navItems)}
  <main class="container editorial-main">
    <section id="${hasAbout ? 'about' : 'intro'}" class="editorial-masthead">
      <div class="editorial-meta">PORTFOLIO EDITION &bull; ${new Date().getFullYear()}</div>
      <h1>${escapeHtml(name)}</h1>
      <div class="editorial-columns">
        <div>${headline ? `<p class="editorial-lead">${escapeHtml(headline)}</p>` : ''}</div>
        <div>
          ${about ? `<p class="hero-about">${escapeHtml(about)}</p>` : ''}
          ${hasContact ? `<div class="chips">${contactChips}</div>` : ''}
        </div>
      </div>
    </section>
    ${renderStandardSections(ctx, { numbered: true })}
  </main>`;
}

/** 7. Brutalist / Neo-Grid Layout */
export function buildBrutalistBody(ctx) {
  const { name, headline, about, navItems, hasAbout, hasContact, contactChips } = ctx;
  return `
  ${buildTopNavbar(name, navItems)}
  <main class="container">
    <section id="${hasAbout ? 'about' : 'intro'}" class="hero brutal-hero card">
      <h1>${escapeHtml(name).toUpperCase()}</h1>
      ${headline ? `<p class="hero-headline">${escapeHtml(headline)}</p>` : ''}
      ${about ? `<p class="hero-about">${escapeHtml(about)}</p>` : ''}
      ${hasContact ? `<div class="chips">${contactChips}</div>` : ''}
    </section>
    ${renderStandardSections(ctx)}
  </main>`;
}

/** 8. Ansh Signature (Ported from AnshSomani/portfolio_website spiral-track layout) */
export function buildAnshSignatureBody(ctx) {
  const {
    name,
    headline,
    about,
    navItems,
    hasAbout,
    hasExperience,
    hasProjects,
    hasSkills,
    hasEducation,
    hasCerts,
    hasContact,
    experience,
    projects,
    skills,
    education,
    certifications_and_achievements,
    contactChips,
  } = ctx;

  const slug = (name || 'portfolio').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const spiralCards = [];

  if (hasAbout) {
    spiralCards.push({
      id: 'about',
      label: 'About',
      title: 'Profile &amp; <em>Overview.</em>',
      content: `<p class="hero-about" style="margin-bottom:0">${escapeHtml(about)}</p>`,
    });
  }
  if (hasSkills) {
    spiralCards.push({
      id: 'skills',
      label: 'Skills',
      title: 'Technologies I <em>wield.</em>',
      content: `<div class="spiral-skills-grid">${skills
        .map(
          (g) =>
            `<div class="sk-mini"><div class="sk-mini-name">${escapeHtml(g.category)}</div><div class="tags" style="margin-top:6px">${g.items.map((i) => `<span class="tag tag-solid">${escapeHtml(i)}</span>`).join('')}</div></div>`
        )
        .join('')}</div>`,
    });
  }
  if (hasExperience) {
    spiralCards.push({
      id: 'experience',
      label: 'Experience',
      title: 'Where I&apos;ve <em>shipped.</em>',
      content: `<div class="timeline">${experience
        .map(
          (exp) =>
            `<div class="spiral-subitem"><div class="card-top"><div><h3>${escapeHtml(exp.role || 'Role')}</h3>${exp.company ? `<p class="company">${escapeHtml(exp.company)}</p>` : ''}</div>${exp.duration ? `<span class="badge">${escapeHtml(exp.duration)}</span>` : ''}</div>${exp.highlights?.length ? `<ul class="highlights">${exp.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>` : ''}</div>`
        )
        .join('')}</div>`,
    });
  }
  if (hasProjects) {
    spiralCards.push({
      id: 'projects',
      label: 'Projects',
      title: 'Selected <em>builds.</em>',
      content: `<div class="timeline">${projects
        .map(
          (p) =>
            `<div class="spiral-subitem"><div class="card-top"><h3>${escapeHtml(p.title)}</h3><div class="project-links">${p.repoUrl ? `<a href="${escapeHtml(p.repoUrl)}" target="_blank" rel="noopener noreferrer" class="icon-link">Code &#8599;</a>` : ''}${p.liveUrl ? `<a href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener noreferrer" class="icon-link">Live &#8599;</a>` : ''}</div></div>${p.description ? `<p class="muted">${escapeHtml(p.description)}</p>` : ''}${p.techStack?.length ? `<div class="tags">${p.techStack.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>` : ''}</div>`
        )
        .join('')}</div>`,
    });
  }
  if (hasEducation) {
    spiralCards.push({
      id: 'education',
      label: 'Education',
      title: 'Academic <em>foundation.</em>',
      content: education
        .map(
          (e) =>
            `<div class="spiral-subitem"><div class="card-top"><div><h3>${escapeHtml(e.degree || e.institution)}</h3>${e.institution ? `<p class="company">${escapeHtml(e.institution)}</p>` : ''}</div>${e.dates ? `<span class="badge">${escapeHtml(e.dates)}</span>` : ''}</div>${e.gpa ? `<p class="muted">Score / GPA: <strong>${escapeHtml(e.gpa)}</strong></p>` : ''}</div>`
        )
        .join(''),
    });
  }
  if (hasCerts) {
    spiralCards.push({
      id: 'achievements',
      label: 'Achievements',
      title: 'Recognition &amp; <em>Awards.</em>',
      content: certifications_and_achievements
        .map(
          (c) =>
            `<div class="spiral-subitem"><div class="card-top"><div><h3>${escapeHtml(c.title)}</h3>${c.issuer ? `<p class="company">${escapeHtml(c.issuer)}</p>` : ''}</div><div class="project-links">${c.date ? `<span class="badge">${escapeHtml(c.date)}</span>` : ''}${c.url ? `<a href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer" class="icon-link">Credential &#8599;</a>` : ''}</div></div></div>`
        )
        .join(''),
    });
  }
  if (hasContact) {
    spiralCards.push({
      id: 'contact',
      label: 'Contact',
      title: 'Let&apos;s <em>connect.</em>',
      content: `<div class="chips">${contactChips}</div>`,
    });
  }

  const trackHtml = spiralCards
    .map((card, idx) => {
      const side = idx % 2 === 0 ? 'card-left' : 'card-right';
      const num = String(idx + 1).padStart(2, '0');
      return `
      <section id="${card.id}" class="spiral-card ${side}">
        <div class="card-node"></div>
        <div class="card-connector"></div>
        <div class="spiral-card-header">
          <span class="card-index">${num}</span>
          <span class="card-label">${escapeHtml(card.label)}</span>
        </div>
        <h2 class="spiral-card-title">${card.title}</h2>
        ${card.content}
      </section>`;
    })
    .join('\n');

  return `
  ${buildTopNavbar(name, navItems)}
  <main class="container ansh-main">
    <section id="intro" class="ansh-hero">
      ${headline ? `<div class="ansh-intro-pill"><span>${escapeHtml(headline)}</span></div>` : ''}
      <h1 class="ansh-h1">${escapeHtml(name)}</h1>
      <div class="ansh-tw"><span class="ansh-tw-prefix">~/${escapeHtml(slug)} $ </span><span>${escapeHtml(headline || 'portfolio --ready')}</span></div>
      ${about ? `<p class="ansh-desc">${escapeHtml(about)}</p>` : ''}
    </section>
    <div class="spiral-track">
      <div class="spiral-center-line"></div>
      ${trackHtml}
    </div>
  </main>`;
}

export function buildPortfolioBodyByEngine(engine, ctx) {
  const contactChips = buildContactChips(ctx.contact);
  const enriched = { ...ctx, contactChips };

  switch (engine) {
    case 'ansh-signature':
      return buildAnshSignatureBody(enriched);
    case 'sidebar-fixed':
      return buildSidebarFixedBody(enriched);
    case 'split-hero':
      return buildSplitHeroBody(enriched);
    case 'bento-grid':
      return buildBentoGridBody(enriched);
    case 'terminal-cli':
      return buildTerminalCliBody(enriched);
    case 'editorial':
      return buildEditorialBody(enriched);
    case 'brutalist':
      return buildBrutalistBody(enriched);
    case 'classic-top':
    default:
      return buildClassicTopBody(enriched);
  }
}
