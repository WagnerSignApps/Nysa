import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SettingsDialog: React.FC<SettingsDialogProps> = ({ open, onOpenChange }) => {
  const { userProfile, updateUserProfile } = useAuth();
  const [loading, setLoading] = useState(false);

  // Form state initialized from userProfile
  const [category, setCategory] = useState<UserCategory>(userProfile?.category || UserCategory.CIS_WOMAN);
  const [subcategories, setSubcategories] = useState<(WomenSubcategory | TransSubcategory | UniversalSubcategory)[]>(
    userProfile?.subcategories || []
  );
  const [demographics, setDemographics] = useState<UserDemographics>(
    userProfile?.demographics || {
      age: 0,
      weight: 0,
      height: 0,
      activityLevel: 'moderately_active'
    }
  );
  const [goals, setGoals] = useState<UserGoals>(
    userProfile?.goals || {
      types: ['maintain_health_energy']
    }
  );
  const [preferences, setPreferences] = useState<UserPreferences>(
    userProfile?.preferences || {
      showCalories: true,
      trackingMode: 'calories_macros',
      edRecovery: false,
      personaTone: 'balanced',
      activityPreferences: []
    }
  );
  const [cycleData, setCycleData] = useState<CycleData>({
    startDate: '',
    cycleLength: 28,
    periodLength: 5
  });

  // Load cycle data on mount
  useEffect(() => {
    const loadCycle = async () => {
      if (userProfile?.uid) {
        try {
          const { db } = await import('@/lib/firebase');
          const { doc, getDoc } = await import('firebase/firestore');
          const ref = doc(db, 'cycles', userProfile.uid, 'current', 'settings');
          const snap = await getDoc(ref);
          if (snap.exists()) {
            setCycleData(snap.data() as CycleData);
          }
        } catch (e) {
          console.warn('Failed to load cycle settings:', e);
        }
      }
    };
    if (open) loadCycle();
  }, [open, userProfile?.uid]);

  // Update form state when userProfile changes
  useEffect(() => {
    if (userProfile) {
      setCategory(userProfile.category);
      setSubcategories(userProfile.subcategories);
      setDemographics(userProfile.demographics);
      setGoals(userProfile.goals);
      setPreferences(userProfile.preferences);
    }
  }, [userProfile]);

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
    setSubcategories(prev =>
      prev.includes(subcategory)
        ? prev.filter(s => s !== subcategory)
        : [...prev, subcategory]
    );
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

  const handleSave = async () => {
    setLoading(true);
    try {
      // Save cycle data if it was set
      if (cycleData.startDate && userProfile?.uid) {
        const { db } = await import('@/lib/firebase');
        const { doc, setDoc } = await import('firebase/firestore');
        await setDoc(doc(db, 'cycles', userProfile.uid, 'current', 'settings'), cycleData);
      }

      await updateUserProfile({
        category,
        subcategories,
        demographics,
        goals,
        preferences
      });

      onOpenChange(false);
    } catch (error: any) {
      console.error('Failed to save settings:', error);
      alert(`Failed to save settings: ${error.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const fitnessGoalOptions = [
    { value: 'lose_fat', label: 'Lose fat' },
    { value: 'build_muscle', label: 'Build muscle' },
    { value: 'maintain_health_energy', label: 'Maintain health & energy' },
    { value: 'improve_endurance', label: 'Improve endurance' },
    { value: 'increase_flexibility', label: 'Increase flexibility' },
    { value: 'develop_curves', label: 'Develop curves through targeted training' }
  ];

  const dietaryOptions = [
    { value: 'vegan', label: 'Vegan' },
    { value: 'vegetarian', label: 'Vegetarian' },
    { value: 'gluten_free', label: 'Gluten-free' },
    { value: 'lactose_free', label: 'Lactose-free' },
    { value: 'diabetic', label: 'Diabetic' },
    { value: 'allergies', label: 'Allergies' }
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-light">Settings</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="identity" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="identity">Identity</TabsTrigger>
            <TabsTrigger value="body">Body & Goals</TabsTrigger>
            <TabsTrigger value="preferences">Preferences</TabsTrigger>
            <TabsTrigger value="cycle">Cycle</TabsTrigger>
          </TabsList>

          <TabsContent value="identity" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Identity & Health Context</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label className="text-base font-medium">Category</Label>
                  <RadioGroup value={category} onValueChange={(value) => setCategory(value as UserCategory)} className="mt-3">
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <RadioGroupItem value={UserCategory.CIS_WOMAN} id="cis_woman" />
                        <Label htmlFor="cis_woman">Cis woman</Label>
                      </div>
                      <div className="flex items-center space-x-3">
                        <RadioGroupItem value={UserCategory.TRANS_WOMAN} id="trans_woman" />
                        <Label htmlFor="trans_woman">Trans woman</Label>
                      </div>
                      <div className="flex items-center space-x-3">
                        <RadioGroupItem value={UserCategory.OTHER} id="other" />
                        <Label htmlFor="other">Other</Label>
                      </div>
                    </div>
                  </RadioGroup>
                </div>

                <div>
                  <Label className="text-base font-medium">Health Conditions</Label>
                  <div className="grid grid-cols-2 gap-4 mt-3">
                    {getCategorySubcategories(category).map((option) => (
                      <div key={option.value} className="flex items-center space-x-3">
                        <Checkbox
                          id={option.value}
                          checked={subcategories.includes(option.value)}
                          onCheckedChange={() => handleSubcategoryToggle(option.value)}
                        />
                        <Label htmlFor={option.value} className="text-sm">{option.label}</Label>
                      </div>
                    ))}
                    {universalSubcategories.map((option) => (
                      <div key={option.value} className="flex items-center space-x-3">
                        <Checkbox
                          id={option.value}
                          checked={subcategories.includes(option.value)}
                          onCheckedChange={() => handleSubcategoryToggle(option.value)}
                        />
                        <Label htmlFor={option.value} className="text-sm">{option.label}</Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-base font-medium">Dietary Needs</Label>
                  <div className="grid grid-cols-2 gap-4 mt-3">
                    {dietaryOptions.map((option) => (
                      <div key={option.value} className="flex items-center space-x-3">
                        <Checkbox
                          id={option.value}
                          checked={subcategories.includes(option.value as any)}
                          onCheckedChange={() => handleSubcategoryToggle(option.value as any)}
                        />
                        <Label htmlFor={option.value} className="text-sm">{option.label}</Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="health_notes" className="text-base font-medium">Additional Health Information</Label>
                  <textarea
                    id="health_notes"
                    className="w-full p-3 mt-2 border rounded-md resize-none"
                    rows={3}
                    placeholder="Share any additional health information..."
                    value={preferences.healthNotes || ''}
                    onChange={(e) => setPreferences(prev => ({ ...prev, healthNotes: e.target.value }))}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="body" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Body Metrics & Goals</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="age" className="text-base font-medium">Age</Label>
                    <Input
                      id="age"
                      type="number"
                      placeholder="Enter your age"
                      value={demographics.age || ''}
                      onChange={(e) => setDemographics(prev => ({ ...prev, age: parseInt(e.target.value) || 0 }))}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="weight" className="text-base font-medium">Weight (lbs)</Label>
                    <Input
                      id="weight"
                      type="number"
                      placeholder="Enter your weight"
                      value={demographics.weight || ''}
                      onChange={(e) => setDemographics(prev => ({ ...prev, weight: parseInt(e.target.value) || 0 }))}
                      className="mt-2"
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-base font-medium">Height</Label>
                  <div className="flex gap-4 mt-2">
                    <div className="flex-1">
                      <Select
                        value={Math.floor((demographics.height || 0) / 12).toString()}
                        onValueChange={(value) => {
                          const feet = parseInt(value) || 0;
                          const inches = (demographics.height || 0) % 12;
                          setDemographics(prev => ({ ...prev, height: feet * 12 + inches }));
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Feet" />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({ length: 8 }, (_, i) => i + 2).map(feet => (
                            <SelectItem key={feet} value={feet.toString()}>{feet} ft</SelectItem>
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
                        <SelectTrigger>
                          <SelectValue placeholder="Inches" />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({ length: 12 }, (_, i) => i).map(inch => (
                            <SelectItem key={inch} value={inch.toString()}>{inch}"</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <div>
                  <Label className="text-base font-medium">Activity Level</Label>
                  <Select
                    value={demographics.activityLevel}
                    onValueChange={(value) => setDemographics(prev => ({ ...prev, activityLevel: value as any }))}
                  >
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sedentary">Sedentary</SelectItem>
                      <SelectItem value="lightly_active">Lightly Active</SelectItem>
                      <SelectItem value="moderately_active">Moderately Active</SelectItem>
                      <SelectItem value="very_active">Very Active</SelectItem>
                      <SelectItem value="extremely_active">Extremely Active</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-base font-medium">Fitness Goals</Label>
                  <div className="grid grid-cols-1 gap-3 mt-3">
                    {fitnessGoalOptions.map((option) => (
                      <div key={option.value} className="flex items-center space-x-3">
                        <Checkbox
                          id={option.value}
                          checked={goals.types.includes(option.value)}
                          onCheckedChange={() => handleGoalToggle(option.value)}
                        />
                        <Label htmlFor={option.value} className="text-sm">{option.label}</Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-base font-medium">Preferred Activities</Label>
                  <div className="grid grid-cols-2 gap-3 mt-3">
                    {activityOptions.map((activity) => (
                      <div key={activity} className="flex items-center space-x-3">
                        <Checkbox
                          id={activity}
                          checked={preferences.activityPreferences.includes(activity)}
                          onCheckedChange={() => handleActivityToggle(activity)}
                        />
                        <Label htmlFor={activity} className="text-sm capitalize">{activity.replace('_', ' ')}</Label>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="preferences" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Tracking & Chat Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label className="text-base font-medium">Nutrition Tracking Mode</Label>
                  <RadioGroup
                    value={preferences.trackingMode}
                    onValueChange={(value) => setPreferences(prev => ({ ...prev, trackingMode: value as any }))}
                    className="mt-3"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <RadioGroupItem value="calories_macros" id="calories_macros" />
                        <Label htmlFor="calories_macros">Calories + macros + nutritional factors</Label>
                      </div>
                      <div className="flex items-center space-x-3">
                        <RadioGroupItem value="macros_only" id="macros_only" />
                        <Label htmlFor="macros_only">Macros + nutritional factors only</Label>
                      </div>
                    </div>
                  </RadioGroup>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-medium">Eating Disorder Recovery Mode</Label>
                    <p className="text-sm text-gray-600">Hides calorie information</p>
                  </div>
                  <Switch
                    checked={preferences.edRecovery || false}
                    onCheckedChange={(checked) => setPreferences(prev => ({ ...prev, edRecovery: checked }))}
                  />
                </div>

                <div>
                  <Label className="text-base font-medium">Chat Personality</Label>
                  <RadioGroup
                    value={preferences.personaTone}
                    onValueChange={(value) => setPreferences(prev => ({ ...prev, personaTone: value as any }))}
                    className="mt-3"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <RadioGroupItem value="gentle" id="gentle" />
                        <Label htmlFor="gentle">Gentle - Softer, more comforting</Label>
                      </div>
                      <div className="flex items-center space-x-3">
                        <RadioGroupItem value="balanced" id="balanced" />
                        <Label htmlFor="balanced">Balanced - Mix of encouragement and accountability</Label>
                      </div>
                      <div className="flex items-center space-x-3">
                        <RadioGroupItem value="firm" id="firm" />
                        <Label htmlFor="firm">Firm - Direct and motivating</Label>
                      </div>
                    </div>
                  </RadioGroup>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-medium">Sync with Health Apps</Label>
                    <p className="text-sm text-gray-600">Connect with Apple Health, Fitbit, etc.</p>
                  </div>
                  <Switch
                    checked={preferences.syncEnabled || false}
                    onCheckedChange={(checked) => setPreferences(prev => ({ ...prev, syncEnabled: checked }))}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="cycle" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Cycle Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <CycleSettings onCycleDataChange={setCycleData} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-3 pt-6 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SettingsDialog;
