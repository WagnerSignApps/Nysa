"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, TrendingUp, AlertCircle } from 'lucide-react';
import { NutritionData } from '@/types/nutrition';
import { useAuth } from '@/contexts/AuthContext';

interface AnalyticsProps {
  entries: NutritionData[];
  variant?: 'card' | 'inline';
}

const Analytics: React.FC<AnalyticsProps> = ({ entries, variant = 'card' }) => {
  const { userProfile } = useAuth();
  const prefs = userProfile?.preferences;
  const shouldShowCalories = !!(prefs?.showCalories && !prefs?.edRecovery && prefs?.trackingMode !== 'macros_only');
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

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

  const macroData = [
    { name: 'Protein', value: totals.protein * 4, color: '#8b5cf6' },
    { name: 'Carbs', value: totals.carbs * 4, color: '#10b981' },
    { name: 'Fat', value: totals.fat * 9, color: '#f59e0b' },
  ];

  const generateRecommendations = () => {
    const recs: string[] = [];
    
    if (entries.length === 0) {
      recs.push('Start logging your meals to get personalized recommendations!');
      return recs;
    }

    // Calorie guidance (skipped in macros-only or ED recovery)
    if (shouldShowCalories) {
      if (totals.calories < 1500) {
        recs.push('Consider increasing your intake to meet daily energy needs');
      } else if (totals.calories > 2500) {
        recs.push('You might choose lighter portions or more fiber-dense foods');
      }
    }

    // Macronutrient balance
    const energyFromProtein = totals.protein * 4;
    const energyFromCarb = totals.carbs * 4;
    const energyFromFat = totals.fat * 9;
    const energyTotal = Math.max(energyFromProtein + energyFromCarb + energyFromFat, 1);
    const proteinRatio = energyFromProtein / energyTotal;
    const carbRatio = energyFromCarb / energyTotal;
    const fatRatio = energyFromFat / energyTotal;

    if (proteinRatio < 0.15) {
      recs.push('Add more protein-rich foods like lean meats, eggs, or legumes');
    }
    if (carbRatio > 0.55) {
      recs.push('Consider reducing refined carbs and adding more vegetables');
    }
    if (fatRatio > 0.35) {
      recs.push('Try incorporating more healthy fats like avocados and nuts');
    }

    // Fiber recommendation
    if (totals.fiber < 25) {
      recs.push('Increase fiber intake with more fruits, vegetables, and whole grains');
    }

    // Sugar recommendation
    if (totals.sugar > 50) {
      recs.push('Reduce added sugars by choosing whole foods over processed items');
    }

    return recs.length > 0 ? recs : ['Great job maintaining a balanced diet!'];
  };

  useEffect(() => {
    setRecommendations(generateRecommendations());
  }, [entries]);

  if (variant === 'inline') {
    return (
      <div className="w-full">
        {entries.length > 0 ? (
          <div>
            <div className="mt-2">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={macroData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {macroData.map((entry, index) => (
                      <Cell key={`cell-inline-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="text-sm text-gray-500">No entries yet.</div>
        )}
      </div>
    );
  }

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="text-xl">Analytics</CardTitle>
        <p className="text-sm text-gray-600">Nutrition breakdown</p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="recommendations">Nysa Guidance</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {entries.length > 0 ? (
              <>
                <div>
                  <h3 className="text-lg font-semibold mb-4">Macronutrient Distribution</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={macroData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {macroData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Daily Totals</h3>
                  <div className="grid grid-cols-2 gap-4">
                    {shouldShowCalories && (
                      <div className="p-4 bg-purple-50 rounded-lg">
                        <div className="text-2xl font-bold text-purple-600">{totals.calories}</div>
                        <div className="text-sm text-purple-800">Calories</div>
                      </div>
                    )}
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">{totals.protein.toFixed(1)}g</div>
                      <div className="text-sm text-blue-800">Protein</div>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">{totals.carbs.toFixed(1)}g</div>
                      <div className="text-sm text-purple-800">Carbs</div>
                    </div>
                    <div className="p-4 bg-yellow-50 rounded-lg">
                      <div className="text-2xl font-bold text-yellow-600">{totals.fat.toFixed(1)}g</div>
                      <div className="text-sm text-yellow-800">Fat</div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <TrendingUp className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <p className="text-gray-500">No data to analyze yet</p>
                <p className="text-sm text-gray-400 mt-1">Start scanning food to see your analytics</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb className="w-5 h-5 text-yellow-500" />
              <h3 className="text-lg font-semibold">AI Nutrition Recommendations</h3>
            </div>
            
            {recommendations.length > 0 ? (
              <div className="space-y-3">
                {recommendations.map((rec, index) => (
                  <div key={index} className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-blue-800">{rec}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-4">No recommendations available</p>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default Analytics;
