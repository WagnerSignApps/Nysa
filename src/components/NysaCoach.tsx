"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Lightbulb } from 'lucide-react';
import { CycleData, CyclePhase, WomenSubcategory, TransSubcategory } from '@/types/nutrition';
import { getCurrentCyclePhase } from '@/utils/cycle';
import { useAuth } from '@/contexts/AuthContext';

interface NysaCoachProps {
  cycleData: CycleData | null;
}

const NysaCoach: React.FC<NysaCoachProps> = ({ cycleData }) => {
  const { userProfile } = useAuth();
  const prefs = userProfile?.preferences;
  const tone = prefs?.personaTone || 'balanced';
  const macrosOnly = !(
    prefs?.showCalories && !prefs?.edRecovery && prefs?.trackingMode !== 'macros_only'
  );

  const phaseInfo = cycleData?.startDate
    ? getCurrentCyclePhase(cycleData)
    : {
        phase: CyclePhase.FOLLICULAR,
        dayOfCycle: 1,
        daysRemaining: 0,
        recommendedCalories: 0,
        phaseDescription: 'Personalized guidance',
        nutritionFocus: [] as string[],
      };

  const isPCOS = (userProfile?.subcategories || []).includes(WomenSubcategory.PCOS);
  const isMenopause = (userProfile?.subcategories || []).includes(WomenSubcategory.MENOPAUSE);
  const isTransWithGAHT =
    userProfile?.category === 'trans' &&
    (userProfile?.subcategories || []).some((s) =>
      [
        TransSubcategory.ESTROGEN_LOW,
        TransSubcategory.ESTROGEN_MEDIUM,
        TransSubcategory.ESTROGEN_HIGH,
        TransSubcategory.ESTROGEN_VERY_HIGH,
      ].includes(s as TransSubcategory)
    );

  const bullets: string[] = [];

  // Validate before advising
  const name = userProfile?.displayName || userProfile?.email?.split('@')[0] || 'There';

  // Phase-based guidance
  switch (phaseInfo.phase) {
    case CyclePhase.MENSTRUATION:
      bullets.push(
        'Gentle movement: a short walk or yoga.',
        'Center meals on protein and iron-rich foods.',
        'Hydrate and rest — recovery is productive.'
      );
      break;
    case CyclePhase.FOLLICULAR:
      bullets.push(
        'Leverage energy: strength work 3–4 sets each.',
        'Pair protein with carbs before training.',
        'Track sets/reps so we can progress.'
      );
      break;
    case CyclePhase.OVULATION:
      bullets.push(
        'High-energy window — push main lifts safely.',
        'Protein at each meal; add colorful produce.',
        'Support recovery with sleep and hydration.'
      );
      break;
    case CyclePhase.LUTEAL:
      bullets.push(
        'Steady movement helps mood and cravings.',
        'Focus on protein, fiber, and magnesium-rich foods.',
        'Plan snacks to stay even and calm.'
      );
      break;
  }

  // Condition-specific overlays
  if (isTransWithGAHT) {
    bullets.unshift('We protect muscle, build curves, and recover well.');
  }
  if (isPCOS) {
    bullets.unshift('Strength + walks support insulin sensitivity.');
  }
  if (isMenopause) {
    bullets.unshift('Bone health first: lift, protein, vitamin D, sleep.');
  }

  // Safety: avoid calories talk in macros-only or ED recovery
  const introMap: Record<string, string> = {
    gentle: `I see you, ${name}. Let’s go softly today.`,
    balanced: `Welcome back, ${name}. Here’s your focus.`,
    firm: `We’re showing up, ${name}. Let’s execute.`,
  };

  const affirmationMap: Record<string, string> = {
    gentle: 'One steady step at a time.',
    balanced: 'Progress is steady and sure.',
    firm: 'We keep building — no quit.',
  };

  return (
    <Card className="w-full shadow-lg">
      <CardHeader className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-purple-600" />
          <CardTitle>NYSA Coach</CardTitle>
        </div>
        <div className="flex gap-2">
          <Badge variant="secondary" className="capitalize">{phaseInfo.phase}</Badge>
          {prefs?.edRecovery && <Badge variant="outline">Compassion Mode</Badge>}
          {macrosOnly && <Badge variant="outline">Macros Only</Badge>}
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-700 mb-3">{introMap[tone]}</p>
        <ul className="list-disc pl-5 text-sm space-y-1">
          {bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>
        <p className="text-sm text-gray-700 mt-3">{affirmationMap[tone]}</p>
      </CardContent>
    </Card>
  );
};

export default NysaCoach;

