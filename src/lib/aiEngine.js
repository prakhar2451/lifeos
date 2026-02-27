/**
 * AI-Powered Adaptive Engine — Google Gemini (FREE)
 *
 * Uses Google Gemini 2.0 Flash (free tier: 15 RPM, 1M tokens/day)
 * to dynamically generate personalized schedules, checklists, milestones,
 * and tips based on granular user inputs.
 *
 * Context control strategy:
 * 1. System instruction defines STRICT output schema + domain constraints
 * 2. Base track config provided as "seed data" (ground truth)
 * 3. JSON output enforced via responseMimeType
 * 4. Temperature = 0.3 (low creativity, high reliability)
 * 5. Results cached by parameter hash (24h TTL)
 * 6. Falls back to static track config if API fails or key missing
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

// ─── Gemini Client ───
const getClient = () => {
  const apiKey = localStorage.getItem('gemini-api-key') || import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenerativeAI(apiKey);
};

// ─── Cache Layer ───
const CACHE_KEY = 'ai-config-cache';

function getCacheKey(params) {
  const normalized = {
    role: params.role,
    subGoal: params.subGoal,
    track: params.track,
    discipline: params.discipline,
    experience: params.experience,
    workHours: params.workHours,
    wakeTime: params.wakeTime,
    sleepTime: params.sleepTime,
    cheatDays: params.cheatDays,
    sprintDays: params.sprintDays,
    goal: (params.goal || '').trim().toLowerCase().slice(0, 100),
  };
  return btoa(JSON.stringify(normalized));
}

function getFromCache(key) {
  try {
    const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
    const entry = cache[key];
    if (!entry) return null;
    if (Date.now() - entry.timestamp > 24 * 60 * 60 * 1000) return null;
    return entry.data;
  } catch { return null; }
}

function saveToCache(key, data) {
  try {
    const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
    const keys = Object.keys(cache);
    if (keys.length > 10) {
      const oldest = keys.sort((a, b) => cache[a].timestamp - cache[b].timestamp)[0];
      delete cache[oldest];
    }
    cache[key] = { data, timestamp: Date.now() };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch { /* ignore */ }
}

// ─── System Instruction: The Context Control Layer ───
const SYSTEM_INSTRUCTION = `You are a precision life-planning AI for the "Recurse" productivity app.

YOUR ROLE: Generate a PERSONALIZED daily routine configuration based on the user's EXACT parameters.
You must return ONLY valid JSON matching the schema below. No commentary, no markdown, no code fences.

STRICT RULES (violation = failure):
1. ALL times must fall between the user's wakeTime and sleepTime. Never schedule anything outside these bounds.
2. Schedule blocks must NOT overlap. Each block must have realistic duration.
3. Durations must sum to roughly the user's workHours (productive hours), with breaks filling remaining time.
4. Categories must ONLY use these values: health, dsa, project, learning, cs, interview, reading, review, break, sleep, work, fitness, mindset, custom, practice, current_affairs, writing, networking, marketing
5. Discipline level (1-5) CHANGES EVERYTHING:
   - Level 1: Relaxed pace. Fewer items (3-4 checklist). Generous breaks. Gentle milestones. Encouraging tips. Include "buffer" blocks. Max 5-6 schedule blocks.
   - Level 2: Easy pace. 4-5 checklist items. Regular breaks. Achievable milestones.
   - Level 3: Moderate intensity. 5-6 checklist items. Balanced schedule. Steady milestones.
   - Level 4: High intensity. 6-7 checklist items. Longer focus blocks. Aggressive milestones. Fewer breaks.
   - Level 5: EXTREME intensity. 7-8 checklist items. Maximum focus blocks. Very aggressive milestones. Minimal breaks. No cushion time. 75-Hard mentality.
6. Experience level changes CONTENT depth:
   - beginner: Foundation content, guided steps, basic resources, longer timelines for milestones
   - intermediate: Applied content, mix of theory and practice, moderate timelines
   - advanced: Advanced optimization, skip basics, cutting-edge resources, compressed timelines
7. Milestones must have realistic "day" values within the user's sprintDays. Spread them evenly.
8. Resources must be REAL, well-known, and relevant to the specific track/goal. No made-up titles.
9. Each checklist item must have a unique "id" (lowercase_snake_case), a "label", and a "category" from the allowed list.
10. Tips must be actionable, specific to the user's track, and reference real techniques/methods.

OUTPUT SCHEMA (JSON):
{
  "schedule": [
    { "time": "HH:MM-HH:MM", "label": "Activity Name", "category": "category_id", "duration": minutes_int }
  ],
  "checklist": [
    { "id": "unique_id", "label": "Task description", "category": "category_id" }
  ],
  "milestones": [
    { "day": day_number, "label": "Milestone description" }
  ],
  "resources": [
    { "type": "book|website|youtube|app", "title": "Real Resource Name", "url": "optional_real_url" }
  ],
  "dailyTip": "One actionable tip for today",
  "weeklyFocus": "What to prioritize this week",
  "intensityLabel": "A 2-3 word label for this intensity level, e.g. 'Monk Mode' or 'Easy Start'"
}`;

