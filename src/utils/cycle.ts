import { CycleData, CyclePhase, CyclePhaseInfo } from '@/types/nutrition';
import { differenceInDays, addDays, format } from 'date-fns';

export const DEFAULT_CYCLE_LENGTH = 28;
export const DEFAULT_PERIOD_LENGTH = 5;

export function getCurrentCyclePhase(cycleData: CycleData): CyclePhaseInfo {
  const today = new Date();
  const cycleStart = new Date(cycleData.startDate);
  const daysSinceStart = differenceInDays(today, cycleStart) % cycleData.cycleLength;

  let phase: CyclePhase;
  let phaseDescription: string;
  let nutritionFocus: string[];
  let recommendedCalories = 2000; // base calories

  if (daysSinceStart < cycleData.periodLength) {
    // Menstruation phase (Days 1-5)
    phase = CyclePhase.MENSTRUATION;
    phaseDescription = "Menstruation Phase - Focus on iron-rich foods and gentle nutrition";
    nutritionFocus = ['iron', 'vitaminD', 'magnesium'];
    recommendedCalories = 1900; // Slightly lower due to potential fatigue
  } else if (daysSinceStart < 14) {
    // Follicular phase (Days 6-14)
    phase = CyclePhase.FOLLICULAR;
    phaseDescription = "Follicular Phase - Energy building, higher carb tolerance";
    nutritionFocus = ['protein', 'complexCarbs', 'vitaminD'];
    recommendedCalories = 2100; // Higher energy phase
  } else if (daysSinceStart < 16) {
    // Ovulation phase (Days 14-16)
    phase = CyclePhase.OVULATION;
    phaseDescription = "Ovulation Phase - Peak energy, focus on protein and nutrients";
    nutritionFocus = ['protein', 'antioxidants', 'folate'];
    recommendedCalories = 2200; // High energy phase
  } else {
    // Luteal phase (Days 16-end)
    phase = CyclePhase.LUTEAL;
    phaseDescription = "Luteal Phase - Support progesterone, manage cravings";
    nutritionFocus = ['magnesium', 'complexCarbs', 'calcium'];
    recommendedCalories = 2000; // Balanced, but watch for cravings
  }

  const daysRemaining = cycleData.cycleLength - daysSinceStart;

  return {
    phase,
    dayOfCycle: daysSinceStart + 1,
    daysRemaining,
    recommendedCalories,
    phaseDescription,
    nutritionFocus
  };
}

export function getCycleCalendar(cycleData: CycleData, months: number = 3): Array<{
  date: string;
  phase: CyclePhase;
  dayOfCycle: number;
  isPeriodDay: boolean;
}> {
  const calendar = [];
  const startDate = new Date(cycleData.startDate);

  for (let i = 0; i < months * 31; i++) {
    const currentDate = addDays(startDate, i);
    const daysSinceStart = differenceInDays(currentDate, startDate) % cycleData.cycleLength;

    let phase: CyclePhase;
    let isPeriodDay = false;

    if (daysSinceStart < cycleData.periodLength) {
      phase = CyclePhase.MENSTRUATION;
      isPeriodDay = true;
    } else if (daysSinceStart < 14) {
      phase = CyclePhase.FOLLICULAR;
    } else if (daysSinceStart < 16) {
      phase = CyclePhase.OVULATION;
    } else {
      phase = CyclePhase.LUTEAL;
    }

    calendar.push({
      date: format(currentDate, 'yyyy-MM-dd'),
      phase,
      dayOfCycle: daysSinceStart + 1,
      isPeriodDay
    });
  }

  return calendar;
}

export function getMicronutrientRecommendations(phase: CyclePhase): {
  [key: string]: { target: number; unit: string; importance: string }
} {
  const baseRecommendations = {
    iron: { target: 18, unit: 'mg', importance: 'Essential for energy and preventing anemia' },
    magnesium: { target: 320, unit: 'mg', importance: 'Supports muscle relaxation and mood' },
    calcium: { target: 1000, unit: 'mg', importance: 'Bone health and hormone regulation' },
    vitaminD: { target: 15, unit: 'mcg', importance: 'Immune support and mood regulation' },
    folate: { target: 400, unit: 'mcg', importance: 'Hormone balance and cell health' }
  };

  // Phase-specific adjustments
  switch (phase) {
    case CyclePhase.MENSTRUATION:
      return {
        ...baseRecommendations,
        iron: { ...baseRecommendations.iron, target: 32, importance: 'Critical during menstruation to replace lost iron' }
      };
    case CyclePhase.LUTEAL:
      return {
        ...baseRecommendations,
        magnesium: { ...baseRecommendations.magnesium, target: 360, importance: 'Especially important for PMS symptom relief' }
      };
    default:
      return baseRecommendations;
  }
}

export function calculateCycleProgress(cycleData: CycleData): number {
  const today = new Date();
  const cycleStart = new Date(cycleData.startDate);
  const daysSinceStart = differenceInDays(today, cycleStart) % cycleData.cycleLength;
  return (daysSinceStart / cycleData.cycleLength) * 100;
}
