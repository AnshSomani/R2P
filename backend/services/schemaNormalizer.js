/**
 * Normalizes a URL string by ensuring a valid http/https scheme if a domain is present.
 * Returns empty string if input is blank or invalid.
 */
function normalizeUrl(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

function cleanStr(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function cleanStrArray(arr) {
  if (!Array.isArray(arr)) return [];
  const seen = new Set();
  const result = [];
  for (const item of arr) {
    const val = cleanStr(item);
    if (val && !seen.has(val.toLowerCase())) {
      seen.add(val.toLowerCase());
      result.push(val);
    }
  }
  return result;
}

/**
 * Ensures the extracted portfolio object conforms strictly to the expected schema
 * with no null/undefined fields or empty placeholder items.
 */
export function normalizePortfolioData(raw) {
  const data = raw && typeof raw === 'object' ? raw : {};
  const contact = data.contact && typeof data.contact === 'object' ? data.contact : {};

  const education = Array.isArray(data.education)
    ? data.education
        .map((edu) => ({
          institution: cleanStr(edu?.institution),
          degree: cleanStr(edu?.degree),
          dates: cleanStr(edu?.dates),
          gpa: cleanStr(edu?.gpa),
        }))
        .filter((edu) => edu.institution || edu.degree)
    : [];

  const experience = Array.isArray(data.experience)
    ? data.experience
        .map((exp) => ({
          role: cleanStr(exp?.role),
          company: cleanStr(exp?.company),
          duration: cleanStr(exp?.duration),
          highlights: cleanStrArray(exp?.highlights),
        }))
        .filter((exp) => exp.role || exp.company || exp.highlights.length > 0)
    : [];

  const skills = Array.isArray(data.skills)
    ? data.skills
        .map((group) => {
          if (typeof group === 'string') {
            return { category: 'Technical Skills', items: [group.trim()].filter(Boolean) };
          }
          return {
            category: cleanStr(group?.category) || 'Skills',
            items: cleanStrArray(group?.items),
          };
        })
        .filter((group) => group.items.length > 0)
    : [];

  const projects = Array.isArray(data.projects)
    ? data.projects
        .map((proj) => ({
          title: cleanStr(proj?.title),
          description: cleanStr(proj?.description),
          techStack: cleanStrArray(proj?.techStack),
          liveUrl: normalizeUrl(proj?.liveUrl),
          repoUrl: normalizeUrl(proj?.repoUrl),
        }))
        .filter((proj) => proj.title || proj.description)
    : [];

  const certifications_and_achievements = Array.isArray(data.certifications_and_achievements)
    ? data.certifications_and_achievements
        .map((cert) => ({
          title: cleanStr(cert?.title),
          issuer: cleanStr(cert?.issuer),
          date: cleanStr(cert?.date),
          url: normalizeUrl(cert?.url),
        }))
        .filter((cert) => cert.title)
    : [];

  return {
    name: cleanStr(data.name) || 'Portfolio',
    headline: cleanStr(data.headline),
    about: cleanStr(data.about),
    contact: {
      email: cleanStr(contact.email),
      phone: cleanStr(contact.phone),
      location: cleanStr(contact.location),
      github: normalizeUrl(contact.github),
      linkedin: normalizeUrl(contact.linkedin),
      website: normalizeUrl(contact.website),
    },
    education,
    experience,
    skills,
    projects,
    certifications_and_achievements,
  };
}
