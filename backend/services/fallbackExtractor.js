import { normalizePortfolioData } from './schemaNormalizer.js';

const SECTION_PATTERNS = [
  { key: 'about', regex: /^(summary|professional summary|about|about me|profile|objective|career objective)\b[:\-]?$/i },
  {
    key: 'experience',
    regex: /^(experience|work experience|professional experience|employment|employment history|internships?|leadership|leadership & involvement|positions of responsibility)\b[:\-]?$/i,
  },
  { key: 'education', regex: /^(education|academic background|academics|qualifications)\b[:\-]?$/i },
  { key: 'skills', regex: /^(skills|technical skills|core competencies|technologies|tech stack|tools & technologies)\b[:\-]?$/i },
  { key: 'projects', regex: /^(projects|personal projects|key projects|selected projects|academic projects)\b[:\-]?$/i },
  {
    key: 'certifications',
    regex: /^(certifications?|achievements?|awards?|honors?|certifications? & achievements?|licenses? & certifications?|honors? & awards?)\b[:\-]?$/i,
  },
];

const BULLET_PREFIX_REGEX = /^[•\-*▪◦●‣–]\s*/;

const DATE_RANGE_REGEX =
  /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|(?:19|20)\d{2})\s*(?:-|–|—|to)\s*((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|(?:19|20)\d{2}|Present|Current|Now)/i;

const SINGLE_DATE_REGEX = /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|(?:19|20)\d{2})/i;

function isAllCapsSubheader(line) {
  const cleaned = line.replace(/[&/,\-\s]/g, '');
  return cleaned.length >= 4 && cleaned.length <= 40 && line === line.toUpperCase() && !/\d/.test(line);
}

function matchSectionHeader(line) {
  const cleaned = line.replace(/[|_•·]/g, '').trim();
  if (!cleaned || cleaned.length > 52) return null;
  for (const { key, regex } of SECTION_PATTERNS) {
    if (regex.test(cleaned)) return key;
  }
  return null;
}

function extractContactInfo(headerLines, fullText) {
  const emailMatch = fullText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = fullText.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,3}\)?[\s.-]?)\d{3,5}[\s.-]?\d{4,5}/);
  const githubMatch = fullText.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+/i);
  const linkedinMatch = fullText.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);

  const urlMatches = fullText.match(/https?:\/\/[^\s|,;)]+/gi) || [];
  const website = urlMatches.find((u) => !/github\.com|linkedin\.com/i.test(u)) || '';

  let location = '';
  const headerBlob = headerLines.join(' | ');
  const locationMatch = headerBlob.match(
    /\b([A-Z][a-zA-Z\s]{2,20},\s*(?:[A-Z]{2}|[A-Z][a-zA-Z\s]{2,20}))\b/
  );
  if (locationMatch && !/@/.test(locationMatch[1])) {
    location = locationMatch[1].trim();
  }

  return {
    email: emailMatch ? emailMatch[0] : '',
    phone: phoneMatch ? phoneMatch[0].trim() : '',
    location,
    github: githubMatch ? githubMatch[0] : '',
    linkedin: linkedinMatch ? linkedinMatch[0] : '',
    website,
  };
}

