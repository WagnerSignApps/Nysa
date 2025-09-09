import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  UserCategory,
  WomenSubcategory,
  TransSubcategory,
  UniversalSubcategory,
  UserDemographics,
  UserGoals,
  UserPreferences
} from '@/types/nutrition';
import { User, Mail, Calendar, Ruler, Weight, Activity, Target, Heart, Apple, Settings } from 'lucide-react';

interface ProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ProfileDialog: React.FC<ProfileDialogProps> = ({ open, onOpenChange }) => {
  const { user, userProfile, updateUserProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');

  // Initialize form state
  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName || '');
      setBio(userProfile.bio || '');
    }
  }, [userProfile]);

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateUserProfile({
        displayName,
        bio
      });
      onOpenChange(false);
    } catch (error: any) {
      console.error('Failed to save profile:', error);
      alert(`Failed to save profile: ${error.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const formatCategory = (category: UserCategory) => {
    switch (category) {
      case UserCategory.CIS_WOMAN: return 'Cis Woman';
      case UserCategory.TRANS_WOMAN: return 'Trans Woman';
      case UserCategory.OTHER: return 'Other';
      default: return category;
    }
  };

  const formatActivityLevel = (level: string) => {
    return level.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const formatSubcategories = (subcategories: (WomenSubcategory | TransSubcategory | UniversalSubcategory)[]) => {
    return subcategories.map(sub => sub.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()));
  };

  const formatGoals = (goals: string[]) => {
    return goals.map(goal => goal.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()));
  };

  if (!userProfile) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-light">Profile</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Profile Header */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-6">
                <Avatar className="h-20 w-20">
                  <AvatarFallback className="text-2xl">
                    {displayName ? displayName.charAt(0).toUpperCase() : user?.email?.charAt(0).toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-4">
                  <div>
                    <Label htmlFor="displayName" className="text-base font-medium">Display Name</Label>
                    <Input
                      id="displayName"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Enter your display name"
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="bio" className="text-base font-medium">Bio</Label>
                    <Textarea
                      id="bio"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Tell us a bit about yourself..."
                      rows={3}
                      className="mt-2 resize-none"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="h-5 w-5" />
                Account Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium">{user?.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Member Since</p>
                    <p className="font-medium">{new Date(userProfile.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Identity & Demographics */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Heart className="h-5 w-5" />
                Identity & Demographics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Category</p>
                  <Badge variant="secondary" className="text-sm">
                    {formatCategory(userProfile.category)}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Age</p>
                  <p className="font-medium">{userProfile.demographics.age} years old</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Height</p>
                  <p className="font-medium flex items-center gap-1">
                    <Ruler className="h-4 w-4" />
                    {Math.floor(userProfile.demographics.height / 12)}' {userProfile.demographics.height % 12}"
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Weight</p>
                  <p className="font-medium flex items-center gap-1">
                    <Weight className="h-4 w-4" />
                    {userProfile.demographics.weight} lbs
                  </p>
                </div>
              </div>

              <Separator />

              <div>
                <p className="text-sm text-gray-500 mb-2">Activity Level</p>
                <p className="font-medium flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  {formatActivityLevel(userProfile.demographics.activityLevel)}
                </p>
              </div>

              {userProfile.subcategories.length > 0 && (
                <div>
                  <p className="text-sm text-gray-500 mb-2">Health Conditions</p>
                  <div className="flex flex-wrap gap-2">
                    {formatSubcategories(userProfile.subcategories).map((sub, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {sub}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Goals & Preferences */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Target className="h-5 w-5" />
                Goals & Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-gray-500 mb-2">Fitness Goals</p>
                <div className="flex flex-wrap gap-2">
                  {formatGoals(userProfile.goals.types).map((goal, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {goal}
                    </Badge>
                  ))}
                </div>
              </div>

              {userProfile.preferences.activityPreferences.length > 0 && (
                <div>
                  <p className="text-sm text-gray-500 mb-2">Preferred Activities</p>
                  <div className="flex flex-wrap gap-2">
                    {userProfile.preferences.activityPreferences.map((activity, index) => (
                      <Badge key={index} variant="outline" className="text-xs capitalize">
                        {activity.replace('_', ' ')}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <Separator />

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Tracking Mode</p>
                  <p className="font-medium flex items-center gap-2">
                    <Apple className="h-4 w-4" />
                    {userProfile.preferences.trackingMode === 'calories_macros' ? 'Calories + Macros' : 'Macros Only'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Chat Personality</p>
                  <p className="font-medium flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    {userProfile.preferences.personaTone?.charAt(0).toUpperCase() + userProfile.preferences.personaTone?.slice(1)}
                  </p>
                </div>
              </div>

              {userProfile.preferences.healthNotes && (
                <div>
                  <p className="text-sm text-gray-500 mb-2">Additional Health Notes</p>
                  <p className="text-sm bg-gray-50 p-3 rounded-md">{userProfile.preferences.healthNotes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end gap-3 pt-6 border-t">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProfileDialog;
