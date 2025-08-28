"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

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

interface DailyLogProps {
  entries: NutritionData[];
  onDeleteEntry: (index: number) => void;
}

const DailyLog: React.FC<DailyLogProps> = ({ entries, onDeleteEntry }) => {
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

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Today's Log</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold mb-2">Daily Totals</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>Calories: {totals.calories.toFixed(0)}</div>
            <div>Protein: {totals.protein.toFixed(1)}g</div>
            <div>Carbs: {totals.carbs.toFixed(1)}g</div>
            <div>Fat: {totals.fat.toFixed(1)}g</div>
          </div>
        </div>

        <ScrollArea className="h-[400px]">
          <div className="space-y-2">
            {entries.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No entries yet. Start scanning!</p>
            ) : (
              entries.map((entry, index) => (
                <Card key={index} className="p-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium">{entry.foodName}</h4>
                      <div className="text-sm text-gray-600 mt-1">
                        <Badge variant="outline" className="mr-1">
                          {entry.calories} cal
                        </Badge>
                        <Badge variant="outline" className="mr-1">
                          P: {entry.protein}g
                        </Badge>
                        <Badge variant="outline" className="mr-1">
                          C: {entry.carbs}g
                        </Badge>
                        <Badge variant="outline">
                          F: {entry.fat}g
                        </Badge>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDeleteEntry(index)}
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