function splitOutsideParens(str) {
  return str
    .split(/[,|•·](?![^()]*\))/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseSkillsSection(lines) {
  const groups = [];
  for (const line of lines) {
    const clean = line.replace(BULLET_PREFIX_REGEX, '').trim();
    if (!clean) continue;
    const colonIdx = clean.indexOf(':');
    if (colonIdx > 0 && colonIdx < 32) {
      const category = clean.slice(0, colonIdx).trim();
      const rest = clean.slice(colonIdx + 1).trim();
      const items = splitOutsideParens(rest);
      if (items.length > 0) {
        groups.push({ category, items });
      }
    } else {
      const items = splitOutsideParens(clean);
      if (items.length > 0) {
        groups.push({ category: 'Technical Skills', items });
      }
    }
  }
  return groups;
}

function parseExperienceSection(lines) {
  const entries = [];
  let current = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || isAllCapsSubheader(line)) continue;
    if (/^(source code|github|live demo|demo|repo|repository|view live|view code)$/i.test(line)) continue;

    const isBullet = BULLET_PREFIX_REGEX.test(line);
    if (isBullet && current) {
      current.highlights.push(line.replace(BULLET_PREFIX_REGEX, '').trim());
      continue;
    }

    const dateMatch = line.match(DATE_RANGE_REGEX);
    const hasHeaderSep = /\s(?:\||@|—|–|\bat\b)\s/i.test(line);

    if (dateMatch || (!current && line.length < 100) || (hasHeaderSep && line.length < 100 && !/[.!?]$/.test(line))) {
      if (current) entries.push(current);
      const duration = dateMatch ? dateMatch[0].trim() : '';
      const withoutDate = dateMatch ? line.replace(dateMatch[0], '').replace(/[|•·,]+$/, '').trim() : line;

      let role = withoutDate;
      let company = '';
      const sepMatch = withoutDate.match(/^(.+?)\s*(?:\||@|—|–|\bat\b)\s*(.+)$/i);
      if (sepMatch) {
        role = sepMatch[1].trim();
        company = sepMatch[2].trim();
      }
      current = { role, company, duration, highlights: [] };
    } else if (current && !current.company && line.length < 70 && current.highlights.length === 0) {
      current.company = line;
    } else if (current && current.highlights.length > 0) {
      // Wrapped continuation of the previous bullet highlight
      const lastIdx = current.highlights.length - 1;
      current.highlights[lastIdx] = `${current.highlights[lastIdx]} ${line}`;
    } else if (current) {
      current.highlights.push(line);
    }
  }
  if (current) entries.push(current);
  return entries;
}

function parseEducationSection(lines) {
  const entries = [];
  let current = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || isAllCapsSubheader(line)) continue;
    if (/^(source code|github|live demo|demo|repo|repository|view live|view code)$/i.test(line)) continue;

    const gpaMatch = line.match(/(?:CGPA|GPA|Grade|Percentage)[:\s]*([0-9.]+\s*(?:\/\s*[0-9.]+|%)?)/i);
    const dateMatch = line.match(DATE_RANGE_REGEX) || line.match(SINGLE_DATE_REGEX);

    const looksLikeDegree = /(b\.?tech|b\.?e\.?|b\.?s\.?|m\.?s\.?|m\.?tech|bachelor|master|ph\.?d|diploma|university|institute|college|school)/i.test(
      line
    );

    if (looksLikeDegree && (!current || (current.institution && current.degree))) {
      if (current) entries.push(current);
      let institution = '';
      let degree = '';
      const cleaned = dateMatch ? line.replace(dateMatch[0], '').replace(/[|•·,]+$/, '').trim() : line;
      const parts = cleaned.split(/\s*[|—–-]\s*/);
      if (parts.length >= 2) {
        degree = parts[0].trim();
        institution = parts[1].trim();
      } else if (/(university|institute|college|school)/i.test(cleaned)) {
        institution = cleaned;
      } else {
        degree = cleaned;
      }
      current = {
        institution,
        degree,
        dates: dateMatch ? dateMatch[0].trim() : '',
        gpa: gpaMatch ? gpaMatch[1].trim() : '',
      };
    } else if (current) {
      if (gpaMatch && !current.gpa) current.gpa = gpaMatch[1].trim();
      if (dateMatch && !current.dates) current.dates = dateMatch[0].trim();
      if (!current.institution && /(university|institute|college|school)/i.test(line)) {
        current.institution = line.replace(gpaMatch?.[0] || '', '').replace(dateMatch?.[0] || '', '').trim();
      } else if (!current.degree && !gpaMatch) {
        current.degree = line.replace(dateMatch?.[0] || '', '').trim();
      }
    }
  }
  if (current) entries.push(current);
  return entries;
}

