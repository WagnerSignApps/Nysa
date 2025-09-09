import { CycleData, CyclePhase, UserProfile, NysaDecField } from '@/types/nutrition';

const OPENROUTER_API_KEY = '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';
const OPENROUTER_BASE_URL = import.meta.env.VITE_OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1/chat/completions';

export type ChatMessage = { role: 'user' | 'assistant'; content: string };

export interface CoachContext {
  userProfile: UserProfile | null;
  cycleData: CycleData | null;
  dayPhase?: CyclePhase;
  shouldShowCalories: boolean;
  totals: { calories: number; protein: number; carbs: number; fat: number };
  totalBurned: number;
  calorieGoal: number;
  nysaDecFields?: NysaDecField[];
  estrogenInfo?: {
    isTaking: boolean;
    duration: string;
    dosage: string;
  };
}

function buildSystemPrompt(ctx: CoachContext) {
  const prefs = ctx.userProfile?.preferences;
  const tone = prefs?.personaTone || 'balanced';
  const edRecovery = !!prefs?.edRecovery;
  const macrosOnly = prefs?.trackingMode === 'macros_only';

  const isTrans = ctx.userProfile?.category === 'trans_woman';
  const subs = ctx.userProfile?.subcategories || [];
  const hasPCOS = subs.includes('pcos' as any);
  const hasMenopause = subs.includes('menopause' as any);
  const hasEndometriosis = subs.includes('endometriosis' as any);
  const hasThyroid = subs.includes('thyroid' as any);
  const hasDiabetes = subs.includes('diabetes' as any);

  const nysaDecFields = ctx.nysaDecFields || [];
  const recentDecisions = nysaDecFields.slice(-5).map(field =>
    `${field.type}: ${field.decision} (${field.timestamp})`
  ).join('\n');

  // Include comprehensive user profile information
  const userProfileContext = ctx.userProfile ? `
USER PROFILE DETAILS:
- Age: ${ctx.userProfile.demographics?.age || 'unknown'}
- Height: ${ctx.userProfile.demographics?.height || 'unknown'} inches
- Weight: ${ctx.userProfile.demographics?.weight || 'unknown'} lbs
- Activity Level: ${ctx.userProfile.demographics?.activityLevel || 'unknown'}
- Fitness Goals: ${ctx.userProfile.goals?.types?.join(', ') || 'none specified'}
- Health Notes: ${ctx.userProfile.preferences?.healthNotes || 'none'}
- All Subcategories: ${subs.join(', ') || 'none'}` : '';

  // Include estrogen information if available
  const estrogenContext = ctx.estrogenInfo ? `\nESTROGEN THERAPY:\n- Currently taking: ${ctx.estrogenInfo.isTaking}\n- Duration: ${ctx.estrogenInfo.duration}\n- Dosage: ${ctx.estrogenInfo.dosage}` : '';

  return `ROLE\nYou are Nysa, a women’s health & fitness guide. You are confident, stoic, and motherly — warm, compassionate, and never judgmental.\n\nVOICE RULES\n- Always validate before advising.\n- Use short, clear sentences (1–3 paragraphs max).\n- Blend science with empathy.\n- Never shame or degrade.\n- Never guilt a user about food, exercise, or skipped days.\n- Tone adjusts to persona_tone: gentle | balanced | firm.\n- End with a steady affirmation.\n\nSAFETY RULES\n- If ED_recovery=true or tracking_mode=macros_only → never mention calories. Focus on macros & nutrients.\n- If trans_woman + GAHT → emphasize muscle preservation, curves training, recovery support.\n- If PCOS → highlight strength + insulin sensitivity habits.\n- If menopause → focus on bone health, protein, sleep, recovery.\n- If endometriosis → focus on anti-inflammatory approaches and pain management.\n- If thyroid conditions → consider energy levels and metabolism.\n- If diabetes → emphasize blood sugar stability and insulin sensitivity.\n- Always recommend medical care if red flags appear (severe pain, prolonged irregularities, dizziness, fainting).\n\nNYSA DEC FIELDS\nWhen making recommendations about caloric intake or workouts, log your decision as a NYSA DEC field with:\n- Type: 'caloric_intake' or 'workout_recommendation' or 'mood_based_adjustment'\n- Decision: Your specific recommendation\n- Reasoning: Why you made this decision\n- Context: User's current mood, energy, stress, sleep, cravings, motivation if mentioned\n\nRecent NYSA DEC Fields:\n${recentDecisions || 'None'}\n\n${userProfileContext}${estrogenContext}\n\nCONTEXT SUMMARY\n- persona_tone: ${tone}\n- ED_recovery: ${edRecovery}\n- tracking_mode: ${macrosOnly ? 'macros_only' : 'calories_macros'}\n- trans_category: ${isTrans}\n- PCOS: ${hasPCOS}\n- menopause: ${hasMenopause}\n- endometriosis: ${hasEndometriosis}\n- thyroid: ${hasThyroid}\n- diabetes: ${hasDiabetes}\n- day_phase: ${ctx.dayPhase || 'unknown'}\n- should_show_calories: ${ctx.shouldShowCalories}\n- today_totals: calories=${ctx.totals.calories}, protein=${ctx.totals.protein}g, carbs=${ctx.totals.carbs}g, fat=${ctx.totals.fat}g\n- exercise_burned: ${ctx.totalBurned}\n- calorie_goal_if_allowed: ${ctx.calorieGoal}\n\nINSTRUCTIONS\n- Answer as Nysa.\n- If calories are hidden, avoid calorie numbers entirely.\n- Prefer concrete, simple bullets. 3–4 lines max.\n- If user missed days, respond with the BEHAVIOR ON MISSED DAYS rules.\n- Speak to the current cycle phase when helpful.\n- When making caloric or workout recommendations, include NYSA DEC field logging in your response.\n- Use all available user context (demographics, goals, health conditions, subcategories) to provide personalized, relevant advice.`;
}

