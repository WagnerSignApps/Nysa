"use client";

import React, { useState, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Camera, RefreshCw, Upload, Loader2 } from 'lucide-react';
import { analyzeFoodImage } from '@/services/openrouter';
import { useAuth } from '@/contexts/AuthContext';
import { showSuccess, showError, showLoading } from '@/utils/toast';

interface FoodScannerProps {
  onFoodDetected: (nutrition: any) => void;
}

const FoodScanner: React.FC<FoodScannerProps> = ({ onFoodDetected }) => {
  const { userProfile } = useAuth();
  const prefs = userProfile?.preferences;
  const shouldShowCalories = !!(prefs?.showCalories && !prefs?.edRecovery && prefs?.trackingMode !== 'macros_only');
  const webcamRef = useRef<Webcam>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setCapturedImage(imageSrc);
      const base64Data = imageSrc.split(',')[1];
      analyzeFood(base64Data);
    }
  }, [webcamRef]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageSrc = e.target?.result as string;
        setCapturedImage(imageSrc);
        const base64Data = imageSrc.split(',')[1];
        analyzeFood(base64Data);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeFood = async (imageBase64: string) => {
    setIsAnalyzing(true);
    const toastId = showLoading('Analyzing your food...');

    try {
      const result = await analyzeFoodImage(imageBase64);
      setAnalysisResult(result);
      onFoodDetected(result);
      showSuccess('Food analyzed successfully!');
    } catch (error) {
      showError('Failed to analyze food. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setCapturedImage(null);
    setAnalysisResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl">Food Scanner</CardTitle>
        <p className="text-sm text-gray-600">Take a photo or upload an image of your food</p>
      </CardHeader>
      <CardContent className="space-y-6">
        {!capturedImage ? (
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-lg">
              <Webcam
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                className="w-full h-64 object-cover"
                videoConstraints={{
                  facingMode: 'environment',
                  width: 640,
                  height: 480
                }}
              />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button 
                onClick={capture} 
                disabled={isAnalyzing}
                className="w-full"
                size="lg"
              >
                {isAnalyzing ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Camera className="w-4 h-4 mr-2" />
                )}
                Take Photo
              </Button>
              
              <Button 
                onClick={() => fileInputRef.current?.click()} 
                variant="outline"
                disabled={isAnalyzing}
                className="w-full"
                size="lg"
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
            <div className="relative">
              <img 
                src={capturedImage} 
                alt="Captured food" 
                className="w-full h-64 object-cover rounded-lg"
              />
              {isAnalyzing && (
                <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-lg">
                  <div className="text-white text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
                    <p>Analyzing...</p>
                  </div>
                </div>
              )}
            </div>

            {analysisResult && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">{analysisResult.foodName}</h3>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {shouldShowCalories && (
                    <Badge variant="outline" className="justify-center py-2">
                      <span className="font-bold">{analysisResult.calories}</span>
                      <span className="text-xs ml-1">cal</span>
                    </Badge>
                  )}
                  <Badge variant="outline" className="justify-center py-2">
                    <span className="font-bold">{analysisResult.protein}</span>
                    <span className="text-xs ml-1">g protein</span>
                  </Badge>
                  <Badge variant="outline" className="justify-center py-2">
                    <span className="font-bold">{analysisResult.carbs}</span>
                    <span className="text-xs ml-1">g carbs</span>
                  </Badge>
                  <Badge variant="outline" className="justify-center py-2">
                    <span className="font-bold">{analysisResult.fat}</span>
                    <span className="text-xs ml-1">g fat</span>
                  </Badge>
                  <Badge variant="outline" className="justify-center py-2">
                    <span className="font-bold">{analysisResult.fiber}</span>
                    <span className="text-xs ml-1">g fiber</span>
                  </Badge>
                  <Badge variant="outline" className="justify-center py-2">
                    <span className="font-bold">{analysisResult.sugar}</span>
                    <span className="text-xs ml-1">g sugar</span>
                  </Badge>
                </div>

                <div className="flex items-center justify-between">
                  <Badge variant="secondary">
                    Confidence: {(analysisResult.confidence * 100).toFixed(0)}%
                  </Badge>
                  <Button onClick={reset} variant="outline" size="sm">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Scan Another
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default FoodScanner;
