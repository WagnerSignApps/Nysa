"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Trash2, Calendar } from 'lucide-react';
import { NutritionData } from '@/types/nutrition';
import { useAuth } from '@/contexts/AuthContext';

interface DailyLogProps {
  entries: NutritionData[];
  onDeleteEntry: (index: number) => void;
}

const DailyLog: React.FC<DailyLogProps> = ({ entries, onDeleteEntry }) => {
  const { userProfile } = useAuth();
  const prefs = userProfile?.preferences;
  const shouldShowCalories = !!(prefs?.showCalories && !prefs?.edRecovery && prefs?.trackingMode !== 'macros_only');
  const totals = entries.reduce(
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

  const formatTime = (timestamp?: string) => {
    if (!timestamp) return '';
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="text-xl">Today's Food Log</CardTitle>
        <p className="text-sm text-gray-600">{entries.length} items logged</p>
      </CardHeader>
      <CardContent>
        {entries.length > 0 && (
          <div className="mb-4 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold mb-2">Daily Summary</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {shouldShowCalories && (
                <div>Calories: <span className="font-bold">{totals.calories.toFixed(0)}</span></div>
              )}
              <div>Protein: <span className="font-bold">{totals.protein.toFixed(1)}g</span></div>
              <div>Carbs: <span className="font-bold">{totals.carbs.toFixed(1)}g</span></div>
              <div>Fat: <span className="font-bold">{totals.fat.toFixed(1)}g</span></div>
            </div>
          </div>
        )}

        <ScrollArea className="h-[400px]">
          <div className="space-y-3">
            {entries.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <p className="text-gray-500">No food logged today</p>
                <p className="text-sm text-gray-400 mt-1">Start scanning to add your first meal!</p>
              </div>
            ) : (
              entries.map((entry, index) => (
                <Card key={index} className="p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold">{entry.foodName}</h4>
                        {entry.timestamp && (
                          <span className="text-xs text-gray-500">{formatTime(entry.timestamp)}</span>
                        )}
                      </div>
                      
                      <div className="flex flex-wrap gap-2">
                        {shouldShowCalories && (
                          <Badge variant="outline">{entry.calories} cal</Badge>
                        )}
                        <Badge variant="outline">P: {entry.protein}g</Badge>
                        <Badge variant="outline">C: {entry.carbs}g</Badge>
                        <Badge variant="outline">F: {entry.fat}g</Badge>
                        <Badge variant="outline" className="text-xs">
                          {(entry.confidence * 100).toFixed(0)}% confidence
                        </Badge>
                      </div>
                    </div>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDeleteEntry(index)}
                      className="ml-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </Card>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default DailyLog;