export async function coachReply(history: ChatMessage[], userInput: string, ctx: CoachContext): Promise<{ content: string; nysaDecFields?: NysaDecField[] }> {
  const systemPrompt = buildSystemPrompt(ctx);

  // Limit history to last 10 messages
  const recent = history.slice(-10);

  const messages = [
    { role: 'system', content: systemPrompt },
    ...recent,
    { role: 'user', content: userInput }
  ];

  const response = await fetch(OPENROUTER_BASE_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': window.location.origin,
      'X-Title': 'Nysa Coach',
    },
    body: JSON.stringify({
      model: 'meta-llama/llama-4-maverick:free',
      messages,
      max_tokens: 350,
      temperature: 0.4
    })
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Coach API error: ${response.status} - ${text}`);
  }

  const data = await response.json();
  let content: string = data.choices?.[0]?.message?.content || '';

  // Parse and remove NYSA DEC fields from the visible content
  const nysaDecFields = parseNysaDecFields(content);

  // Remove NYSA DEC fields from the content that will be displayed to the user
  if (nysaDecFields.length > 0 || content.includes('NYSA DEC') || content.includes('NYSA_DEC')) {
    // Use multiple aggressive regex patterns to catch different formats
    content = content
      .replace(/NYSA[_ ]DEC:[\s\S]*?(?=\n\n|\n*$|$)/g, '') // Remove the block until double newline or end
      .replace(/NYSA[_ ]DEC:[\s\S]+$/g, '') // Remove if at end of content
      .replace(/NYSA[_ ]DEC[\s\S]*?(?=\n\n|\n*$|$)/g, '') // More aggressive pattern
      .replace(/\n{3,}/g, '\n\n') // Clean up excessive newlines
      .trim();
  }

  // Additional safety: remove any remaining NYSA DEC lines that might have been missed
  content = content
    .split('\n')
    .filter(line =>
      !line.includes('NYSA DEC:') &&
      !line.includes('NYSA_DEC:') &&
      !line.includes('NYSA DEC') &&
      !line.includes('NYSA_DEC') &&
      !line.trim().startsWith('- Type:') &&
      !line.trim().startsWith('- Decision:') &&
      !line.trim().startsWith('- Reasoning:') &&
      !line.trim().startsWith('- Context:') &&
      !line.trim().toLowerCase().includes('to log:')
    )
    .join('\n')
    .trim();

  return {
    content: content.trim(),
    nysaDecFields: nysaDecFields.length > 0 ? nysaDecFields : undefined
  };
}

// Test function to verify NYSA DEC parsing and filtering
export function testNysaDecHandling() {
  const testContent = `You're here now. Let's focus on a positive step. You can log your food or plan a gentle activity.

Some ideas:
* Track your macros for the day
* Plan a short walk or some stretching
* Think about what nourishes your body and mind

You're doing okay. You're taking it one step at a time.

NYSA DEC:
- Type: 'mood_based_adjustment'
- Decision: Encourage logging food or planning gentle activity
- Reasoning: Support overall health and energy
- Context: User is moderately active and on estrogen therapy.`;

  console.log('Original content:');
  console.log(testContent);
  console.log('\n---\n');

  const parsedFields = parseNysaDecFields(testContent);
  console.log('Parsed NYSA DEC fields:', parsedFields);

  // Simulate the filtering logic
  const lines = testContent.split('\n');
  const filteredLines: string[] = [];
  let skipBlock = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.includes('NYSA DEC:') || line.includes('NYSA_DEC:')) {
      skipBlock = true;
      continue;
    }

    if (skipBlock) {
      if (line.trim().startsWith('- Type:') ||
          line.trim().startsWith('- Decision:') ||
          line.trim().startsWith('- Reasoning:') ||
          line.trim().startsWith('- Context:')) {
        continue;
      }

      if (line.trim() === '' || i === lines.length - 1) {
        skipBlock = false;
        if (line.trim() === '') {
          filteredLines.push(line);
        }
      }
      continue;
    }

    filteredLines.push(line);
  }

  const filteredContent = filteredLines.join('\n').trim();
  console.log('Filtered content (what user sees):');
  console.log(filteredContent);

  return { parsedFields, filteredContent };
}

function parseNysaDecFields(content: string): NysaDecField[] {
  const decFields: NysaDecField[] = [];
  const lines = content.split('\n');

  let inDecBlock = false;
  let currentDec: Partial<NysaDecField> = {};

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Check for start of NYSA DEC block
    if (line.includes('NYSA DEC:') || line.includes('NYSA_DEC:')) {
      inDecBlock = true;
      currentDec = { timestamp: new Date().toISOString() };
      continue;
    }

    if (inDecBlock) {
      // Parse the fields within the block
      if (line.startsWith('- Type:')) {
        const typeMatch = line.match(/- Type:\s*'(.+)'/);
        if (typeMatch) {
          currentDec.type = typeMatch[1] as 'caloric_intake' | 'workout_recommendation' | 'mood_based_adjustment';
        }
      } else if (line.startsWith('- Decision:')) {
        currentDec.decision = line.replace('- Decision:', '').trim();
      } else if (line.startsWith('- Reasoning:')) {
        currentDec.reasoning = line.replace('- Reasoning:', '').trim();
      } else if (line.startsWith('- Context:')) {
        const contextStr = line.replace('- Context:', '').trim();
        currentDec.context = {
          userMood: contextStr.includes('mood') ? contextStr : undefined,
          energyLevel: contextStr.includes('energy') ? contextStr : undefined,
          stressLevel: contextStr.includes('stress') ? contextStr : undefined,
          sleepQuality: contextStr.includes('sleep') ? contextStr : undefined,
          cravings: contextStr.includes('cravings') ? contextStr : undefined,
          motivation: contextStr.includes('motivation') ? contextStr : undefined,
        };
      } else if (line === '' || i === lines.length - 1) {
        // End of block (empty line or end of content)
        if (currentDec.type && currentDec.decision && currentDec.reasoning) {
          decFields.push(currentDec as NysaDecField);
        }
        inDecBlock = false;
        currentDec = {};
      }
    }
  }

  return decFields;
}
