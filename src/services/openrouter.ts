import { NutritionData } from '@/types/nutrition';

const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;
const OPENROUTER_BASE_URL = import.meta.env.VITE_OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1/chat/completions';

export async function analyzeFoodImage(imageBase64: string): Promise<NutritionData> {
  try {
    console.log('Analyzing food with OpenRouter API...');
    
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
                text: 'Analyze this food image and provide detailed nutritional information. Return ONLY a JSON object with these exact fields: calories (number), protein (grams), carbs (grams), fat (grams), fiber (grams), sugar (grams), sodium (mg), foodName (string), confidence (0-1). Be accurate and realistic with portion sizes. Example: {"calories": 350, "protein": 25, "carbs": 45, "fat": 12, "fiber": 8, "sugar": 15, "sodium": 450, "foodName": "Grilled Chicken Salad", "confidence": 0.92}'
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
        temperature: 0.1
      })
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('API Error:', response.status, errorData);
      throw new Error(`API Error: ${response.status} - ${errorData}`);
    }

    const data = await response.json();
    console.log('API Response:', data);
    
    const content = data.choices[0]?.message?.content;
    
    if (!content) {
      throw new Error('No response content from API');
    }

    // Parse JSON response - look for JSON object in the response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error('Invalid response format:', content);
      throw new Error('Invalid response format from API');
    }

    const nutritionData = JSON.parse(jsonMatch[0]);
    console.log('Parsed nutrition data:', nutritionData);
    
    // Ensure all required fields are present with proper types
    return {
      calories: Number(nutritionData.calories) || 0,
      protein: Number(nutritionData.protein) || 0,
      carbs: Number(nutritionData.carbs) || 0,
      fat: Number(nutritionData.fat) || 0,
      fiber: Number(nutritionData.fiber) || 0,
      sugar: Number(nutritionData.sugar) || 0,
      sodium: Number(nutritionData.sodium) || 0,
      foodName: String(nutritionData.foodName) || 'Unknown Food',
      confidence: Number(nutritionData.confidence) || 0.5
    };
  } catch (error) {
    console.error('Error analyzing food:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to analyze food image');
  }
}