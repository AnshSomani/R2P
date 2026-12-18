import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import { normalizePortfolioData } from './schemaNormalizer.js';
import { validateDesignConfig } from './designConfigValidator.js';

const DESIGN_CONFIG_SCHEMA = {
  type: SchemaType.OBJECT,
  properties: {
    themeMode: { type: SchemaType.STRING, description: 'Must be "dark" or "light"' },
    accentColor: { type: SchemaType.STRING, description: 'High-contrast 6-digit hex color like #6366f1' },
    layoutStyle: {
      type: SchemaType.STRING,
      description:
        'Must be one of the 15 supported layouts: "ansh-signature", "modern-dark", "minimal-clean", "developer-split", "bento-grid", "navy-teal", "monochrome-minimal", "terminal-cli", "editorial-magazine", "cyberpunk-neon", "nordic-slate", "warm-paper", "glass-aurora", "brutalist-bold", "corporate-executive"',
    },
    layoutEngine: {
      type: SchemaType.STRING,
      description:
        'Must be one of the 8 layout engines: "classic-top", "sidebar-fixed", "split-hero", "bento-grid", "terminal-cli", "editorial", "brutalist", "ansh-signature"',
    },
    fontPairing: {
      type: SchemaType.STRING,
      description: 'Must be one of: "inter-mono", "sora-inter", "spacegrotesk-inter", "serif-inter", "mono-terminal"',
    },
    heroTagline: {
      type: SchemaType.STRING,
      description: 'Short, crisp tagline grounded in the candidate resume (max 90 chars)',
    },
    inspirationSource: {
      type: SchemaType.STRING,
      description: 'Exact name of the inspiration template',
    },
  },
  required: ['themeMode', 'accentColor', 'layoutStyle', 'layoutEngine', 'fontPairing', 'heroTagline', 'inspirationSource'],
};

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
          url: { type: SchemaType.STRING },
        },
        required: ['title', 'issuer', 'date', 'url'],
      },
    },
    designConfig: DESIGN_CONFIG_SCHEMA,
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
    'designConfig',
  ],
};

function parseGeminiJson(rawText) {
  const cleaned = (rawText || '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

const GEMINI_MODELS = ['gemini-3.1-flash-lite-preview', 'gemini-3-flash-preview', 'gemini-flash-lite-latest'];
const TOTAL_AI_BUDGET_MS = 18000;
const PER_MODEL_CAP_MS = 6000;

async function generateWithModelFallback(
  genAI,
  prompt,
  schema,
  temperature = 0.15,
  { signal, models = GEMINI_MODELS } = {}
) {
  const deadline = Date.now() + TOTAL_AI_BUDGET_MS;
  let lastError = null;

  for (const modelName of models) {
    if (signal?.aborted) {
      const abortErr = new Error('Client disconnected; aborted remaining Gemini calls.');
      abortErr.name = 'AbortError';
      throw abortErr;
    }

    const remainingMs = deadline - Date.now();
    if (remainingMs <= 0) {
      break;
    }

    const attemptTimeoutMs = Math.min(PER_MODEL_CAP_MS, remainingMs);
    const attemptController = new AbortController();
    let timedOut = false;

    const onParentAbort = () => attemptController.abort();
    if (signal) {
      signal.addEventListener('abort', onParentAbort, { once: true });
    }

    let timerId = null;
    const timeoutPromise = new Promise((_, reject) => {
      timerId = setTimeout(() => {
        timedOut = true;
        attemptController.abort();
        const timeoutErr = new Error(`Gemini model ${modelName} timed out after ${attemptTimeoutMs}ms.`);
        timeoutErr.isTimeout = true;
        reject(timeoutErr);
      }, attemptTimeoutMs);
    });

    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: schema,
          temperature,
        },
      });
      const result = await Promise.race([
        model.generateContent(prompt, {
          timeout: attemptTimeoutMs,
          signal: attemptController.signal,
        }),
        timeoutPromise,
      ]);
      return { text: result.response.text(), modelUsed: modelName };
    } catch (err) {
      if (signal?.aborted && !timedOut) {
        const abortErr = new Error('Client disconnected; aborted remaining Gemini calls.');
        abortErr.name = 'AbortError';
        throw abortErr;
      }
      if (timedOut) {
        const timeoutErr = new Error(`Gemini model ${modelName} timed out after ${attemptTimeoutMs}ms.`);
        timeoutErr.isTimeout = true;
        lastError = timeoutErr;
      } else {
        lastError = err;
      }
    } finally {
      if (timerId) clearTimeout(timerId);
      if (signal) signal.removeEventListener('abort', onParentAbort);
    }
  }

  if (!lastError) {
    const budgetErr = new Error('Gemini AI request budget (18000ms) exhausted.');
    budgetErr.isTimeout = true;
    throw budgetErr;
  }
  throw lastError;
}

