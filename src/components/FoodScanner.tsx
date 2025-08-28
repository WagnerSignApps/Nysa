"use client";

import React, { useState, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Camera, RefreshCw, Upload } from 'lucide-react';
import { showSuccess, showError, showLoading } from '@/utils/toast';

interface NutritionData {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  sodium: number;
  foodName: string;
  confidence: number;
}

interface FoodScannerProps {
  onFoodDetected: (nutrition: NutritionData) => void;
}

const FoodScanner: React.FC<FoodScannerProps> = ({ onFoodDetected }) => {
  const webcamRef = useRef<Webcam>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [nutritionData, setNutritionData] = useState<NutritionData | null>(null);

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setCapturedImage(imageSrc);
      analyzeImage(imageSrc);
    }
  }, [webcamRef]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageSrc = e.target?.result as string;
        setCapturedImage(imageSrc);
        analyzeImage(imageSrc);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async (imageSrc: string) => {
    setIsScanning(true);
    const toastId = showLoading('Analyzing your food...');

    try {
      const base64Data = imageSrc.split(',')[1] || imageSrc;
      
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer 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',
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
                    url: `data:image/jpeg;base64,${base64Data}`
                  }
                }
              ]
            }
          ],
          max_tokens: 500
        })
      });

      if (!response.ok) {
        throw new Error('Failed to analyze image');
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content;
      
      const nutritionMatch = content.match(/\{[\s\S]*\}/);
      if (nutritionMatch) {
        const nutrition: NutritionData = JSON.parse(nutritionMatch[0]);
        setNutritionData(nutrition);
        onFoodDetected(nutrition);
        showSuccess('Food analyzed successfully!');
      } else {
        throw new Error('Invalid response format');
      }
    } catch (error) {
      console.error('Error analyzing food:', error);
      showError('Failed to analyze food. Please try again.');
    } finally {
      setIsScanning(false);
      dismissToast(toastId);
    }
  };

  const reset = () => {
    setCapturedImage(null);
    setNutritionData(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Food Scanner</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!capturedImage ? (
          <div className="space-y-4">
            <div className="relative">
              <Webcam
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                className="w-full rounded-lg"
                videoConstraints={{
                  facingMode: 'environment'
                }}
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={capture} disabled={isScanning} className="flex-1">
                <Camera className="w-4 h-4 mr-2" />
                Take Photo
              </Button>
              <Button 
                onClick={() => fileInputRef.current?.click()} 
                variant="outline"
                disabled={isScanning}
                className="flex-1"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload Image
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <img 
              src={capturedImage} 
              alt="Captured food" 
              className="w-full rounded-lg"
            />
            
            {nutritionData && (
              <div className="space-y-3">
                <h3 className="text-lg font-semibold">{nutritionData.foodName}</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Calories:</span> {nutritionData.calories}
                  </div>
                  <div>
                    <span className="font-medium">Protein:</span> {nutritionData.protein}g
                  </div>
                  <div>
                    <span className="font-medium">Carbs:</span> {nutritionData.carbs}g
                  </div>
                  <div>
                    <span className="font-medium">Fat:</span> {nutritionData.fat}g
                  </div>
                  <div>
                    <span className="font-medium">Fiber:</span> {nutritionData.fiber}g
                  </div>
                  <div>
                    <span className="font-medium">Sugar:</span> {nutritionData.sugar}g
                  </div>
                  <div>
                    <span className="font-medium">Sodium:</span> {nutritionData.sodium}mg
                  </div>
                  <div>
                    <span className="font-medium">Confidence:</span> {(nutritionData.confidence * 100).toFixed(0)}%
                  </div>
                </div>
              </div>
            )}
            
            <Button onClick={reset} variant="outline" className="w-full">
              <RefreshCw className="w-4 h-4 mr-2" />
              Scan Another Food
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default FoodScanner;