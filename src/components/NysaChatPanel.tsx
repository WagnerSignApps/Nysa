"use client";

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loader2, SendHorizontal, Camera, Dumbbell, User, Maximize2, Minimize2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { CycleData, CyclePhase, UserProfile } from '@/types/nutrition';
import { getCurrentCyclePhase } from '@/utils/cycle';
import { coachReply, ChatMessage, CoachContext } from '@/services/nysaCoach';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import FoodScanner from '@/components/FoodScanner';
import Logo from '@/components/Logo';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface NysaChatPanelProps {
  cycleData: CycleData | null;
  totals: { calories: number; protein: number; carbs: number; fat: number };
  totalBurned: number;
  calorieGoal: number;
  shouldShowCalories: boolean;
  onFoodDetected: (nutrition: any) => void;
  onLogWorkout: (name: string, duration: number, intensity: 'low' | 'medium' | 'high') => void;
  userId?: string;
}

const STORAGE_KEY = 'nysaChatHistory';

const NysaChatPanel: React.FC<NysaChatPanelProps> = ({ cycleData, totals, totalBurned, calorieGoal, shouldShowCalories, onFoodDetected, onLogWorkout }) => {
  const { userProfile, user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const [openPhoto, setOpenPhoto] = useState(false);
  const [openWorkout, setOpenWorkout] = useState(false);
  const [workoutForm, setWorkoutForm] = useState({ name: '', duration: '', intensity: 'medium' as 'low' | 'medium' | 'high' });
  const [isExpanded, setIsExpanded] = useState(false);

  const dayPhase: CyclePhase | undefined = useMemo(() => {
    if (!cycleData?.startDate) return undefined;
    return getCurrentCyclePhase(cycleData).phase;
  }, [cycleData]);

  const coachCtx: CoachContext = useMemo(() => {
    // Extract estrogen information from user profile
    const estrogenSubcategories = userProfile?.subcategories?.filter(sub =>
      sub.toString().includes('estrogen')
    ) || [];

    let estrogenInfo = undefined;
    if (userProfile?.category === 'trans_woman') {
      estrogenInfo = {
        isTaking: estrogenSubcategories.length > 0,
        duration: userProfile.preferences?.healthNotes?.toLowerCase() || '',
        dosage: estrogenSubcategories.length > 0 ? estrogenSubcategories[0].toString().replace('estrogen_', '') : ''
      };
    }

    return {
      userProfile: userProfile as UserProfile | null,
      cycleData,
      dayPhase,
      shouldShowCalories,
      totals,
      totalBurned,
      calorieGoal,
      nysaDecFields: userProfile?.nysaDecFields,
      estrogenInfo
    };
  }, [userProfile, cycleData, dayPhase, shouldShowCalories, totals, totalBurned, calorieGoal]);

  useEffect(() => {
    // Clear chat history on page refresh for a fresh start
    localStorage.removeItem(STORAGE_KEY);

    // Always start with a fresh welcome message
    const tone = userProfile?.preferences?.personaTone || 'balanced';
    const introMap: Record<string, string> = {
      gentle: "I'm here with you. One steady step at a time.",
      balanced: "Welcome back. Let's focus on what moves you today.",
      firm: "We're showing up. Short, solid steps — now.",
    };
    const seed: ChatMessage = { role: 'assistant', content: `${introMap[tone]} Ask me for food ideas, training tweaks, or recovery tips.` };
    setMessages([seed]);
  }, [userProfile?.preferences?.personaTone]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {}
  }, [messages]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  const onSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg: ChatMessage = { role: 'user', content: input.trim() };
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const reply = await coachReply(messages, userMsg.content, coachCtx);
      setMessages((m) => [...m, { role: 'assistant', content: reply.content }]);

      // Handle NYSA DEC fields if present
      if (reply.nysaDecFields && reply.nysaDecFields.length > 0) {
        // Here you would typically update the user's Firestore document
        // For now, we'll just log them
        console.log('NYSA DEC Fields:', reply.nysaDecFields);
      }
    } catch (e: any) {
      setMessages((m) => [...m, { role: 'assistant', content: 'I had trouble responding. Please try again.' }]);
      console.error('Coach error:', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Normal Chat Panel */}
      <Card className="w-full bg-white/60 backdrop-blur-sm border-0 shadow-lg h-full flex flex-col">
        <CardHeader className="text-center pb-6">
          <div className="flex flex-col items-center gap-4">
            <div className="flex items-center justify-center gap-4 w-full">
              <Logo width={150} height={75} />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="ml-4 p-2 hover:bg-purple-50 rounded-full transition-all duration-200"
            >
                {isExpanded ? (
                  <Minimize2 className="h-5 w-5 text-purple-600" />
                ) : (
                  <Maximize2 className="h-5 w-5 text-purple-600" />
                )}
              </Button>
            </div>
            <CardTitle>
              <span className="text-4xl font-quicksand font-semibold bg-gradient-to-r from-purple-600 to-violet-500 bg-clip-text text-transparent">NYSA</span>
            </CardTitle>
            <div className="flex gap-2 items-center justify-center flex-wrap">
              {dayPhase && <Badge variant="secondary" className="capitalize bg-purple-100 text-purple-700 border-purple-200">{dayPhase}</Badge>}
              {userProfile?.preferences?.edRecovery && <Badge variant="outline" className="border-purple-200 text-purple-700">Compassion Mode</Badge>}
              {!shouldShowCalories && <Badge variant="outline" className="border-purple-200 text-purple-700">Macros Only</Badge>}
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col min-h-0">
          <div ref={listRef} className="flex-1 overflow-y-auto space-y-4 p-4 bg-gradient-to-b from-gray-50/80 to-white/60 rounded-2xl border border-gray-100/50">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'assistant' ? 'justify-start' : 'justify-end'}`}>
                <div className={`${m.role === 'assistant' ? 'bg-white/90 border border-gray-100' : 'bg-gradient-to-r from-purple-500 to-purple-600 text-white'} rounded-2xl px-4 py-3 shadow-sm max-w-[85%] whitespace-pre-line text-sm leading-relaxed`}>
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-3 text-gray-500 text-sm bg-white/60 rounded-xl px-3 py-2 w-fit">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Nysa is thinking...</span>
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter className="gap-3 flex-col sm:flex-row sm:items-center sm:gap-3 pt-6">
          <div className="flex-1 w-full sm:w-auto">
            <Input
              placeholder="Ask about meals, training, recovery..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' ? onSend() : undefined}
              className="w-full bg-white/80 border-gray-200 focus:border-purple-300 focus:ring-purple-200"
            />
          </div>
          <Button
            onClick={onSend}
            disabled={loading || !input.trim()}
            className="w-full sm:w-auto bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-md hover:shadow-lg transition-all duration-200"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <SendHorizontal className="h-4 w-4" />}
          </Button>
          <div className="w-full sm:w-auto flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpenPhoto(true)}
              className="flex-1 sm:flex-none bg-white/80 border-gray-200 hover:border-purple-300 hover:bg-purple-50/50 transition-all duration-200"
            >
              <Camera className="h-4 w-4 mr-2" /> Analyze Photo
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpenWorkout(true)}
              className="flex-1 sm:flex-none bg-white/80 border-gray-200 hover:border-purple-300 hover:bg-purple-50/50 transition-all duration-200"
            >
              <Dumbbell className="h-4 w-4 mr-2" /> Analyze Workout
            </Button>
          </div>
        </CardFooter>
      </Card>

      {/* Expanded Full-Screen Chat */}
      {isExpanded && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-500">
          <div className="w-full max-w-4xl h-[90vh] bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 flex flex-col animate-in slide-in-from-bottom-4 duration-700 ease-out">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div className="flex items-center gap-4">
                <Logo width={120} height={60} />
                <div>
                  <h2 className="text-2xl font-quicksand font-semibold bg-gradient-to-r from-purple-600 to-violet-500 bg-clip-text text-transparent">NYSA</h2>
                  <div className="flex gap-2 items-center flex-wrap">
                    {dayPhase && <Badge variant="secondary" className="capitalize bg-purple-100 text-purple-700 border-purple-200 text-xs">{dayPhase}</Badge>}
                    {userProfile?.preferences?.edRecovery && <Badge variant="outline" className="border-purple-200 text-purple-700 text-xs">Compassion Mode</Badge>}
                    {!shouldShowCalories && <Badge variant="outline" className="border-purple-200 text-purple-700 text-xs">Macros Only</Badge>}
                  </div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsExpanded(false)}
                className="p-2 hover:bg-purple-50 rounded-full transition-all duration-200"
              >
                <Minimize2 className="h-5 w-5 text-purple-600" />
              </Button>
            </div>

            <div className="flex-1 flex flex-col min-h-0 p-6">
              <div ref={listRef} className="flex-1 overflow-y-auto space-y-6 p-4 bg-gradient-to-b from-gray-50/60 to-white/80 rounded-2xl border border-gray-100/30">
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'assistant' ? 'justify-start' : 'justify-end'}`}>
                    <div className={`${m.role === 'assistant' ? 'bg-white border border-gray-100' : 'bg-gradient-to-r from-purple-500 to-purple-600 text-white'} rounded-2xl px-6 py-4 shadow-md max-w-[90%] whitespace-pre-line text-base leading-relaxed`}>
                      {m.content}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex items-center gap-3 text-gray-500 text-base bg-white/80 rounded-xl px-4 py-3 w-fit shadow-sm">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Nysa is thinking...</span>
                  </div>
                )}
              </div>
            </div>

            <div className="p-6 border-t border-gray-100">
              <div className="flex gap-4 items-end">
                <div className="flex-1">
                  <Input
                    placeholder="Ask about meals, training, recovery..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' ? onSend() : undefined}
                    className="w-full bg-white border-gray-200 focus:border-purple-300 focus:ring-purple-200 text-base py-3"
                  />
                </div>
                <Button
                  onClick={onSend}
                  disabled={loading || !input.trim()}
                  className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-200 px-6 py-3"
                >
                  {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <SendHorizontal className="h-5 w-5" />}
                </Button>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpenPhoto(true)}
                    className="bg-white border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all duration-200 px-4 py-3"
                  >
                    <Camera className="h-5 w-5 mr-2" /> Photo
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpenWorkout(true)}
                    className="bg-white border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all duration-200 px-4 py-3"
                  >
                    <Dumbbell className="h-5 w-5 mr-2" /> Workout
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Analyze Photo Modal */}
      <Dialog open={openPhoto} onOpenChange={setOpenPhoto}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Analyze Photo</DialogTitle>
          </DialogHeader>
          <FoodScanner onFoodDetected={(n) => { onFoodDetected(n); setOpenPhoto(false); }} />
        </DialogContent>
      </Dialog>

      {/* Analyze Workout Modal */}
      <Dialog open={openWorkout} onOpenChange={setOpenWorkout}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Analyze Workout</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="w-name">Workout Name</Label>
              <Input id="w-name" placeholder="e.g., Running, Yoga, Weightlifting"
                value={workoutForm.name}
                onChange={(e) => setWorkoutForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div>
              <Label htmlFor="w-duration">Duration (minutes)</Label>
              <Input id="w-duration" type="number" placeholder="30"
                value={workoutForm.duration}
                onChange={(e) => setWorkoutForm((f) => ({ ...f, duration: e.target.value }))} />
            </div>
            <div>
              <Label>Intensity</Label>
              <Select value={workoutForm.intensity} onValueChange={(v) => setWorkoutForm((f) => ({ ...f, intensity: v as any }))}>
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
              <Button variant="outline" onClick={() => setOpenWorkout(false)}>Cancel</Button>
              <Button onClick={() => {
                const dur = parseInt(workoutForm.duration);
                if (!workoutForm.name || !dur) return;
                onLogWorkout(workoutForm.name, dur, workoutForm.intensity);
                setOpenWorkout(false);
                setWorkoutForm({ name: '', duration: '', intensity: 'medium' });
              }}>Log Workout</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default NysaChatPanel;
