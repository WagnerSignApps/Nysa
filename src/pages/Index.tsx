"use client";

import React, { useState, useEffect } from 'react';
import { MadeWithDyad } from "@/components/made-with-dyad";
import FoodScanner from "@/components/FoodScanner";
import DailyLog from "@/components/DailyLog";
import Analytics from "@/components/Analytics";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { NutritionData } from '@/types/nutrition';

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

  const totals = dailyEntries.reduce(
    (acc, entry) => ({
      calories: acc.calories + entry.calories,
      protein: acc.protein + entry.protein,
      carbs: acc.carbs + entry.carbs,
      fat: acc.fat + entry.fat,
      fiber: acc.fiber + entry.fiber,
      sugar: acc.sugar + entry.sugar,
      sodium: acc.sodium + entry.sodium,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0 }
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <header className="text-center mb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Calore
          </h1>
          <p className="text-gray-600 text-lg">AI-Powered Food & Calorie Tracker</p>
        </header>

        <Tabs defaultValue="scanner" className="w-full">
          <TabsList className="grid w-full grid-cols-3 max-w-md mx-auto mb-8">
            <TabsTrigger value="scanner">Scanner</TabsTrigger>
            <TabsTrigger value="log">Daily Log</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="scanner" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <FoodScanner onFoodDetected={handleFoodDetected} />
              
              {dailyEntries.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Today's Progress</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span>Total Calories:</span>
                        <span className="font-bold">{totals.calories}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Food Items:</span>
                        <span className="font-bold">{dailyEntries.length}</span>
                      </div>
                      <Button 
                        variant="outline" 
                        onClick={clearAllEntries}
                        className="w-full"
                      >
                        Clear All
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="log" className="space-y-6">
            <DailyLog 
              entries={dailyEntries} 
              onDeleteEntry={handleDeleteEntry} 
            />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <Analytics entries={dailyEntries} />
          </TabsContent>
        </Tabs>

        <MadeWithDyad />
      </div>
    </div>
  );
};

export default Index;