// ─── Build the User Prompt ───
function buildUserPrompt(params, baseConfig) {
  const {
    role, subGoal, track, discipline, experience, goal,
    workHours, wakeTime, sleepTime, cheatDays, sprintDays,
    roleLabel, subGoalLabel, trackLabel,
  } = params;

  const seedContext = baseConfig ? `
SEED DATA (base template — use as starting point, then ADAPT based on parameters):
Schedule seed: ${JSON.stringify(baseConfig.schedule || [])}
Checklist seed: ${JSON.stringify(baseConfig.checklist || [])}
Milestones seed: ${JSON.stringify(baseConfig.milestones || [])}
Resources seed: ${JSON.stringify(baseConfig.resources || [])}
` : '';

  return `Generate a personalized daily routine config for this user:

ROLE: ${roleLabel || role}
SUB-GOAL: ${subGoalLabel || subGoal}
TRACK: ${trackLabel || track}
GOAL: "${goal || 'Master this track systematically'}"

PARAMETERS:
- Discipline Level: ${discipline}/5 ${discipline <= 2 ? '(KEEP IT EASY — fewer tasks, more breaks)' : discipline >= 4 ? '(HIGH INTENSITY — pack the schedule, aggressive goals)' : '(BALANCED)'}
- Experience: ${experience}
- Productive Hours/Day: ${workHours}h
- Wake Time: ${wakeTime}
- Sleep Time: ${sleepTime}
- Cheat Days/Week: ${cheatDays} ${cheatDays === 0 ? '(NO breaks — adjust milestones accordingly)' : ''}
- Sprint Length: ${sprintDays} days

${seedContext}

Now generate a FULLY personalized config adapted to ALL these parameters. The discipline level MUST visibly change the number of items, the intensity of each block, and the milestone aggressiveness. Return ONLY the JSON object.`;
}

// ─── Main Generation Function ───
export async function generatePersonalizedConfig(params, baseConfig) {
  // 1. Check cache first
  const cacheKey = getCacheKey(params);
  const cached = getFromCache(cacheKey);
  if (cached) {
    console.log('[AI Engine] Cache hit — returning cached config');
    return { ...cached, fromCache: true };
  }

  // 2. Check for Gemini client
  const genAI = getClient();
  if (!genAI) {
    console.warn('[AI Engine] No API key — falling back to static config');
    return { ...baseConfig, fallback: true, errorType: 'no_key' };
  }

  // 3. Call Gemini with retry
  const MAX_RETRIES = 2;
  let lastError = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      if (attempt > 0) {
        console.log(`[AI Engine] Retry attempt ${attempt}/${MAX_RETRIES}...`);
        await new Promise(r => setTimeout(r, 1000 * Math.pow(2, attempt)));
      }

      console.log('[AI Engine] Generating personalized config via Gemini...');

      const model = genAI.getGenerativeModel({
        model: 'gemini-2.0-flash',
        systemInstruction: SYSTEM_INSTRUCTION,
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 2048,
          responseMimeType: 'application/json',
        },
      });

      const result = await model.generateContent(buildUserPrompt(params, baseConfig));
      const content = result.response.text();

      if (!content) throw new Error('Empty response from Gemini');

      const parsed = JSON.parse(content);
      const validated = validateAndSanitize(parsed, baseConfig);

      saveToCache(cacheKey, validated);
      console.log('[AI Engine] Successfully generated personalized config');
      return { ...validated, aiGenerated: true };

    } catch (error) {
      lastError = error;
      const msg = error?.message || '';

      // Don't retry on quota/auth errors
      if (msg.includes('429') || msg.includes('quota') || msg.includes('RESOURCE_EXHAUSTED')) {
        console.error('[AI Engine] Quota exceeded — wait a minute or check your Gemini usage');
        return {
          ...baseConfig,
          fallback: true,
          errorType: 'quota',
          error: 'Gemini free tier rate limit hit. Wait 1 minute and try again.',
        };
      }
      if (msg.includes('401') || msg.includes('403') || msg.includes('API_KEY_INVALID')) {
        console.error('[AI Engine] Invalid API key');
        return {
          ...baseConfig,
          fallback: true,
          errorType: 'auth',
          error: 'Invalid Gemini API key. Get a free one at aistudio.google.com/apikey',
        };
      }

      console.warn(`[AI Engine] Attempt ${attempt + 1} failed:`, error.message);
    }
  }

  // All retries exhausted
  console.error('[AI Engine] All retries failed:', lastError?.message);
  return {
    ...baseConfig,
    fallback: true,
    errorType: 'network',
    error: lastError?.message || 'AI generation failed — using curated template instead.',
  };
}

