"use client";

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loader2, SendHorizontal, Camera, Dumbbell, MessageSquare, Sparkles } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { CycleData, CyclePhase, UserProfile } from '@/types/nutrition';
import { getCurrentCyclePhase } from '@/utils/cycle';
import { coachReply, ChatMessage, CoachContext } from '@/services/nysaCoach';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import FoodScanner from '@/components/FoodScanner';
import Logo from '@/components/Logo';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface NysaChatProps {
  cycleData: CycleData | null;
  totals: { calories: number; protein: number; carbs: number; fat: number };
  totalBurned: number;
  calorieGoal: number;
  shouldShowCalories: boolean;
  onFoodDetected: (nutrition: any) => void;
  onLogWorkout: (name: string, duration: number, intensity: 'low' | 'medium' | 'high') => void;
}

const STORAGE_KEY = 'nysaChatHistory';

const NysaChat: React.FC<NysaChatProps> = ({ cycleData, totals, totalBurned, calorieGoal, shouldShowCalories, onFoodDetected, onLogWorkout }) => {
  const { userProfile } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const [openPhoto, setOpenPhoto] = useState(false);
  const [openWorkout, setOpenWorkout] = useState(false);
  const [workoutForm, setWorkoutForm] = useState({ name: '', duration: '', intensity: 'medium' as 'low' | 'medium' | 'high' });

  const dayPhase: CyclePhase | undefined = useMemo(() => {
    if (!cycleData?.startDate) return undefined;
    return getCurrentCyclePhase(cycleData).phase;
  }, [cycleData]);

  const coachCtx: CoachContext = useMemo(() => ({
    userProfile: userProfile as UserProfile | null,
    cycleData,
    dayPhase,
    shouldShowCalories,
    totals,
    totalBurned,
    calorieGoal,
  }), [userProfile, cycleData, dayPhase, shouldShowCalories, totals, totalBurned, calorieGoal]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setMessages(JSON.parse(raw));
      } else {
        // Seed a gentle welcome that matches persona
        const tone = userProfile?.preferences?.personaTone || 'balanced';
        const introMap: Record<string, string> = {
          gentle: 'I\'m here with you. One steady step at a time.',
          balanced: 'Welcome back. Let\'s focus on what moves you today.',
          firm: 'We\'re showing up. Short, solid steps — now.',
        };
        const seed: ChatMessage = { role: 'assistant', content: `${introMap[tone]} Ask me for food ideas, training tweaks, or recovery tips.` };
        setMessages([seed]);
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {}
  }, [messages]);

  useEffect(() => {
    // Auto-scroll to bottom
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
    } catch (e: any) {
      setMessages((m) => [...m, { role: 'assistant', content: 'I had trouble responding. Please try again.' }]);
      console.error('Coach error:', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-purple-600" />
          <CardTitle>Coach & Chat</CardTitle>
        </div>
        <div className="flex gap-2 items-center">
          {dayPhase && <Badge variant="secondary" className="capitalize">{dayPhase}</Badge>}
          {userProfile?.preferences?.edRecovery && <Badge variant="outline">Compassion Mode</Badge>}
          {!shouldShowCalories && <Badge variant="outline">Macros Only</Badge>}
        </div>
      </CardHeader>
      <CardContent>
        <div ref={listRef} className="h-72 overflow-y-auto space-y-3 p-2 bg-gray-50 rounded">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'assistant' ? 'justify-start' : 'justify-end'}`}>
              <div className={`${m.role === 'assistant' ? 'bg-white' : 'bg-purple-600 text-white'} rounded-lg px-3 py-2 shadow-sm max-w-[80%] whitespace-pre-line`}>
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-gray-500 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" /> Nysa is thinking...
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="gap-2">
        <Input
          placeholder="Ask about meals, training, recovery..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' ? onSend() : undefined}
        />
        <Button onClick={onSend} disabled={loading || !input.trim()}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <SendHorizontal className="h-4 w-4" />}
        </Button>
        <Button variant="outline" size="icon" title="Suggestions" onClick={() => setInput('I missed yesterday. What\'s one small step today?')}>
          <Sparkles className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
};

export default NysaChat;
