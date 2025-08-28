"use client";

import React, { useState, useEffect } from 'react';
import { MadeWithDyad } from "@/components/made-with-dyad";
import FoodScanner from "@/components/FoodScanner";
import DailyLog from "@/components/DailyLog";
import Analytics from "@/components/Analytics";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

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
  timestamp?: string;
}

const Index = () => {
  const [dailyEntries, setDailyEntries] = useState<NutritionData[]>([]);

  useEffect(() => {
    const savedEntries = localStorage.getItem('caloreEntries');
    if (savedEntries) {
      setDailyEntries(JSON.parse(savedEntries));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('caloreEntries', JSON.stringify(dailyEntries));
  }, [dailyEntries]);

  const handleFoodDetected = (nutrition: NutritionData) => {
    const newEntry = {
      ...nutrition,
      timestamp: new Date().toISOString(),
    };
    setDailyEntries(prev => [...prev, newEntry]);
  };

  const handleDeleteEntry = (index: number) => {
    setDailyEntries(prev => prev.filter((_, i) => i !== index));
  };

  const clearAllEntries = () => {
    setDailyEntries([]);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Calore</h1>
          <p className="text-gray-600">AI-Powered Food & Calorie Tracker</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
          <div className="space-y-6">
            <FoodScanner onFoodDetected={handleFoodDetected} />
            <DailyLog 
              entries={dailyEntries} 
              onDeleteEntry={handleDeleteEntry} 
            />
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Today's Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-3xl font-bold text-blue-600">
                      {dailyEntries.reduce((sum, entry) => sum + entry.calories, 0)}
                    </div>
                    <div className="text-sm text-gray-600">Total Calories</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-green-600">
                      {dailyEntries.length}
                    </div>
                    <div className="text-sm text-gray-600">Food Items</div>
                  </div>
                </div>
                {dailyEntries.length > 0 && (
                  <Button 
                    variant="outline" 
                    className="w-full mt-4"
                    onClick={clearAllEntries}
                  >
                    Clear All Entries
                  </Button>
                )}
              </CardContent>
            </Card>

            <Analytics entries={dailyEntries} />
          </div>
        </div>

        <MadeWithDyad />
      </div>
    </div>
  );
};

export default Index;