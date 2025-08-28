"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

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

interface AnalyticsProps {
  entries: NutritionData[];
}

const Analytics: React.FC<AnalyticsProps> = ({ entries }) => {
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);

  const totals = entries.reduce(
    (acc, entry) => ({
      calories: acc.calories + entry.calories,
      protein: acc.protein + entry.protein,
      carbs: acc.carbs + entry.carbs,
      fat: acc.fat + entry.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const macroData = [
    { name: 'Protein', value: totals.protein * 4, color: '#8884d8' },
    { name: 'Carbs', value: totals.carbs * 4, color: '#82ca9d' },
    { name: 'Fat', value: totals.fat * 9, color: '#ffc658' },
  ];

  const getAIRecommendations = async () => {
    if (entries.length === 0) return;

    setLoadingRecommendations(true);
    try {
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
              content: `Based on these food entries: ${JSON.stringify(entries)}, provide 3-5 personalized nutrition recommendations. Focus on balance, portion sizes, and specific suggestions. Keep each recommendation under 100 words.`
            }
          ],
          max_tokens: 500
        })
      });

      const data = await response.json();
      const content = data.choices[0]?.message?.content;
      
      // Parse recommendations from response
      const recs = content.split('\n').filter((line: string) => line.trim());
      setRecommendations(recs);
    } catch (error) {
      console.error('Error getting recommendations:', error);
      setRecommendations(['Unable to load recommendations. Please try again later.']);
    } finally {
      setLoadingRecommendations(false);
    }
  };

  useEffect(() => {
    if (entries.length > 0) {
      getAIRecommendations();
    }
  }, [entries]);

  return (
    <Tabs defaultValue="overview" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="recommendations">AI Recommendations</TabsTrigger>
      </TabsList>
      
      <TabsContent value="overview" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Macronutrient Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            {entries.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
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
            ) : (
              <p className="text-center text-gray-500 py-8">No data to display</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Nutrition Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Badge variant="outline" className="w-full justify-center py-2">
                  Total Calories: {totals.calories}
                </Badge>
              </div>
              <div>
                <Badge variant="outline" className="w-full justify-center py-2">
                  Protein: {totals.protein.toFixed(1)}g
                </Badge>
              </div>
              <div>
                <Badge variant="outline" className="w-full justify-center py-2">
                  Carbs: {totals.carbs.toFixed(1)}g
                </Badge>
              </div>
              <div>
                <Badge variant="outline" className="w-full justify-center py-2">
                  Fat: {totals.fat.toFixed(1)}g
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="recommendations">
        <Card>
          <CardHeader>
            <CardTitle>AI Nutrition Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingRecommendations ? (
              <p className="text-center text-gray-500">Loading recommendations...</p>
            ) : recommendations.length > 0 ? (
              <ul className="space-y-3">
                {recommendations.map((rec, index) => (
                  <li key={index} className="p-3 bg-gray-50 rounded-lg">
                    {rec}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-center text-gray-500">No recommendations available</p>
            )}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
};

export default Analytics;