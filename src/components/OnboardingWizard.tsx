import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  UserCategory,
  WomenSubcategory,
  TransSubcategory,
  UniversalSubcategory,
  UserDemographics,
  UserGoals,
  UserPreferences
} from '@/types/nutrition';
import { ChevronLeft, ChevronRight, Heart, Users, UserCheck, Target, Activity, Settings } from 'lucide-react';
import CycleSettings from '@/components/CycleSettings';
import { CycleData } from '@/types/nutrition';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import Logo from '@/components/Logo';

interface OnboardingWizardProps {
  onComplete: () => void;
}

const STEPS = [
  { id: 'welcome', title: 'Welcome', icon: Heart },
  { id: 'identity', title: 'Identity', icon: Users },
  { id: 'hormonal_context', title: 'Hormonal Context', icon: UserCheck },
  { id: 'cycle_setup', title: 'Cycle Tracking', icon: UserCheck },
  { id: 'fitness_goals', title: 'Fitness Goals', icon: Target },
  { id: 'body_metrics', title: 'Body Metrics', icon: Activity },
  { id: 'nutrition_style', title: 'Nutrition Style', icon: Settings },
  { id: 'dietary_needs', title: 'Dietary Needs', icon: Settings },
  { id: 'health_context', title: 'Additional Health Context', icon: Settings },
  { id: 'chat_personality', title: 'Chat Personality Preference', icon: Settings },
  { id: 'sync_options', title: 'Sync Options', icon: Settings },
  { id: 'closing', title: 'Your space is ready', icon: Heart }
];

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ onComplete }) => {
  const { userProfile, updateUserProfile } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);

  // Form state
  const [category, setCategory] = useState<UserCategory>(UserCategory.CIS_WOMAN);
  const [subcategories, setSubcategories] = useState<(WomenSubcategory | TransSubcategory | UniversalSubcategory)[]>([]);
  const [demographics, setDemographics] = useState<UserDemographics>({
    age: 0,
    weight: 0,
    height: 0,
    activityLevel: 'moderately_active'
  });
  const [goals, setGoals] = useState<UserGoals>({
    types: ['maintain_health_energy']
  });
  const [preferences, setPreferences] = useState<UserPreferences>({
    showCalories: true,
    trackingMode: 'calories_macros',
    edRecovery: false,
    personaTone: 'balanced',
    activityPreferences: []
  });
  const [cycleData, setCycleData] = useState<CycleData>({ startDate: '', cycleLength: 28, periodLength: 5 });

  // Trans-specific state
  const [isTakingEstrogen, setIsTakingEstrogen] = useState<boolean | null>(null);
  const [estrogenDuration, setEstrogenDuration] = useState<string>('');
  const [showDurationDialog, setShowDurationDialog] = useState(false);
  const [selectedEstrogenDosage, setSelectedEstrogenDosage] = useState<TransSubcategory | null>(null);

  const getCategorySubcategories = (cat: UserCategory) => {
    switch (cat) {
      case UserCategory.CIS_WOMAN:
        return [
          { value: 'pcos' as WomenSubcategory, label: 'PCOS' },
          { value: 'menopause' as WomenSubcategory, label: 'Menopause' },
          { value: 'birth_control' as WomenSubcategory, label: 'Birth Control' },
          { value: 'irregular_periods' as WomenSubcategory, label: 'Irregular Periods' },
          { value: 'pregnancy' as WomenSubcategory, label: 'Pregnancy' }
        ];
      case UserCategory.TRANS_WOMAN:
        return [
          { value: 'estrogen_low' as TransSubcategory, label: 'Estrogen (0.5-1mg)' },
          { value: 'estrogen_medium' as TransSubcategory, label: 'Estrogen (1-2mg)' },
          { value: 'estrogen_high' as TransSubcategory, label: 'Estrogen (2-4mg)' },
          { value: 'estrogen_very_high' as TransSubcategory, label: 'Estrogen (4mg+)' }
        ];
      case UserCategory.OTHER:
        return [
          { value: 'pcos' as WomenSubcategory, label: 'PCOS' },
          { value: 'menopause' as WomenSubcategory, label: 'Menopause' },
          { value: 'birth_control' as WomenSubcategory, label: 'Birth Control' },
          { value: 'irregular_periods' as WomenSubcategory, label: 'Irregular Periods' },
          { value: 'pregnancy' as WomenSubcategory, label: 'Pregnancy' },
          { value: 'estrogen_low' as TransSubcategory, label: 'Estrogen (0.5-1mg)' },
          { value: 'estrogen_medium' as TransSubcategory, label: 'Estrogen (1-2mg)' },
          { value: 'estrogen_high' as TransSubcategory, label: 'Estrogen (2-4mg)' },
          { value: 'estrogen_very_high' as TransSubcategory, label: 'Estrogen (4mg+)' }
        ];
      default:
        return [];
    }
  };

  const universalSubcategories = [
    { value: 'anemic' as UniversalSubcategory, label: 'Anemic' },
    { value: 'mental_health' as UniversalSubcategory, label: 'Mental Health' },
    { value: 'diabetes' as UniversalSubcategory, label: 'Diabetes' }
  ];

  const activityOptions = [
    'yoga', 'running', 'casual_lifting', 'powerlifting', 'walking', 'swimming',
    'cycling', 'dancing', 'pilates', 'hiking', 'sports', 'meditation'
  ];

  const handleSubcategoryToggle = (subcategory: WomenSubcategory | TransSubcategory | UniversalSubcategory) => {
    // Special handling for trans women estrogen options
    if (category === UserCategory.TRANS_WOMAN && subcategory.toString().includes('estrogen')) {
      setSelectedEstrogenDosage(subcategory as TransSubcategory);
      setShowDurationDialog(true);
      return;
    }

    setSubcategories(prev =>
      prev.includes(subcategory)
        ? prev.filter(s => s !== subcategory)
        : [...prev, subcategory]
    );
  };

  const handleEstrogenConfirm = () => {
    if (selectedEstrogenDosage && estrogenDuration) {
      setSubcategories(prev => [...prev, selectedEstrogenDosage]);
      // Save estrogen duration in preferences health notes
      setPreferences(prev => ({
        ...prev,
        healthNotes: estrogenDuration
      }));
      setShowDurationDialog(false);
      setSelectedEstrogenDosage(null);
      setEstrogenDuration('');
    }
  };

  const handleEstrogenSkip = () => {
    setIsTakingEstrogen(false);
    // Skip to next step for trans women not taking estrogen
    if (category === UserCategory.TRANS_WOMAN) {
      setTimeout(() => handleNext(), 500);
    }
  };

  const handleActivityToggle = (activity: string) => {
    setPreferences(prev => ({
      ...prev,
      activityPreferences: prev.activityPreferences.includes(activity)
        ? prev.activityPreferences.filter(a => a !== activity)
        : [...prev.activityPreferences, activity]
    }));
  };

  const handleGoalToggle = (goal: string) => {
    setGoals(prev => ({
      ...prev,
      types: prev.types.includes(goal)
        ? prev.types.filter(g => g !== goal)
        : [...prev.types, goal]
    }));
  };

  const handleNext = async () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Complete onboarding
      setLoading(true);
      try {
        // Save cycle data to Firestore if it was set (for cis women)
        if (category === UserCategory.CIS_WOMAN && cycleData.startDate && userProfile?.uid) {
          const { db } = await import('@/lib/firebase');
          const { doc, setDoc } = await import('firebase/firestore');
          await setDoc(doc(db, 'cycles', userProfile.uid, 'current', 'settings'), cycleData);
        }

        await updateUserProfile({
          category,
          subcategories,
          demographics,
          goals,
          preferences,
          onboardingCompleted: true
        });

        navigate('/');
      } catch (error: any) {
        console.error('Failed to complete onboarding:', error);
        alert(`Failed to save profile: ${error.message || 'Unknown error'}`);
      } finally {
        setLoading(false);
      }
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0: return true; // Welcome
      case 1: return !!category; // Identity
      case 2: return true; // Hormonal Context
      case 3: return category === UserCategory.CIS_WOMAN ? !!cycleData.startDate : true; // Cycle Setup (required for cis women)
      case 4: return goals.types.length > 0; // Fitness Goals
      case 5: return demographics.age > 0 && demographics.height > 0; // Body Metrics (weight optional)
      case 6: return true; // Nutrition Style
      case 7: return true; // Dietary Needs
      case 8: return true; // Health Context
      case 9: return !!preferences.personaTone; // Chat Personality
      case 10: return true; // Sync Options
      case 11: return true; // Closing
      default: return false;
    }
  };

  const renderStepContent = () => {
    const step = STEPS[currentStep];

    switch (step.id) {
      case 'welcome':
        return (
          <div className="text-center space-y-8">
            <div className="flex flex-col items-center gap-6">
              <div className="relative animate-in fade-in-0 duration-1000">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-purple-400 rounded-full blur-xl opacity-30 animate-pulse"></div>
                <Logo width={120} height={60} className="relative z-10 animate-in zoom-in-50 duration-1000" />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-purple-600 bg-clip-text text-transparent animate-in fade-in-50 duration-1000 delay-300">
                  Welcome. I'm Nysa.
                </h2>
                <div className="w-24 h-1 bg-gradient-to-r from-emerald-400 to-purple-400 rounded-full mx-auto animate-in slide-in-from-left-4 duration-700 delay-500"></div>
              </div>
            </div>
            <div className="max-w-lg mx-auto space-y-4">
              <p className="text-gray-600 text-lg leading-relaxed animate-in fade-in-50 duration-1000 delay-700">
                I'll ask a few questions so I can guide you with precision.
              </p>
              <p className="text-gray-600 text-lg leading-relaxed animate-in fade-in-50 duration-1000 delay-900">
                Together, we'll build a plan that fits your body, your goals, and your rhythm.
              </p>
            </div>
          </div>
        );

      case 'identity':
        return (
          <div className="space-y-8">
            <div className="text-center">
              <h3 className="text-2xl font-light text-gray-800 mb-4">Tell me how you identify, so I can guide you with respect and accuracy.</h3>
            </div>

            <RadioGroup value={category} onValueChange={(value) => setCategory(value as UserCategory)}>
              <div className="space-y-4">
                <div className="flex items-center space-x-3 p-6 bg-white/60 backdrop-blur-sm border border-white/30 rounded-2xl hover:bg-white/80 hover:border-white/50 transition-all duration-300 shadow-lg hover:shadow-xl">
                  <RadioGroupItem value={UserCategory.CIS_WOMAN} id="cis_woman" className="border-2 border-gray-300" />
                  <Label htmlFor="cis_woman" className="flex-1 cursor-pointer">
                    <div className="text-lg font-light text-gray-700">Cis woman</div>
                  </Label>
                </div>

                <div className="flex items-center space-x-3 p-6 bg-white/60 backdrop-blur-sm border border-white/30 rounded-2xl hover:bg-white/80 hover:border-white/50 transition-all duration-300 shadow-lg hover:shadow-xl">
                  <RadioGroupItem value={UserCategory.TRANS_WOMAN} id="trans_woman" className="border-2 border-gray-300" />
                  <Label htmlFor="trans_woman" className="flex-1 cursor-pointer">
                    <div className="text-lg font-light text-gray-700">Trans woman</div>
                  </Label>
                </div>

                <div className="flex items-center space-x-3 p-6 bg-white/60 backdrop-blur-sm border border-white/30 rounded-2xl hover:bg-white/80 hover:border-white/50 transition-all duration-300 shadow-lg hover:shadow-xl">
                  <RadioGroupItem value={UserCategory.OTHER} id="other" className="border-2 border-gray-300" />
                  <Label htmlFor="other" className="flex-1 cursor-pointer">
                    <div className="text-lg font-light text-gray-700">Other</div>
                  </Label>
                </div>
              </div>
            </RadioGroup>
          </div>
        );

      case 'cycle_setup':
        // Only show for cis women
        if (category !== UserCategory.CIS_WOMAN) {
          return (
            <div className="space-y-8">
              <div className="text-center">
                <h3 className="text-2xl font-light text-gray-800 mb-4">Cycle tracking is not applicable for your category.</h3>
                <p className="text-lg font-light text-gray-600">Let's continue with your setup.</p>
              </div>
              <div className="flex justify-center">
                <Button
                  onClick={handleNext}
                  className="px-10 py-3 bg-gradient-to-r from-emerald-500 to-purple-600 hover:from-emerald-600 hover:to-purple-700 text-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300"
                >
                  Continue
                </Button>
              </div>
            </div>
          );
        }

        return (
          <div className="space-y-8">
            <div className="text-center">
              <h3 className="text-2xl font-light text-gray-800 mb-4">Let's set up your menstrual cycle tracking.</h3>
              <p className="text-lg font-light text-gray-600">This helps me personalize your calorie goals based on your cycle phase.</p>
            </div>

            <div className="space-y-6">
              <CycleSettings onCycleDataChange={(cd) => setCycleData(cd)} />
            </div>

            {cycleData.startDate && (
              <div className="text-center">
                <p className="text-sm text-gray-600 font-light">
                  Cycle set: {cycleData.cycleLength} days with {cycleData.periodLength} day periods
                </p>
              </div>
            )}
          </div>
        );

      case 'hormonal_context':
        // Special flow for trans women
        if (category === UserCategory.TRANS_WOMAN) {
          // Step 1: Ask if taking estrogen
          if (isTakingEstrogen === null) {
            return (
              <div className="space-y-8">
                <div className="text-center">
                  <h3 className="text-2xl font-light text-gray-800 mb-4">Are you currently taking estrogen?</h3>
                  <p className="text-lg font-light text-gray-600">This helps me provide more personalized guidance.</p>
                </div>

                <div className="space-y-4">
                  <Button
                    onClick={() => setIsTakingEstrogen(true)}
                    className="w-full p-6 bg-white/60 backdrop-blur-sm border border-white/30 rounded-2xl hover:bg-white/80 hover:border-white/50 transition-all duration-300 shadow-lg hover:shadow-xl text-lg font-light text-gray-700 hover:text-gray-800"
                  >
                    Yes, I'm taking estrogen
                  </Button>
                  <Button
                    onClick={handleEstrogenSkip}
                    variant="outline"
                    className="w-full p-6 bg-white/60 backdrop-blur-sm border border-white/30 rounded-2xl hover:bg-white/80 hover:border-white/50 transition-all duration-300 shadow-lg hover:shadow-xl text-lg font-light text-gray-700 hover:text-gray-800"
                  >
                    No, I'm not taking estrogen
                  </Button>
                </div>
              </div>
            );
          }

          // Step 2: Show estrogen dosage options if taking estrogen
          if (isTakingEstrogen === true) {
            const estrogenOptions = [
              { value: TransSubcategory.ESTROGEN_LOW, label: 'Estrogen (0.5-1mg)' },
              { value: TransSubcategory.ESTROGEN_MEDIUM, label: 'Estrogen (1-2mg)' },
              { value: TransSubcategory.ESTROGEN_HIGH, label: 'Estrogen (2-4mg)' },
              { value: TransSubcategory.ESTROGEN_VERY_HIGH, label: 'Estrogen (4mg+)' }
            ];

            return (
              <div className="space-y-8">
                <div className="text-center">
                  <h3 className="text-2xl font-light text-gray-800 mb-4">What's your current estrogen dosage?</h3>
                  <p className="text-lg font-light text-gray-600">Select your dosage range.</p>
                </div>

                <div className="space-y-4">
                  {estrogenOptions.map((option) => (
                    <div key={option.value} className="flex items-center space-x-4 p-6 bg-white/60 backdrop-blur-sm border border-white/30 rounded-2xl hover:bg-white/80 hover:border-white/50 transition-all duration-300 shadow-lg hover:shadow-xl">
                      <Checkbox
                        id={option.value}
                        checked={subcategories.includes(option.value)}
                        onCheckedChange={() => handleSubcategoryToggle(option.value)}
                        className="border-2 border-gray-300"
                      />
                      <Label htmlFor={option.value} className="flex-1 cursor-pointer text-lg font-light text-gray-700">
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </div>

                {subcategories.length > 0 && (
                  <div className="flex flex-wrap gap-3 justify-center">
                    {subcategories.map((sub) => (
                      <Badge key={sub} variant="secondary" className="px-4 py-2 text-sm font-light bg-white/60 backdrop-blur-sm border border-white/30 rounded-2xl shadow-sm animate-in fade-in-50 duration-300">
                        {sub.replace('_', ' ')}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          // If not taking estrogen, show completion message
          if (isTakingEstrogen === false) {
            return (
              <div className="space-y-8">
                <div className="text-center">
                  <h3 className="text-2xl font-light text-gray-800 mb-4">Thank you for sharing that with me.</h3>
                  <p className="text-lg font-light text-gray-600">I'll provide guidance based on your current hormonal context.</p>
                </div>
                <div className="flex justify-center">
                  <Button
                    onClick={handleNext}
                    className="px-10 py-3 bg-gradient-to-r from-emerald-500 to-purple-600 hover:from-emerald-600 hover:to-purple-700 text-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300"
                  >
                    Continue
                  </Button>
                </div>
              </div>
            );
          }
        }

        // Default flow for cis women and other categories
        const getHormonalOptions = () => {
          const allOptions = [
            { value: WomenSubcategory.PCOS, label: 'PCOS', categories: [UserCategory.CIS_WOMAN, UserCategory.OTHER] },
            { value: WomenSubcategory.MENOPAUSE, label: 'Menopause', categories: [UserCategory.CIS_WOMAN, UserCategory.OTHER] },
            { value: WomenSubcategory.BIRTH_CONTROL, label: 'Birth control', categories: [UserCategory.CIS_WOMAN, UserCategory.OTHER] },
            { value: WomenSubcategory.IRREGULAR_PERIODS, label: 'Irregular periods', categories: [UserCategory.CIS_WOMAN, UserCategory.OTHER] },
            { value: WomenSubcategory.PREGNANCY, label: 'Pregnancy', categories: [UserCategory.CIS_WOMAN, UserCategory.OTHER] },
            { value: TransSubcategory.ESTROGEN_LOW, label: 'Estrogen (0.5-1mg)', categories: [UserCategory.TRANS_WOMAN, UserCategory.OTHER] },
            { value: TransSubcategory.ESTROGEN_MEDIUM, label: 'Estrogen (1-2mg)', categories: [UserCategory.TRANS_WOMAN, UserCategory.OTHER] },
            { value: TransSubcategory.ESTROGEN_HIGH, label: 'Estrogen (2-4mg)', categories: [UserCategory.TRANS_WOMAN, UserCategory.OTHER] },
            { value: TransSubcategory.ESTROGEN_VERY_HIGH, label: 'Estrogen (4mg+)', categories: [UserCategory.TRANS_WOMAN, UserCategory.OTHER] }
          ];

          return allOptions.filter(option =>
            option.categories.includes(category) || category === UserCategory.OTHER
          );
        };

        const hormonalOptions = getHormonalOptions();
        return (
          <div className="space-y-8">
            <div className="text-center">
              <h3 className="text-2xl font-light text-gray-800 mb-4">Now, let's talk about your body's rhythms.</h3>
              <p className="text-lg font-light text-gray-600">Which best describes your current state? You can choose more than one.</p>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4">
                {hormonalOptions.map((option) => (
                  <div key={option.value} className="flex items-center space-x-4 p-6 bg-white/60 backdrop-blur-sm border border-white/30 rounded-2xl hover:bg-white/80 hover:border-white/50 transition-all duration-300 shadow-lg hover:shadow-xl">
                    <Checkbox
                      id={option.value}
                      checked={subcategories.includes(option.value as any)}
                      onCheckedChange={() => handleSubcategoryToggle(option.value as any)}
                      className="border-2 border-gray-300"
                    />
                    <Label htmlFor={option.value} className="flex-1 cursor-pointer text-lg font-light text-gray-700">
                      {option.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {subcategories.length > 0 && (
              <div className="flex flex-wrap gap-3 justify-center">
                {subcategories.map((sub) => (
                  <Badge key={sub} variant="secondary" className="px-4 py-2 text-sm font-light bg-white/60 backdrop-blur-sm border border-white/30 rounded-2xl shadow-sm animate-in fade-in-50 duration-300">
                    {sub.replace('_', ' ')}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        );

      case 'body_metrics':
        return (
          <div className="space-y-8">
            <div className="text-center">
              <h3 className="text-2xl font-light text-gray-800 mb-4">Share your basics so I can tailor nutrition and fitness to you.</h3>
            </div>

            <div className="grid grid-cols-1 gap-8">
              <div className="space-y-3">
                <Label htmlFor="age" className="text-lg font-light text-gray-700">Age</Label>
                <Input
                  id="age"
                  type="number"
                  placeholder="Enter your age"
                  value={demographics.age || ''}
                  onChange={(e) => setDemographics(prev => ({ ...prev, age: parseInt(e.target.value) || 0 }))}
                  className="bg-white/60 backdrop-blur-sm border-white/30 rounded-2xl px-6 py-4 text-lg font-light shadow-lg focus:bg-white/80 focus:border-white/50 transition-all duration-300"
                />
              </div>

              <div className="space-y-4">
                <Label className="text-lg font-light text-gray-700">Height</Label>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <Select
                      value={Math.floor((demographics.height || 0) / 12).toString()}
                      onValueChange={(value) => {
                        const feet = parseInt(value) || 0;
                        const inches = (demographics.height || 0) % 12;
                        setDemographics(prev => ({ ...prev, height: feet * 12 + inches }));
                      }}
                    >
                      <SelectTrigger className="bg-white/60 backdrop-blur-sm border-white/30 rounded-2xl px-6 py-4 text-lg font-light shadow-lg hover:bg-white/80 hover:border-white/50 transition-all duration-300">
                        <SelectValue placeholder="Feet" />
                      </SelectTrigger>
                      <SelectContent className="bg-white/90 backdrop-blur-md border-white/30 rounded-2xl shadow-xl">
                        {Array.from({ length: 8 }, (_, i) => i + 2).map(feet => (
                          <SelectItem key={feet} value={feet.toString()} className="text-lg font-light hover:bg-white/60 rounded-xl">
                            {feet} ft
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex-1">
                    <Select
                      value={((demographics.height || 0) % 12).toString()}
                      onValueChange={(value) => {
                        const inches = parseInt(value) || 0;
                        const feet = Math.floor((demographics.height || 0) / 12);
                        setDemographics(prev => ({ ...prev, height: feet * 12 + inches }));
                      }}
                    >
                      <SelectTrigger className="bg-white/60 backdrop-blur-sm border-white/30 rounded-2xl px-6 py-4 text-lg font-light shadow-lg hover:bg-white/80 hover:border-white/50 transition-all duration-300">
                        <SelectValue placeholder="Inches" />
                      </SelectTrigger>
                      <SelectContent className="bg-white/90 backdrop-blur-md border-white/30 rounded-2xl shadow-xl">
                        {Array.from({ length: 12 }, (_, i) => i).map(inch => (
                          <SelectItem key={inch} value={inch.toString()} className="text-lg font-light hover:bg-white/60 rounded-xl">
                            {inch}"
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <p className="text-sm text-gray-500 font-light">Select your height in feet and inches</p>
              </div>

              <div className="space-y-3">
                <Label htmlFor="weight" className="text-lg font-light text-gray-700">Weight (lbs)</Label>
                <Input
                  id="weight"
                  type="number"
                  placeholder="Enter your weight in pounds"
                  value={demographics.weight || ''}
                  onChange={(e) => setDemographics(prev => ({ ...prev, weight: parseInt(e.target.value) || 0 }))}
                  className="bg-white/60 backdrop-blur-sm border-white/30 rounded-2xl px-6 py-4 text-lg font-light shadow-lg focus:bg-white/80 focus:border-white/50 transition-all duration-300"
                />
                <p className="text-sm text-gray-500 font-light">Enter your weight in pounds (optional)</p>
              </div>
            </div>
          </div>
        );

      case 'fitness_goals':
        const fitnessGoalOptions = [
          { value: 'lose_fat', label: 'Lose fat' },
          { value: 'build_muscle', label: 'Build muscle' },
          { value: 'maintain_health_energy', label: 'Maintain health & energy' },
          { value: 'improve_endurance', label: 'Improve endurance' },
          { value: 'increase_flexibility', label: 'Increase flexibility' },
          { value: 'develop_curves', label: 'Develop curves through targeted training' }
        ];
        return (
          <div className="space-y-8">
            <div className="text-center">
              <h3 className="text-2xl font-light text-gray-800 mb-4">What do you want to focus on right now?</h3>
              <p className="text-lg font-light text-gray-600">Select all that apply. Your goals can change as your journey does.</p>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4">
                {fitnessGoalOptions.map((option) => (
                  <div key={option.value} className="flex items-center space-x-4 p-6 bg-white/60 backdrop-blur-sm border border-white/30 rounded-2xl hover:bg-white/80 hover:border-white/50 transition-all duration-300 shadow-lg hover:shadow-xl">
                    <Checkbox
                      id={option.value}
                      checked={goals.types.includes(option.value)}
                      onCheckedChange={() => handleGoalToggle(option.value)}
                      className="border-2 border-gray-300"
                    />
                    <Label htmlFor={option.value} className="flex-1 cursor-pointer text-lg font-light text-gray-700">
                      {option.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {goals.types.length > 0 && (
              <div className="flex flex-wrap gap-3 justify-center">
                {goals.types.map((goal) => (
                  <Badge key={goal} variant="secondary" className="px-4 py-2 text-sm font-light bg-white/60 backdrop-blur-sm border border-white/30 rounded-2xl shadow-sm animate-in fade-in-50 duration-300">
                    {goal.replace('_', ' ')}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        );

      case 'nutrition_style':
        return (
          <div className="space-y-8">
            <div className="text-center">
              <h3 className="text-2xl font-light text-gray-800 mb-4">How would you like me to track your nutrition?</h3>
              <p className="text-lg font-light text-gray-600">I'll monitor not only macros, but also nutritional factors like fiber, vitamins, and minerals.</p>
            </div>

            <RadioGroup
              value={preferences.trackingMode}
              onValueChange={(value) => setPreferences(prev => ({ ...prev, trackingMode: value as any }))}
            >
              <div className="space-y-4">
                <div className="flex items-center space-x-3 p-6 bg-white/60 backdrop-blur-sm border border-white/30 rounded-2xl hover:bg-white/80 hover:border-white/50 transition-all duration-300 shadow-lg hover:shadow-xl">
                  <RadioGroupItem value="calories_macros" id="calories_macros" className="border-2 border-gray-300" />
                  <Label htmlFor="calories_macros" className="flex-1 cursor-pointer">
                    <div className="text-lg font-light text-gray-700">Calories + macros + nutritional factors</div>
                  </Label>
                </div>

                <div className="flex items-center space-x-3 p-6 bg-white/60 backdrop-blur-sm border border-white/30 rounded-2xl hover:bg-white/80 hover:border-white/50 transition-all duration-300 shadow-lg hover:shadow-xl">
                  <RadioGroupItem value="macros_only" id="macros_only" className="border-2 border-gray-300" />
                  <Label htmlFor="macros_only" className="flex-1 cursor-pointer">
                    <div className="text-lg font-light text-gray-700">Macros + nutritional factors only <span className="text-sm text-gray-500 font-light">(*no calorie mode*)</span></div>
                  </Label>
                </div>
              </div>
            </RadioGroup>
          </div>
        );

      case 'dietary_needs':
        const dietaryOptions = [
          { value: 'vegan', label: 'Vegan' },
          { value: 'vegetarian', label: 'Vegetarian' },
          { value: 'gluten_free', label: 'Gluten-free' },
          { value: 'lactose_free', label: 'Lactose-free' },
          { value: 'diabetic', label: 'Diabetic' },
          { value: 'anemic', label: 'Anemic' },
          { value: 'allergies', label: 'Allergies' }
        ];
        return (
          <div className="space-y-8">
            <div className="text-center">
              <h3 className="text-2xl font-light text-gray-800 mb-4">Do you have any dietary needs or restrictions I should respect?</h3>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                {dietaryOptions.map((option) => (
                  <div key={option.value} className="flex items-center space-x-3 p-4 bg-white/60 backdrop-blur-sm border border-white/30 rounded-2xl hover:bg-white/80 hover:border-white/50 transition-all duration-300 shadow-lg hover:shadow-xl">
                    <Checkbox
                      id={option.value}
                      checked={subcategories.includes(option.value as any)}
                      onCheckedChange={() => handleSubcategoryToggle(option.value as any)}
                      className="border-2 border-gray-300"
                    />
                    <Label htmlFor={option.value} className="flex-1 cursor-pointer text-base font-light text-gray-700">
                      {option.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {subcategories.length > 0 && (
              <div className="flex flex-wrap gap-3 justify-center">
                {subcategories.map((sub) => (
                  <Badge key={sub} variant="secondary" className="px-4 py-2 text-sm font-light bg-white/60 backdrop-blur-sm border border-white/30 rounded-2xl shadow-sm animate-in fade-in-50 duration-300">
                    {sub.replace('_', ' ')}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        );

      case 'health_context':
        return (
          <div className="space-y-8">
            <div className="text-center">
              <h3 className="text-2xl font-light text-gray-800 mb-4">Is there anything else about your health you would like me to know?</h3>
              <p className="text-lg font-light text-gray-600">For example, conditions or medications that affect your energy, hormones, or recovery.</p>
            </div>

            <div className="space-y-4">
              <Label htmlFor="health_notes" className="text-lg font-light text-gray-700">Additional Health Information (optional)</Label>
              <textarea
                id="health_notes"
                className="w-full p-6 bg-white/60 backdrop-blur-sm border-white/30 rounded-2xl resize-none text-lg font-light shadow-lg focus:bg-white/80 focus:border-white/50 transition-all duration-300"
                rows={6}
                placeholder="Share any additional health information..."
                value={preferences.healthNotes || ''}
                onChange={(e) => setPreferences(prev => ({ ...prev, healthNotes: e.target.value }))}
              />
            </div>
          </div>
        );

      case 'chat_personality':
        return (
          <div className="space-y-8">
            <div className="text-center">
              <h3 className="text-2xl font-light text-gray-800 mb-4">How do you want me to guide you?</h3>
            </div>

            <RadioGroup
              value={preferences.personaTone}
              onValueChange={(value) => setPreferences(prev => ({ ...prev, personaTone: value as any }))}
            >
              <div className="space-y-4">
                <div className="flex items-center space-x-3 p-6 bg-white/60 backdrop-blur-sm border border-white/30 rounded-2xl hover:bg-white/80 hover:border-white/50 transition-all duration-300 shadow-lg hover:shadow-xl">
                  <RadioGroupItem value="gentle" id="gentle" className="border-2 border-gray-300" />
                  <Label htmlFor="gentle" className="flex-1 cursor-pointer">
                    <div className="text-lg font-light text-gray-700">Gentle</div>
                    <div className="text-sm text-gray-600 font-light">Softer, more comforting</div>
                  </Label>
                </div>

                <div className="flex items-center space-x-3 p-6 bg-white/60 backdrop-blur-sm border border-white/30 rounded-2xl hover:bg-white/80 hover:border-white/50 transition-all duration-300 shadow-lg hover:shadow-xl">
                  <RadioGroupItem value="balanced" id="balanced" className="border-2 border-gray-300" />
                  <Label htmlFor="balanced" className="flex-1 cursor-pointer">
                    <div className="text-lg font-light text-gray-700">Balanced</div>
                    <div className="text-sm text-gray-600 font-light">A mix of encouragement and accountability</div>
                  </Label>
                </div>

                <div className="flex items-center space-x-3 p-6 bg-white/60 backdrop-blur-sm border border-white/30 rounded-2xl hover:bg-white/80 hover:border-white/50 transition-all duration-300 shadow-lg hover:shadow-xl">
                  <RadioGroupItem value="firm" id="firm" className="border-2 border-gray-300" />
                  <Label htmlFor="firm" className="flex-1 cursor-pointer">
                    <div className="text-lg font-light text-gray-700">Firm</div>
                    <div className="text-sm text-gray-600 font-light">Direct and motivating, but always respectful</div>
                  </Label>
                </div>
              </div>
            </RadioGroup>

            <div className="text-center text-sm text-gray-600 font-light space-y-2">
              <p>I can also adapt my tone based on your wellness logs.</p>
              <p>And you can change this anytime in your settings.</p>
            </div>
          </div>
        );

      case 'sync_options':
        return (
          <div className="space-y-8">
            <div className="text-center">
              <h3 className="text-2xl font-light text-gray-800 mb-4">Would you like me to connect with past data from Apple Health, Fitbit, or Flo?</h3>
              <p className="text-lg font-light text-gray-600">This will give us a stronger starting point.</p>
            </div>

            <RadioGroup
              value={preferences.syncEnabled ? 'yes' : 'no'}
              onValueChange={(value) => setPreferences(prev => ({ ...prev, syncEnabled: value === 'yes' }))}
            >
              <div className="space-y-4">
                <div className="flex items-center space-x-3 p-6 bg-white/60 backdrop-blur-sm border border-white/30 rounded-2xl hover:bg-white/80 hover:border-white/50 transition-all duration-300 shadow-lg hover:shadow-xl">
                  <RadioGroupItem value="yes" id="sync_yes" className="border-2 border-gray-300" />
                  <Label htmlFor="sync_yes" className="flex-1 cursor-pointer">
                    <div className="text-lg font-light text-gray-700">Yes</div>
                  </Label>
                </div>
              <div className="pt-6 border-t">
                <h4 className="text-lg font-semibold mb-2">Set your cycle (optional)</h4>
                <p className="text-sm text-gray-600 mb-4">This helps personalize your calorie goal by phase.</p>
                <CycleSettings onCycleDataChange={(cd) => setCycleData(cd)} />
              </div>

                <div className="flex items-center space-x-3 p-6 bg-white/60 backdrop-blur-sm border border-white/30 rounded-2xl hover:bg-white/80 hover:border-white/50 transition-all duration-300 shadow-lg hover:shadow-xl">
                  <RadioGroupItem value="no" id="sync_no" className="border-2 border-gray-300" />
                  <Label htmlFor="sync_no" className="flex-1 cursor-pointer">
                    <div className="text-lg font-light text-gray-700">No</div>
                  </Label>
                </div>
              </div>
            </RadioGroup>
          </div>
        );

      case 'closing':
        return (
          <div className="text-center space-y-8">
            <div className="flex flex-col items-center gap-6">
              <div className="relative animate-in fade-in-0 duration-1000">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-purple-400 rounded-full blur-xl opacity-30 animate-pulse"></div>
                <Logo width={100} height={50} className="relative z-10 animate-in zoom-in-50 duration-1000" />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-purple-600 bg-clip-text text-transparent animate-in fade-in-50 duration-1000 delay-300">
                  Your space is ready.
                </h2>
                <div className="w-32 h-1 bg-gradient-to-r from-emerald-400 to-purple-400 rounded-full mx-auto animate-in slide-in-from-left-4 duration-700 delay-500"></div>
              </div>
            </div>
            <div className="max-w-lg mx-auto space-y-4">
              <p className="text-gray-600 text-lg leading-relaxed animate-in fade-in-50 duration-1000 delay-700">
                Here, you'll see your phase, today's workout, your nutrition goals, and a place to check in with me.
              </p>
              <p className="text-gray-600 text-lg leading-relaxed animate-in fade-in-50 duration-1000 delay-900">
                Each day, I'll adjust to your energy and guide you forward.
                Whatever your rhythm, I'll be here.
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const progress = ((currentStep + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-purple-50 to-violet-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-emerald-200/20 to-purple-200/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-violet-200/20 to-emerald-200/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="w-full max-w-4xl relative z-10 animate-in fade-in-0 slide-in-from-bottom-4 duration-700">
        {/* Floating header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center space-x-4 mb-6">
            <div className="p-3 bg-gradient-to-br from-emerald-500 to-purple-600 rounded-2xl shadow-xl animate-in zoom-in-50 duration-1000">
              {React.createElement(STEPS[currentStep].icon, { className: "h-6 w-6 text-white" })}
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-light text-gray-800 mb-1 animate-in fade-in-50 duration-1000 delay-300">
                {STEPS[currentStep].title}
              </h1>
              <div className="text-sm font-medium text-gray-500 bg-white/60 backdrop-blur-sm px-4 py-2 rounded-full shadow-sm border border-white/20">
                {currentStep + 1} of {STEPS.length}
              </div>
            </div>
          </div>

          {/* Floating progress bar */}
          <div className="max-w-md mx-auto space-y-3">
            <div className="relative">
              <div className="h-1 bg-white/40 backdrop-blur-sm rounded-full shadow-inner"></div>
              <div
                className="absolute top-0 left-0 h-1 bg-gradient-to-r from-emerald-400 to-purple-500 rounded-full transition-all duration-1000 ease-out shadow-sm"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-gray-600 font-light">
              <span className="animate-in fade-in-50 duration-500">Begin</span>
              <span className="font-medium text-gray-700 animate-in fade-in-50 duration-500 delay-200">
                {Math.round(progress)}% Complete
              </span>
              <span className="animate-in fade-in-50 duration-500 delay-400">Complete</span>
            </div>
          </div>
        </div>

        {/* Content area - more spacious */}
        <div className="bg-white/40 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 p-12 mb-8 animate-in fade-in-50 slide-in-from-right-4 duration-500">
          <div className="min-h-[500px] flex items-center justify-center">
            <div className="w-full max-w-2xl">
              {renderStepContent()}
            </div>
          </div>
        </div>

        {/* Floating navigation */}
        <div className="flex justify-center space-x-6">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 0}
            className="px-8 py-3 bg-white/60 backdrop-blur-sm border-white/30 hover:bg-white/80 hover:border-white/50 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-30 text-gray-700 font-light"
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Previous
          </Button>

          <Button
            onClick={handleNext}
            disabled={!canProceed() || loading}
            className="px-10 py-3 bg-gradient-to-r from-emerald-500 to-purple-600 hover:from-emerald-600 hover:to-purple-700 text-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed font-light"
          >
            {loading ? (
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Completing...</span>
              </div>
            ) : currentStep === STEPS.length - 1 ? (
              <div className="flex items-center space-x-2">
                <span>Complete Setup</span>
                <div className="w-2 h-2 bg-white rounded-full animate-ping"></div>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <span>Next</span>
                <ChevronRight className="ml-2 h-4 w-4" />
              </div>
            )}
          </Button>
        </div>
      </div>

      {/* Estrogen Duration Dialog */}
      <Dialog open={showDurationDialog} onOpenChange={setShowDurationDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>How long have you been taking this medication?</DialogTitle>
            <DialogDescription>
              This helps us provide more personalized guidance based on your hormone therapy timeline.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="duration">Duration</Label>
              <Select value={estrogenDuration} onValueChange={setEstrogenDuration}>
                <SelectTrigger>
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="less_than_3_months">Less than 3 months</SelectItem>
                  <SelectItem value="3_to_6_months">3-6 months</SelectItem>
                  <SelectItem value="6_to_12_months">6-12 months</SelectItem>
                  <SelectItem value="1_to_2_years">1-2 years</SelectItem>
                  <SelectItem value="more_than_2_years">More than 2 years</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowDurationDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleEstrogenConfirm} disabled={!estrogenDuration}>
                Confirm
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
