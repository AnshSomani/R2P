import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import { normalizePortfolioData } from './schemaNormalizer.js';

const RESUME_SCHEMA = {
  type: SchemaType.OBJECT,
  properties: {
    name: { type: SchemaType.STRING, description: 'Full name of the candidate' },
    headline: {
      type: SchemaType.STRING,
      description: 'Concise professional title or role (e.g., Full Stack Developer)',
    },
    about: {
      type: SchemaType.STRING,
      description: 'Concise professional summary derived strictly from the resume',
    },
    contact: {
      type: SchemaType.OBJECT,
      properties: {
        email: { type: SchemaType.STRING },
        phone: { type: SchemaType.STRING },
        location: { type: SchemaType.STRING },
        github: { type: SchemaType.STRING },
        linkedin: { type: SchemaType.STRING },
        website: { type: SchemaType.STRING },
      },
      required: ['email', 'phone', 'location', 'github', 'linkedin', 'website'],
    },
    education: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          institution: { type: SchemaType.STRING },
          degree: { type: SchemaType.STRING },
          dates: { type: SchemaType.STRING },
          gpa: { type: SchemaType.STRING },
        },
        required: ['institution', 'degree', 'dates', 'gpa'],
      },
    },
    experience: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          role: { type: SchemaType.STRING },
          company: { type: SchemaType.STRING },
          duration: { type: SchemaType.STRING },
          highlights: {
            type: SchemaType.ARRAY,
            items: { type: SchemaType.STRING },
          },
        },
        required: ['role', 'company', 'duration', 'highlights'],
      },
    },
    skills: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          category: { type: SchemaType.STRING },
          items: {
            type: SchemaType.ARRAY,
            items: { type: SchemaType.STRING },
          },
        },
        required: ['category', 'items'],
      },
    },
    projects: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          title: { type: SchemaType.STRING },
          description: { type: SchemaType.STRING },
          techStack: {
            type: SchemaType.ARRAY,
            items: { type: SchemaType.STRING },
          },
          liveUrl: { type: SchemaType.STRING },
          repoUrl: { type: SchemaType.STRING },
        },
        required: ['title', 'description', 'techStack', 'liveUrl', 'repoUrl'],
      },
    },
    certifications_and_achievements: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          title: { type: SchemaType.STRING },
          issuer: { type: SchemaType.STRING },
          date: { type: SchemaType.STRING },
        },
        required: ['title', 'issuer', 'date'],
      },
    },
  },
  required: [
    'name',
    'headline',
    'about',
    'contact',
    'education',
    'experience',
    'skills',
    'projects',
    'certifications_and_achievements',
  ],
};

/**
 * Extracts structured portfolio JSON from resume text using Google Gemini 2.5 Flash.
 * @param {string} resumeText
 * @param {string} apiKey
 */
export async function extractWithGemini(resumeText, apiKey) {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: 'gemini-3.5-flash-lite',
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: RESUME_SCHEMA,
      temperature: 0.1,
    },
  });

  const prompt = `You are a precise resume parser. Extract structured portfolio information from the resume text below.

STRICT RULES:
1. Only extract facts explicitly present in the resume text. NEVER invent, assume, or hallucinate any detail, metric, link, date, or skill.
2. If a field or section is not present in the resume, return an empty string "" for string fields or an empty array [] for list fields.
3. For "headline", use the candidate's stated title/role if present, or a concise factual role derived from their primary experience (e.g., "Full Stack Developer").
4. For "about", extract their summary/objective if present, or write a concise 2-sentence factual summary based strictly on the resume.
5. Preserve bullet highlights faithfully without fabricating numbers.

RESUME TEXT:
"""
${resumeText}
"""`;

  const result = await model.generateContent(prompt);
  const rawText = result.response.text() || '';
  const cleanedJson = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const parsed = JSON.parse(cleanedJson);
  return normalizePortfolioData(parsed);
}