function parseProjectsSection(lines) {
  const projects = [];
  let current = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || isAllCapsSubheader(line)) continue;
    if (/^(source code|github|live demo|demo|repo|repository|view live|view code)$/i.test(line)) continue;

    const isBullet = BULLET_PREFIX_REGEX.test(line);
    const urlMatches = line.match(/https?:\/\/[^\s|,;)]+/gi) || [];
    const repoUrl = urlMatches.find((u) => /github\.com|gitlab\.com|bitbucket\.org/i.test(u)) || '';
    const liveUrl = urlMatches.find((u) => u !== repoUrl) || '';

    const withoutUrls = urlMatches.reduce((acc, u) => acc.replace(u, ''), line).replace(/[|]+$/, '').trim();
    const hasTitlePipe = !isBullet && /\s(?:\||—|–)\s/.test(withoutUrls) && withoutUrls.length < 110;
    const isShortTitle =
      !isBullet &&
      withoutUrls.length > 0 &&
      withoutUrls.length < 55 &&
      !/[.!?]$/.test(withoutUrls) &&
      (!current || Boolean(current.description));

    if (!current || hasTitlePipe || isShortTitle) {
      if (current) projects.push(current);
      const parts = withoutUrls.split(/\s*(?:\||—|–)\s*/);
      const title = parts[0].trim();
      const techStack =
        parts.length > 1
          ? parts[1]
              .split(/[,/]/)
              .map((t) => t.trim())
              .filter(Boolean)
          : [];
      current = { title, description: '', techStack, liveUrl, repoUrl };
    } else {
      if (repoUrl && !current.repoUrl) current.repoUrl = repoUrl;
      if (liveUrl && !current.liveUrl) current.liveUrl = liveUrl;
      let cleanDesc = line.replace(BULLET_PREFIX_REGEX, '').trim();
      for (const u of urlMatches) {
        cleanDesc = cleanDesc.replace(u, '');
      }
      cleanDesc = cleanDesc.replace(/^[|\s]+|[|\s]+$/g, '').trim();
      if (!cleanDesc) continue;

      const techMatch = cleanDesc.match(/^(?:Tech Stack|Technologies|Built with)[:\s]+(.+)$/i);
      if (techMatch) {
        current.techStack.push(
          ...techMatch[1]
            .split(/[,|/]/)
            .map((t) => t.trim())
            .filter(Boolean)
        );
      } else {
        current.description = current.description ? `${current.description} ${cleanDesc}` : cleanDesc;
      }
    }
  }
  if (current) projects.push(current);
  return projects;
}

function parseCertificationsSection(lines) {
  const mergedLines = [];

  for (const raw of lines) {
    const line = raw.trim();
    if (!line || isAllCapsSubheader(line)) continue;

    const isBullet = BULLET_PREFIX_REGEX.test(line);
    const hasMeta = line.includes('|') || SINGLE_DATE_REGEX.test(line);

    if (isBullet || mergedLines.length === 0 || hasMeta) {
      mergedLines.push(line.replace(BULLET_PREFIX_REGEX, '').trim());
    } else {
      // Wrapped continuation of the previous achievement/certification line
      const lastIdx = mergedLines.length - 1;
      mergedLines[lastIdx] = `${mergedLines[lastIdx]} ${line}`;
    }
  }

  return mergedLines.map((line) => {
    const dateMatch = line.match(SINGLE_DATE_REGEX);
    const withoutDate = dateMatch ? line.replace(dateMatch[0], '').replace(/[(),|\-–]+$/, '').trim() : line;
    const parts = withoutDate.includes('|')
      ? withoutDate.split(/\s*\|\s*/)
      : withoutDate.split(/\s*(?:—|–|-)\s*/);
    return {
      title: parts[0]?.trim() || withoutDate,
      issuer: parts[1]?.trim() || '',
      date: dateMatch ? dateMatch[0].trim() : '',
    };
  });
}