/**
 * Extracts structured portfolio JSON + safe AI designConfig from resume text using Gemini.
 */
export async function extractWithGemini(resumeText, apiKey, inspirationTemplate = null, options = {}) {
  const genAI = new GoogleGenerativeAI(apiKey);

  const templateCueText = inspirationTemplate
    ? `DESIGN INSPIRATION TEMPLATE METADATA (use ONLY as aesthetic cues for designConfig):
- Name: ${inspirationTemplate.name}
- Description: ${inspirationTemplate.description}
- Suggested Mood: ${inspirationTemplate.styleCues?.mood || 'modern developer'}
- Suggested Theme: ${inspirationTemplate.styleCues?.themeMode || 'dark'}
- Suggested Layout: ${inspirationTemplate.styleCues?.layoutStyle || 'modern-dark'}
- Suggested Accent: ${inspirationTemplate.styleCues?.accentColor || '#6366f1'}`
    : `DESIGN INSPIRATION: Clean, modern developer portfolio.`;

  const prompt = `You are a precise resume parser and UI design director. Extract structured portfolio information from the resume text below, and generate a cohesive designConfig inspired by the template metadata.

STRICT RULES:
1. Only extract facts explicitly present in the resume text. NEVER invent, assume, or hallucinate any detail, metric, link, date, or skill.
2. If a field or section is not present in the resume, return an empty string "" for string fields or an empty array [] for list fields.
3. For "headline", use the candidate's stated title/role if present, or a concise factual role derived from their primary experience.
4. For "about", extract their summary/objective if present, or write a concise 2-sentence factual summary based strictly on the resume.
5. If an "[EMBEDDED HYPERLINKS FOUND IN PDF]" block is present, map those real extracted URLs accurately to contact.email (from mailto:), contact.github, contact.linkedin, contact.website, projects[].repoUrl, projects[].liveUrl, and certifications_and_achievements[].url based on URL path/domain context.
6. For "designConfig", pick a high-contrast hex accentColor, themeMode ("dark" or "light"), layoutStyle ("modern-dark", "minimal-clean", "developer-split", or "bento-grid"), fontPairing ("inter-mono", "sora-inter", or "spacegrotesk-inter"), a factual heroTagline (max 80 chars), and set inspirationSource to "${inspirationTemplate?.name || 'Modern Dark'}".

${templateCueText}

RESUME TEXT:
"""
${resumeText}
"""`;

  const { text, modelUsed } = await generateWithModelFallback(genAI, prompt, RESUME_SCHEMA, 0.15, options);
  const parsed = parseGeminiJson(text);
  const data = normalizePortfolioData(parsed);
  const designConfig = validateDesignConfig(parsed.designConfig, inspirationTemplate, data.headline);

  return { data, designConfig, modelUsed };
}

/**
 * Generates only a fresh designConfig inspired by a template for already-parsed resume data.
 */
export async function generateDesignInspirationWithGemini(data, inspirationTemplate, apiKey, options = {}) {
  const genAI = new GoogleGenerativeAI(apiKey);

  const prompt = `Generate a safe, high-contrast portfolio designConfig for ${data?.name || 'this developer'} (${data?.headline || 'Software Engineer'}) inspired by:
- Template Name: ${inspirationTemplate.name}
- Description: ${inspirationTemplate.description}
- Mood: ${inspirationTemplate.styleCues?.mood || 'modern'}
- Preferred Theme: ${inspirationTemplate.styleCues?.themeMode || 'dark'}
- Preferred Layout: ${inspirationTemplate.styleCues?.layoutStyle || 'modern-dark'}
- Preferred Accent: ${inspirationTemplate.styleCues?.accentColor || '#6366f1'}

Return valid values for themeMode ("dark"|"light"), accentColor (6-digit hex), layoutStyle ("modern-dark"|"minimal-clean"|"developer-split"|"bento-grid"), fontPairing ("inter-mono"|"sora-inter"|"spacegrotesk-inter"), heroTagline (short factual tagline), and inspirationSource ("${inspirationTemplate.name}").`;

  const { text } = await generateWithModelFallback(genAI, prompt, DESIGN_CONFIG_SCHEMA, 0.4, options);
  const parsed = parseGeminiJson(text);
  return validateDesignConfig(parsed, inspirationTemplate, data?.headline);
}

export { generateWithModelFallback, TOTAL_AI_BUDGET_MS, PER_MODEL_CAP_MS };
