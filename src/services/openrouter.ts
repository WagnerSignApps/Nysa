import { NutritionData } from '@/types/nutrition';

const OPENROUTER_API_KEY = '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';
const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1/chat/completions';

export async function analyzeFoodImage(imageBase64: string): Promise<NutritionData> {
  try {
    const response = await fetch(OPENROUTER_BASE_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': window.location.origin,
        'X-Title': 'Calore App',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash-preview:free',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Analyze this food image and provide detailed nutritional information. Return ONLY a JSON object with these exact fields: calories (number), protein (grams), carbs (grams), fat (grams), fiber (grams), sugar (grams), sodium (mg), foodName (string), confidence (0-1). Be accurate and realistic with portion sizes.'
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/jpeg;base64,${imageBase64}`
                }
              }
            ]
          }
        ],
        max_tokens: 500,
        temperature: 0.3
      })
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;
    
    if (!content) {
      throw new Error('No response content');
    }

    // Parse JSON response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Invalid response format');
    }

    const nutritionData = JSON.parse(jsonMatch[0]);
    
    // Ensure all required fields are present
    return {
      calories: nutritionData.calories || 0,
      protein: nutritionData.protein || 0,
      carbs: nutritionData.carbs || 0,
      fat: nutritionData.fat || 0,
      fiber: nutritionData.fiber || 0,
      sugar: nutritionData.sugar || 0,
      sodium: nutritionData.sodium || 0,
      foodName: nutritionData.foodName || 'Unknown Food',
      confidence: nutritionData.confidence || 0.5
    };
  } catch (error) {
    console.error('Error analyzing food:', error);
    throw new Error('Failed to analyze food image');
  }
}