function enrichWithEmbeddedLinks(result, embeddedLinks) {
  if (!Array.isArray(embeddedLinks) || embeddedLinks.length === 0) return result;

  const unused = [];
  for (const link of embeddedLinks) {
    if (/^mailto:/i.test(link)) {
      if (!result.contact.email) {
        result.contact.email = link.replace(/^mailto:/i, '').trim();
      }
      continue;
    }
    if (/github\.com\/[a-zA-Z0-9_-]+\/?$/i.test(link)) {
      if (!result.contact.github) result.contact.github = link;
      continue;
    }
    if (/linkedin\.com\/in\//i.test(link)) {
      if (!result.contact.linkedin) result.contact.linkedin = link;
      continue;
    }
    unused.push(link);
  }

  for (const link of unused) {
    const lower = link.toLowerCase();
    const isRepo = /github\.com|gitlab\.com|bitbucket\.org/i.test(lower);

    // Match against projects by title words
    const matchedProj = result.projects.find((p) => {
      const words = (p.title || '').toLowerCase().split(/\s+/).filter((w) => w.length >= 3);
      return words.some((w) => lower.includes(w));
    });

    if (matchedProj) {
      if (isRepo && !matchedProj.repoUrl) {
        matchedProj.repoUrl = link;
        continue;
      }
      if (!isRepo && !matchedProj.liveUrl) {
        matchedProj.liveUrl = link;
        continue;
      }
    }

    // Match against certifications by issuer/title words or credential domains
    const matchedCert = result.certifications_and_achievements.find((c) => {
      const words = `${c.title || ''} ${c.issuer || ''}`.toLowerCase().split(/\s+/).filter((w) => w.length >= 3);
      return words.some((w) => lower.includes(w)) || /credly|coursera|udemy|verify|certificate|credential/i.test(lower);
    });

    if (matchedCert && !matchedCert.url) {
      matchedCert.url = link;
      continue;
    }

    if (!isRepo && !result.contact.website) {
      result.contact.website = link;
    }
  }

  return result;
}

/**
 * Heuristic/regex fallback parser used when GEMINI_API_KEY is not configured.
 * @param {string} resumeText
 * @param {string[]} embeddedLinks
 */
export function extractWithFallback(resumeText, embeddedLinks = []) {
  const cleanText = resumeText.replace(/\n*\[EMBEDDED HYPERLINKS FOUND IN PDF\][\s\S]*$/i, '').trim();
  const lines = cleanText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const sections = {
    header: [],
    about: [],
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
  };

  let activeSection = 'header';
  for (const line of lines) {
    const matched = matchSectionHeader(line);
    if (matched) {
      activeSection = matched;
    } else {
      sections[activeSection].push(line);
    }
  }

  const headerLines = sections.header.slice(0, 6);
  const contact = extractContactInfo(headerLines, resumeText);

  const nameLine =
    headerLines.find((l) => !/@|http|github|linkedin|\d{3}[\s.-]?\d{4}/i.test(l) && l.length <= 50) ||
    'Portfolio';
  const nameIndex = headerLines.indexOf(nameLine);

  const headlineCandidate = headerLines
    .slice(nameIndex + 1)
    .find((l) => !/@|http|github\.com|linkedin\.com|\d{3}[\s.-]?\d{4}/i.test(l) && !l.includes('|') && l.length <= 70);

  const about = sections.about.join(' ').trim();

  const parsed = {
    name: nameLine,
    headline: headlineCandidate || '',
    about,
    contact,
    education: parseEducationSection(sections.education),
    experience: parseExperienceSection(sections.experience),
    skills: parseSkillsSection(sections.skills),
    projects: parseProjectsSection(sections.projects),
    certifications_and_achievements: parseCertificationsSection(sections.certifications),
  };

  return normalizePortfolioData(enrichWithEmbeddedLinks(parsed, embeddedLinks));
}