// ─── Post-Generation Validation ───
const VALID_CATEGORIES = new Set([
  'health', 'dsa', 'project', 'learning', 'cs', 'interview', 'reading',
  'review', 'break', 'sleep', 'work', 'fitness', 'mindset', 'custom',
  'practice', 'current_affairs', 'writing', 'networking', 'marketing',
]);

const VALID_RESOURCE_TYPES = new Set(['book', 'website', 'youtube', 'app']);

function validateAndSanitize(output, fallback) {
  const result = {};

  if (Array.isArray(output.schedule) && output.schedule.length > 0) {
    result.schedule = output.schedule
      .filter(s => s.time && s.label)
      .map(s => ({
        time: String(s.time),
        label: String(s.label),
        category: VALID_CATEGORIES.has(s.category) ? s.category : 'custom',
        duration: Number(s.duration) || 60,
      }));
  } else {
    result.schedule = fallback?.schedule || [];
  }

  if (Array.isArray(output.checklist) && output.checklist.length > 0) {
    result.checklist = output.checklist
      .filter(c => c.id && c.label)
      .map(c => ({
        id: String(c.id).replace(/[^a-z0-9_]/g, '_'),
        label: String(c.label),
        category: VALID_CATEGORIES.has(c.category) ? c.category : 'custom',
      }));
  } else {
    result.checklist = fallback?.checklist || [];
  }

  if (Array.isArray(output.milestones) && output.milestones.length > 0) {
    result.milestones = output.milestones
      .filter(m => typeof m.day === 'number' && m.label)
      .map(m => ({
        day: Math.max(1, Math.round(m.day)),
        label: String(m.label),
      }));
  } else {
    result.milestones = fallback?.milestones || [];
  }

  if (Array.isArray(output.resources) && output.resources.length > 0) {
    result.resources = output.resources
      .filter(r => r.title)
      .map(r => ({
        type: VALID_RESOURCE_TYPES.has(r.type) ? r.type : 'website',
        title: String(r.title),
        ...(r.url ? { url: String(r.url) } : {}),
      }));
  } else {
    result.resources = fallback?.resources || [];
  }

  result.dailyTip = typeof output.dailyTip === 'string' ? output.dailyTip : '';
  result.weeklyFocus = typeof output.weeklyFocus === 'string' ? output.weeklyFocus : '';
  result.intensityLabel = typeof output.intensityLabel === 'string' ? output.intensityLabel : '';

  return result;
}

// ─── Utilities ───
export function isAIAvailable() {
  return !!(localStorage.getItem('gemini-api-key') || import.meta.env.VITE_GEMINI_API_KEY);
}

export function clearAICache() {
  localStorage.removeItem(CACHE_KEY);
}

export function setOpenAIKey(key) {
  // Renamed but kept for Settings compat — now sets Gemini key
  if (key?.trim()) {
    localStorage.setItem('gemini-api-key', key.trim());
  } else {
    localStorage.removeItem('gemini-api-key');
  }
  clearAICache();
}

export function getOpenAIKeyMasked() {
  const key = localStorage.getItem('gemini-api-key') || import.meta.env.VITE_GEMINI_API_KEY || '';
  if (!key) return '';
  return key.slice(0, 7) + '...' + key.slice(-4);
}
