"use client";

import React, { useState, useEffect } from 'react';

import FoodScanner from "@/components/FoodScanner";
import DailyLog from "@/components/DailyLog";
import CycleSettings from "@/components/CycleSettings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { NutritionData, CycleData } from '@/types/nutrition';
import { getCurrentCyclePhase } from '@/utils/cycle';
import { useAuth } from '@/contexts/AuthContext';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { LogOut, User, Settings, Camera, MessageSquare, Trash2, Dumbbell, Plus, BarChart3, Apple } from 'lucide-react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Logo from "@/components/Logo";

import Analytics from "@/components/Analytics";
import NysaChatPanel from "@/components/NysaChatPanel";
import SettingsDialog from "@/components/SettingsDialog";
import ProfileDialog from "@/components/ProfileDialog";

const Index = () => {
  const { user, userProfile, logout } = useAuth();
  const prefs = userProfile?.preferences;
  const shouldShowCalories = !!(prefs?.showCalories && !prefs?.edRecovery && prefs?.trackingMode !== 'macros_only');
  const [dailyEntries, setDailyEntries] = useState<NutritionData[]>([]);
  const [cycleData, setCycleData] = useState<CycleData | null>(null);
  const [workoutEntries, setWorkoutEntries] = useState<any[]>([]);
  const [showWorkoutForm, setShowWorkoutForm] = useState(false);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [showProfileDialog, setShowProfileDialog] = useState(false);
  const [workoutForm, setWorkoutForm] = useState({
    name: '',
    duration: '',
    intensity: 'medium'
  });
  const [selectedTimelineItem, setSelectedTimelineItem] = useState<'summary' | 'nutrition' | 'workouts'>('summary');
  const [showExplanation, setShowExplanation] = useState(false);
  const [explanationType, setExplanationType] = useState<'goal' | null>(null);

  useEffect(() => {
    const savedEntries = localStorage.getItem('nysaEntries');
    if (savedEntries) {
      setDailyEntries(JSON.parse(savedEntries));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('nysaEntries', JSON.stringify(dailyEntries));
  }, [dailyEntries]);

  // Load cycle settings from Firestore on mount/sign-in
  useEffect(() => {
    const loadCycle = async () => {
      try {
        if (user) {
          const ref = doc(db, 'cycles', user.uid, 'current', 'settings');
          const snap = await getDoc(ref);
          if (snap.exists()) {
            setCycleData(snap.data() as CycleData);
            return;
          }
        }
      } catch (e) {
        console.warn('Failed to load cycle settings:', e);
      }
      const saved = localStorage.getItem('nysaCycleData');
      if (saved) setCycleData(JSON.parse(saved));
    };
    loadCycle();
  }, [user]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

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

  const handleCycleDataChange = (newCycleData: CycleData) => {
    setCycleData(newCycleData);
  };

  const calculateCaloriesBurned = (workoutName: string, duration: number, intensity: string) => {
    if (!userProfile?.demographics) return 0;

    const { weight, age, activityLevel } = userProfile.demographics;
    const weightKg = weight * 0.453592;

    let bmr = 10 * weightKg + 6.25 * (userProfile.demographics.height * 2.54) - 5 * age + 5;

    const activityMultipliers = {
      sedentary: 1.2,
      lightly_active: 1.375,
      moderately_active: 1.55,
      very_active: 1.725,
      extremely_active: 1.9
    };

    bmr *= activityMultipliers[activityLevel as keyof typeof activityMultipliers] || 1.2;

    const workoutMETs: { [key: string]: number } = {
      walking: 3.3,
      running: 8.3,
      cycling: 6.8,
      swimming: 7.0,
      yoga: 2.5,
      weightlifting: 3.0,
      cardio: 7.0,
      pilates: 3.0,
      dance: 4.8,
      hiking: 6.0
    };

    const workoutType = Object.keys(workoutMETs).find(type =>
      workoutName.toLowerCase().includes(type)
    ) || 'cardio';

    const met = workoutMETs[workoutType];

    const intensityMultiplier = {
      low: 0.8,
      medium: 1.0,
      high: 1.2
    }[intensity] || 1.0;

    const hours = duration / 60;
    const caloriesBurned = Math.round(met * weightKg * hours * intensityMultiplier);

    return caloriesBurned;
  };

  const handleWorkoutSubmit = () => {
    if (!workoutForm.name || !workoutForm.duration) return;

    const duration = parseInt(workoutForm.duration);
    const caloriesBurned = calculateCaloriesBurned(workoutForm.name, duration, workoutForm.intensity);

    const newWorkout = {
      id: Date.now(),
      name: workoutForm.name,
      duration: duration,
      intensity: workoutForm.intensity,
      caloriesBurned: caloriesBurned,
      timestamp: new Date().toISOString()
    };

    setWorkoutEntries(prev => [...prev, newWorkout]);
    setWorkoutForm({ name: '', duration: '', intensity: 'medium' });
    setShowWorkoutForm(false);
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

  const totalBurned = workoutEntries.reduce((acc, w) => acc + (w.caloriesBurned || 0), 0);

  // Calculate BMR using Harris-Benedict equation
  const calculateBMR = (weightKg: number, heightCm: number, age: number, isTransWoman: boolean) => {
    const baseBMR = 10 * weightKg + 6.25 * heightCm - 5 * age;
    return isTransWoman ? baseBMR + 5 : baseBMR - 161;
  };

  const computeDailyCalorieGoal = () => {
    if (!userProfile?.demographics) return 1200;

    const { weight, height, age, activityLevel } = userProfile.demographics;
    const weightKg = weight * 0.453592; // lbs to kg
    const heightCm = height * 2.54; // inches to cm
    const isTransWoman = userProfile.category === 'trans_woman';

    // 1) Calculate actual BMR
    const bmr = calculateBMR(weightKg, heightCm, age, isTransWoman);

    // 2) More realistic activity multipliers
    const activityMultipliers: Record<string, number> = {
      sedentary: 1.2,
      lightly_active: 1.3,
      moderately_active: 1.45,
      very_active: 1.6,
      extremely_active: 1.8,
    };

    // 3) Cycle phase adjustments (as percentage of BMR)
    let phaseMultiplier = 1.0;
    if (cycleData?.startDate) {
      const phase = getCurrentCyclePhase(cycleData);
      switch (phase.phase) {
        case 'menstruation': phaseMultiplier = 0.85; break; // -15%
        case 'follicular': phaseMultiplier = 1.0; break;   // baseline
        case 'ovulation': phaseMultiplier = 1.05; break;   // +5%
        case 'luteal': phaseMultiplier = 0.95; break;      // -5%
      }
    }

    // 4) Calculate base calories from BMR
    const activityMultiplier = activityMultipliers[activityLevel] || 1.2;
    let adjusted = bmr * activityMultiplier * phaseMultiplier;

    // 5) Body size adjustment for smaller people
    const sizeAdjustment = weight < 130 ? 0.9 : weight < 150 ? 0.95 : 1.0;
    adjusted *= sizeAdjustment;

    // 6) Goal adjustments (gentle)
    if (userProfile?.goals?.types?.includes('lose_fat')) adjusted += -300; // Reduced from -500
    if (userProfile?.goals?.types?.includes('build_muscle')) adjusted += 200; // Reduced from +300

    // 7) Small nudges for conditions
    const subs = userProfile?.subcategories || [];
    if (subs.includes('menopause' as any)) adjusted += 50;
    if (subs.includes('pcos' as any)) adjusted -= 50;

    return Math.round(Math.max(1200, adjusted));
  };

  const calorieGoal = computeDailyCalorieGoal();
  const netEnergy = totals.calories - totalBurned;

  const renderSelectedContent = () => {
    switch (selectedTimelineItem) {
      case 'summary':
        return (
          <>
            <Card className="h-full bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader className="pb-6 flex items-center justify-between">
                  <CardTitle className="text-2xl font-light text-gray-700">Today's Summary</CardTitle>
                  <Button variant="outline" size="sm" onClick={() => setShowSettingsDialog(true)}>Change Cycle</Button>
                </CardHeader>
              <CardContent className="space-y-8">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                {shouldShowCalories && (
                  <div className="p-6 bg-gradient-to-br from-gradient-purple-50 to-gradient-purple-200 rounded-2xl cursor-pointer hover:from-gradient-purple-100 hover:to-gradient-purple-300 transition-all duration-300 shadow-sm hover:shadow-md" onClick={() => setSelectedTimelineItem('nutrition')}>
                    <div className="text-xs text-gradient-purple-700 font-medium uppercase tracking-wider mb-2">Intake</div>
                    <div className="text-3xl font-light text-gradient-purple-800">{totals.calories}</div>
                    <div className="text-xs text-gradient-purple-600 mt-1">calories</div>
                  </div>
                )}
                {shouldShowCalories && (
                  <div className="p-6 bg-gradient-to-br from-gradient-green-50 to-gradient-green-200 rounded-2xl cursor-pointer hover:from-gradient-green-100 hover:to-gradient-green-300 transition-all duration-300 shadow-sm hover:shadow-md" onClick={() => setSelectedTimelineItem('workouts')}>
                    <div className="text-xs text-gradient-green-700 font-medium uppercase tracking-wider mb-2">Exercise</div>
                    <div className="text-3xl font-light text-gradient-green-800">-{totalBurned}</div>
                    <div className="text-xs text-gradient-green-600 mt-1">calories</div>
                  </div>
                )}
                {shouldShowCalories && (
                  <div className="p-6 bg-gradient-to-br from-gradient-blue-50 to-gradient-blue-200 rounded-2xl cursor-pointer hover:from-gradient-blue-100 hover:to-gradient-blue-300 transition-all duration-300 shadow-sm hover:shadow-md" onClick={() => setSelectedTimelineItem('nutrition')}>
                    <div className="text-xs text-gradient-blue-700 font-medium uppercase tracking-wider mb-2">Net</div>
                    <div className="text-3xl font-light text-gradient-blue-800">{netEnergy}</div>
                    <div className="text-xs text-gradient-blue-600 mt-1">calories</div>
                  </div>
                )}
                {shouldShowCalories && (
                  <div className="p-6 bg-gradient-to-br from-gradient-amber-50 to-gradient-amber-200 rounded-2xl cursor-pointer hover:from-gradient-amber-100 hover:to-gradient-amber-300 transition-all duration-300 shadow-sm hover:shadow-md" onClick={() => { setExplanationType('goal'); setShowExplanation(true); }}>
                    <div className="text-xs text-gradient-amber-700 font-medium uppercase tracking-wider mb-2">Goal</div>
                    <div className="text-3xl font-light text-gradient-amber-800">{calorieGoal}</div>
                    <div className="text-xs text-gradient-amber-600 mt-1">calories</div>
                  </div>
                )}
                {!shouldShowCalories && (
                  <>
                    <div className="p-6 bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-2xl shadow-sm">
                      <div className="text-xs text-blue-700 font-medium uppercase tracking-wider mb-2">Protein</div>
                      <div className="text-3xl font-light text-blue-800">{totals.protein.toFixed(1)}g</div>
                    </div>
                    <div className="p-6 bg-gradient-to-br from-purple-50 to-purple-100/50 rounded-2xl shadow-sm">
                      <div className="text-xs text-purple-700 font-medium uppercase tracking-wider mb-2">Carbs</div>
                      <div className="text-3xl font-light text-purple-800">{totals.carbs.toFixed(1)}g</div>
                    </div>
                    <div className="p-6 bg-gradient-to-br from-yellow-50 to-yellow-100/50 rounded-2xl shadow-sm">
                      <div className="text-xs text-yellow-700 font-medium uppercase tracking-wider mb-2">Fat</div>
                      <div className="text-3xl font-light text-yellow-800">{totals.fat.toFixed(1)}g</div>
                    </div>
                    <div className="p-6 bg-gradient-to-br from-slate-50 to-slate-100/50 rounded-2xl shadow-sm">
                      <div className="text-xs text-slate-700 font-medium uppercase tracking-wider mb-2">Items</div>
                      <div className="text-3xl font-light text-slate-800">{dailyEntries.length}</div>
                    </div>
                  </>
                )}
              </div>
              <div className="mt-8">
                <Analytics entries={dailyEntries} variant="inline" />
              </div>
            </CardContent>
        </Card>

        {/* Cycle settings dialog (Change Cycle) */}
        <Dialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Cycle Settings</DialogTitle>
            </DialogHeader>
            <CycleSettings onCycleDataChange={setCycleData} />
          </DialogContent>
        </Dialog>
        </>
      );
      case 'nutrition':
        return (
          <Card className="h-full bg-white/60 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader className="flex items-center pb-6">
              <div className="flex items-center gap-3">
                <Apple className="h-6 w-6 text-purple-600" />
                <CardTitle className="text-2xl font-light text-gray-700">Food Log ({dailyEntries.length} items)</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-8">
              <DailyLog entries={dailyEntries} onDeleteEntry={handleDeleteEntry} />

              {dailyEntries.length > 0 && (
                <div className="flex justify-center pt-4">
                  <Button variant="outline" onClick={clearAllEntries} className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300 hover:bg-red-50/50 transition-all duration-200">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear Food Entries
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        );
      case 'workouts':
        return (
          <Card className="h-full bg-white/60 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader className="flex items-center pb-6">
              <div className="flex items-center gap-3">
                <Dumbbell className="h-6 w-6 text-green-600" />
                <CardTitle className="text-2xl font-light text-gray-700">Workouts</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {workoutEntries.length === 0 ? (
                <div className="text-center py-12">
                  <Dumbbell className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-lg font-light text-gray-500">No workouts logged yet</p>
                  <p className="text-sm text-gray-400 mt-2">Start your fitness journey today</p>
                </div>
              ) : (
                workoutEntries.map((workout: any) => (
                  <div key={workout.id} className="bg-gradient-to-r from-gradient-green-50 to-gradient-green-200 rounded-2xl p-6 shadow-sm border border-gradient-green-300/50 hover:shadow-md transition-all duration-200">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <Dumbbell className="h-5 w-5 text-gradient-green-600" />
                          <p className="font-medium text-lg text-gradient-green-800">{workout.name}</p>
                        </div>
                        <div className="text-sm text-gray-600 mb-2">{workout.duration} min • {workout.intensity} intensity</div>
                        {shouldShowCalories && (
                          <div className="text-sm text-gradient-green-700 font-medium">🔥 {workout.caloriesBurned} calories burned</div>
                        )}
                        <p className="text-xs text-gray-500 mt-2">{new Date(workout.timestamp).toLocaleTimeString()}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gradient-purple-50 via-gradient-blue-50/30 to-gradient-pink-50/20">
      <div className="container mx-auto px-8 py-16 max-w-7xl">
        {/* Header */}
        <header className="flex justify-end items-center mb-8">
          <div className="flex items-center gap-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>
                      {user?.displayName ? user.displayName.charAt(0).toUpperCase() : user?.email?.charAt(0).toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <div className="flex items-center justify-start gap-2 p-2">
                  <div className="flex flex-col space-y-1 leading-none">
                    {user?.displayName && <p className="font-medium">{user.displayName}</p>}
                    <p className="w-[200px] truncate text-sm text-muted-foreground">
                      {user?.email}
                    </p>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setShowProfileDialog(true)}>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShowSettingsDialog(true)}>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Main Layout */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 h-[calc(100vh-250px)]">
          {/* Timeline Sidebar */}
          <div className="w-full lg:w-56 flex-shrink-0 order-2 lg:order-1">
            <Card className="h-full bg-white/60 backdrop-blur-sm border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="space-y-6">
                  {/* Quick Stats */}
                  <div className="text-center pb-4 border-b border-gray-100">
                    <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">Progress</div>
                    <div className="text-2xl font-light text-gray-700">
                      {shouldShowCalories ? `${Math.round((netEnergy / calorieGoal) * 100)}%` : `${dailyEntries.length}`}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      {shouldShowCalories ? 'of daily goal' : 'items logged'}
                    </div>
                  </div>

                  {/* Timeline items */}
                  <div className="space-y-3">
                    <div
                      className={`flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all duration-200 ${
                        selectedTimelineItem === 'summary'
                          ? 'bg-gradient-to-r from-gradient-purple-100 to-gradient-blue-100 border border-gradient-purple-300 shadow-sm'
                          : 'hover:bg-gradient-purple-50/50 hover:shadow-sm'
                      }`}
                      onClick={() => setSelectedTimelineItem('summary')}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                        selectedTimelineItem === 'summary' ? 'bg-gradient-purple-600 shadow-md' : 'bg-gray-200'
                      }`}>
                        <BarChart3 className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-sm text-gray-700">Summary</div>
                        <div className="text-xs text-gray-500">Overview</div>
                      </div>
                    </div>

                    <div
                      className={`flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all duration-200 ${
                        selectedTimelineItem === 'nutrition'
                          ? 'bg-gradient-to-r from-gradient-purple-100 to-gradient-blue-100 border border-gradient-purple-300 shadow-sm'
                          : 'hover:bg-gradient-purple-50/50 hover:shadow-sm'
                      }`}
                      onClick={() => setSelectedTimelineItem('nutrition')}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                        selectedTimelineItem === 'nutrition' ? 'bg-gradient-purple-600 shadow-md' : 'bg-gray-200'
                      }`}>
                        <Apple className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-sm text-gray-700">Nutrition</div>
                        <div className="text-xs text-gray-500">{dailyEntries.length} logged</div>
                      </div>
                    </div>

                    <div
                      className={`flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all duration-200 ${
                        selectedTimelineItem === 'workouts'
                          ? 'bg-gradient-to-r from-gradient-purple-100 to-gradient-blue-100 border border-gradient-purple-300 shadow-sm'
                          : 'hover:bg-gradient-purple-50/50 hover:shadow-sm'
                      }`}
                      onClick={() => setSelectedTimelineItem('workouts')}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                        selectedTimelineItem === 'workouts' ? 'bg-gradient-purple-600 shadow-md' : 'bg-gray-200'
                      }`}>
                        <Dumbbell className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-sm text-gray-700">Workouts</div>
                        <div className="text-xs text-gray-500">{workoutEntries.length} logged</div>
                      </div>
                    </div>
                  </div>

                  {/* Cycle Phase Indicator */}
                  {cycleData?.startDate && (
                    <div className="pt-4 border-t border-gray-100">
                      <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">Cycle Phase</div>
                      <div className="text-sm font-medium text-gray-700">
                        {getCurrentCyclePhase(cycleData).phase}
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                        <div
                          className="bg-gradient-to-r from-gradient-pink-400 to-gradient-purple-500 h-1.5 rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(100, (new Date().getTime() - new Date(cycleData.startDate).getTime()) / (28 * 24 * 60 * 60 * 1000) * 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col gap-8 order-1 lg:order-2 min-h-0">
            {/* NYSA Chat Panel */}
            <div className="flex-1 min-h-[700px] lg:min-h-[600px]">
              <NysaChatPanel
                cycleData={cycleData}
                totals={{ calories: totals.calories, protein: totals.protein, carbs: totals.carbs, fat: totals.fat }}
                totalBurned={totalBurned}
                calorieGoal={calorieGoal}
                shouldShowCalories={shouldShowCalories}
                onFoodDetected={handleFoodDetected}
                onLogWorkout={(name, duration, intensity) => {
                  const caloriesBurned = calculateCaloriesBurned(name, duration, intensity);
                  const newWorkout = {
                    id: Date.now(),
                    name,
                    duration,
                    intensity,
                    caloriesBurned,
                    timestamp: new Date().toISOString()
                  };
                  setWorkoutEntries(prev => [...prev, newWorkout]);
                }}
                userId={user?.uid}
              />
            </div>

            {/* Selected Content */}
            <div className="flex-1 min-h-[400px] lg:min-h-[350px]">
              {renderSelectedContent()}
            </div>
          </div>
        </div>

        {/* Workout Form Dialog */}
        <Dialog open={showWorkoutForm} onOpenChange={setShowWorkoutForm}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Log Workout</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="workout-name">Workout Name</Label>
                <Input
                  id="workout-name"
                  placeholder="e.g., Running, Yoga, Weightlifting"
                  value={workoutForm.name}
                  onChange={(e) => setWorkoutForm(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Input
                  id="duration"
                  type="number"
                  placeholder="30"
                  value={workoutForm.duration}
                  onChange={(e) => setWorkoutForm(prev => ({ ...prev, duration: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="intensity">Intensity</Label>
                <Select value={workoutForm.intensity} onValueChange={(value) => setWorkoutForm(prev => ({ ...prev, intensity: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select intensity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowWorkoutForm(false)}>
                  Cancel
                </Button>
                <Button onClick={handleWorkoutSubmit} className="bg-green-600 hover:bg-green-700">
                  Log Workout
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Explanation Dialog */}
        <Dialog open={showExplanation} onOpenChange={setShowExplanation}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>How is the Goal Calculated?</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {userProfile?.demographics && (
                <div>
                  <h4 className="font-semibold">Step 1: Base Metabolic Rate (BMR)</h4>
                  <p className="text-sm text-gray-600">
                    Your BMR is calculated using the Harris-Benedict equation:
                  </p>
                  <ul className="text-sm list-disc list-inside">
                    <li>Weight: {userProfile.demographics.weight} lbs ({(userProfile.demographics.weight * 0.453592).toFixed(1)} kg)</li>
                    <li>Height: {userProfile.demographics.height} in ({(userProfile.demographics.height * 2.54).toFixed(1)} cm)</li>
                    <li>Age: {userProfile.demographics.age}</li>
                    <li>Category: {userProfile.category === 'trans_woman' ? 'Trans Woman' : 'Cis Woman'}</li>
                  </ul>
                  <p className="text-sm mt-2 font-medium">
                    BMR = {(() => {
                      const weightKg = userProfile.demographics.weight * 0.453592;
                      const heightCm = userProfile.demographics.height * 2.54;
                      const age = userProfile.demographics.age;
                      const isTransWoman = userProfile.category === 'trans_woman';
                      const baseBMR = 10 * weightKg + 6.25 * heightCm - 5 * age;
                      const finalBMR = isTransWoman ? baseBMR + 5 : baseBMR - 161;
                      return Math.round(finalBMR);
                    })()} calories/day
                  </p>
                </div>
              )}

              <div>
                <h4 className="font-semibold">Step 2: Activity Level Adjustment</h4>
                <p className="text-sm text-gray-600">
                  Your BMR is multiplied by your activity level:
                </p>
                <ul className="text-sm list-disc list-inside">
                  <li>Activity Level: {userProfile?.demographics?.activityLevel?.replace('_', ' ')}</li>
                  <li>Multiplier: {(() => {
                    const multipliers = { sedentary: 1.2, lightly_active: 1.3, moderately_active: 1.45, very_active: 1.6, extremely_active: 1.8 };
                    return multipliers[userProfile?.demographics?.activityLevel as keyof typeof multipliers] || 1.2;
                  })()}x</li>
                </ul>
              </div>

              {cycleData?.startDate && (
                <div>
                  <h4 className="font-semibold">Step 3: Cycle Phase Adjustment</h4>
                  <p className="text-sm text-gray-600">
                    Fine-tuned based on your menstrual cycle phase:
                  </p>
                  <ul className="text-sm list-disc list-inside">
                    <li>Current Phase: {getCurrentCyclePhase(cycleData).phase}</li>
                    <li>Adjustment: {(() => {
                      const phase = getCurrentCyclePhase(cycleData).phase;
                      const adjustments = {
                        menstruation: '-15%',
                        follicular: 'baseline',
                        ovulation: '+5%',
                        luteal: '-5%'
                      };
                      return adjustments[phase as keyof typeof adjustments];
                    })()}</li>
                  </ul>
                </div>
              )}

              <div>
                <h4 className="font-semibold">Step 4: Body Size & Goal Adjustments</h4>
                <ul className="text-sm list-disc list-inside">
                  {userProfile?.demographics?.weight < 130 && <li>Small body size adjustment: -10%</li>}
                  {userProfile?.demographics?.weight >= 130 && userProfile?.demographics?.weight < 150 && <li>Body size adjustment: -5%</li>}
                  {userProfile?.goals?.types?.includes('lose_fat') && <li>Fitness Goal: Lose Fat (-300 cal)</li>}
                  {userProfile?.goals?.types?.includes('build_muscle') && <li>Fitness Goal: Build Muscle (+200 cal)</li>}
                  {userProfile?.subcategories?.includes('menopause' as any) && <li>Menopause: +50 cal</li>}
                  {userProfile?.subcategories?.includes('pcos' as any) && <li>PCOS: -50 cal</li>}
                </ul>
              </div>

              <div className="bg-purple-50 p-4 rounded-lg">
                <h4 className="font-semibold text-purple-800">Final Goal</h4>
                <p className="text-sm text-purple-700">
                  Your personalized daily calorie goal is <strong>{calorieGoal} calories</strong>, ensuring a minimum of 1200 calories for health and proper metabolic function.
                </p>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Settings Dialog */}
        <SettingsDialog
          open={showSettingsDialog}
          onOpenChange={setShowSettingsDialog}
        />

        {/* Profile Dialog */}
        <ProfileDialog
          open={showProfileDialog}
          onOpenChange={setShowProfileDialog}
        />

      </div>
    </div>
  );
};

export default Index;
