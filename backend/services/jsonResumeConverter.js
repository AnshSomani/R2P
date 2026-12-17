/**
 * Converts normalized Resume2Portfolio data into the standard JSON Resume schema
 * (https://jsonresume.org/schema/) for compatibility with registry.jsonresume.org themes.
 */
export function toJsonResume(data) {
  const contact = data?.contact || {};
  const profiles = [];

  if (contact.github) {
    profiles.push({ network: 'GitHub', url: contact.github });
  }
  if (contact.linkedin) {
    profiles.push({ network: 'LinkedIn', url: contact.linkedin });
  }

  return {
    $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
    basics: {
      name: data?.name || '',
      label: data?.headline || '',
      email: contact.email || '',
      phone: contact.phone || '',
      url: contact.website || '',
      summary: data?.about || '',
      ...(contact.location ? { location: { address: contact.location } } : {}),
      ...(profiles.length > 0 ? { profiles } : {}),
    },
    work: (data?.experience || []).map((exp) => ({
      name: exp.company || '',
      position: exp.role || '',
      startDate: exp.duration || '',
      highlights: exp.highlights || [],
    })),
    education: (data?.education || []).map((edu) => ({
      institution: edu.institution || '',
      area: edu.degree || '',
      startDate: edu.dates || '',
      ...(edu.gpa ? { score: edu.gpa } : {}),
    })),
    skills: (data?.skills || []).map((group) => ({
      name: group.category || 'Skills',
      keywords: group.items || [],
    })),
    projects: (data?.projects || []).map((proj) => ({
      name: proj.title || '',
      description: proj.description || '',
      keywords: proj.techStack || [],
      ...(proj.liveUrl || proj.repoUrl ? { url: proj.liveUrl || proj.repoUrl } : {}),
    })),
    awards: (data?.certifications_and_achievements || []).map((cert) => ({
      title: cert.title || '',
      awarder: cert.issuer || '',
      date: cert.date || '',
    })),
  };
}
