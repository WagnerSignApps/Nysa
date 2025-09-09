export interface NutritionData {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  sodium: number;
  // Micronutrients for women
  iron: number;
  magnesium: number;
  calcium: number;
  vitaminD: number;
  folate: number;
  foodName: string;
  confidence: number;
  timestamp?: string;
}

export interface DailySummary {
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  totalFiber: number;
  totalSugar: number;
  totalSodium: number;
  // Micronutrient totals
  totalIron: number;
  totalMagnesium: number;
  totalCalcium: number;
  totalVitaminD: number;
  totalFolate: number;
  foodCount: number;
}

export interface CycleData {
  startDate: string; // ISO date string
  cycleLength: number; // days (typically 28)
  periodLength: number; // days (typically 5)
}

export enum CyclePhase {
  MENSTRUATION = 'menstruation',
  FOLLICULAR = 'follicular',
  OVULATION = 'ovulation',
  LUTEAL = 'luteal'
}

export interface CyclePhaseInfo {
  phase: CyclePhase;
  dayOfCycle: number;
  daysRemaining: number;
  recommendedCalories: number;
  phaseDescription: string;
  nutritionFocus: string[];
}

export interface MoodSymptomEntry {
  date: string; // ISO date string
  mood: number; // 1-5 scale
  energy: number; // 1-5 scale
  cravings: string[];
  symptoms: string[];
  notes?: string;
}

export interface WorkoutEntry {
  date: string;
  type: string;
  duration: number; // minutes
  intensity: 'low' | 'medium' | 'high';
  notes?: string;
}

// User Profile Types
export enum UserCategory {
  CIS_WOMAN = 'cis_woman',
  TRANS_WOMAN = 'trans_woman',
  OTHER = 'other'
}

export enum WomenSubcategory {
  PCOS = 'pcos',
  MENOPAUSE = 'menopause',
  BIRTH_CONTROL = 'birth_control',
  IRREGULAR_PERIODS = 'irregular_periods',
  PREGNANCY = 'pregnancy'
}

export enum TransSubcategory {
  ESTROGEN_LOW = 'estrogen_low', // 0.5-1mg
  ESTROGEN_MEDIUM = 'estrogen_medium', // 1-2mg
  ESTROGEN_HIGH = 'estrogen_high', // 2-4mg
  ESTROGEN_VERY_HIGH = 'estrogen_very_high' // 4mg+
}

export enum UniversalSubcategory {
  ANEMIC = 'anemic',
  MENTAL_HEALTH = 'mental_health',
  DIABETES = 'diabetes'
}

export interface UserDemographics {
  age: number;
  weight: number; // in pounds (lbs)
  height: number; // in inches (converted from feet/inches input)
  activityLevel: 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active' | 'extremely_active';
}

export interface UserGoals {
  types: string[]; // array to support multiple goal types like 'lose_fat', 'build_muscle', etc.
  targetRate?: number; // lbs per week (0.5-2) - optional for non-weight goals
}

export type PersonaTone = 'gentle' | 'balanced' | 'firm';

export type TrackingMode = 'calories_macros' | 'macros_only';

export interface UserPreferences {
  showCalories: boolean; // legacy toggle; combined with trackingMode and edRecovery
  trackingMode?: TrackingMode; // if 'macros_only', never show calories
  edRecovery?: boolean; // if true, never show calories
  personaTone?: PersonaTone; // default 'balanced'
  activityPreferences: string[]; // e.g., ['yoga', 'running', 'casual_lifting']
  healthNotes?: string; // additional health information
  syncEnabled?: boolean; // whether to sync with external health apps
}

export interface NysaDecField {
  timestamp: string;
  type: 'caloric_intake' | 'workout_recommendation' | 'mood_based_adjustment';
  decision: string;
  reasoning: string;
  context: {
    userMood?: string;
    energyLevel?: string;
    stressLevel?: string;
    sleepQuality?: string;
    cravings?: string;
    motivation?: string;
  };
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  bio?: string;
  category: UserCategory;
  subcategories: (WomenSubcategory | TransSubcategory | UniversalSubcategory)[];
  demographics: UserDemographics;
  goals: UserGoals;
  preferences: UserPreferences;
  nysaDecFields?: NysaDecField[];
  onboardingCompleted: boolean;
  termsAccepted?: boolean;
  termsAcceptedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  component: string;
  isCompleted: boolean;
}
