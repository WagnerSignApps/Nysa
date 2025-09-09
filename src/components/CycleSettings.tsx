 "use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Settings } from 'lucide-react';
import { format } from 'date-fns';
import { CycleData } from '@/types/nutrition';
import { DEFAULT_CYCLE_LENGTH, DEFAULT_PERIOD_LENGTH } from '@/utils/cycle';
import { useAuth } from '@/contexts/AuthContext';
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface CycleSettingsProps {
  onCycleDataChange: (cycleData: CycleData) => void;
}

const CycleSettings: React.FC<CycleSettingsProps> = ({ onCycleDataChange }) => {
  const { user } = useAuth();
  const [cycleData, setCycleData] = useState<CycleData>({
    startDate: '',
    cycleLength: DEFAULT_CYCLE_LENGTH,
    periodLength: DEFAULT_PERIOD_LENGTH,
  });
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        // Prefer Firestore if signed in
        if (user) {
          const ref = doc(db, 'cycles', user.uid, 'current', 'settings');
          const snap = await getDoc(ref);
          if (snap.exists()) {
            const data = snap.data() as CycleData;
            setCycleData(data);
            if (data.startDate) setSelectedDate(new Date(data.startDate));
            return;
          }
        }
      } catch (e) {
        console.warn('Cycle settings fetch failed, falling back to localStorage', e);
      }
      const savedCycleData = localStorage.getItem('nysaCycleData');
      if (savedCycleData) {
        const parsed = JSON.parse(savedCycleData);
        setCycleData(parsed);
        if (parsed.startDate) setSelectedDate(new Date(parsed.startDate));
      }
    };
    load();
  }, [user]);

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      setSelectedDate(date);
      const newCycleData = {
        ...cycleData,
        startDate: format(date, 'yyyy-MM-dd'),
      };
      setCycleData(newCycleData);
      localStorage.setItem('nysaCycleData', JSON.stringify(newCycleData));
      onCycleDataChange(newCycleData);
      // Persist to Firestore if available
      if (user) {
        const ref = doc(db, 'cycles', user.uid, 'current', 'settings');
        setDoc(ref, newCycleData, { merge: true }).catch(() => {});
      }
      setIsOpen(false);
    }
  };

  const handleCycleLengthChange = (value: string) => {
    const length = parseInt(value) || DEFAULT_CYCLE_LENGTH;
    const newCycleData = { ...cycleData, cycleLength: length };
    setCycleData(newCycleData);
    localStorage.setItem('nysaCycleData', JSON.stringify(newCycleData));
    onCycleDataChange(newCycleData);
    if (user) {
      const ref = doc(db, 'cycles', user.uid, 'current', 'settings');
      setDoc(ref, newCycleData, { merge: true }).catch(() => {});
    }
  };

  const handlePeriodLengthChange = (value: string) => {
    const length = parseInt(value) || DEFAULT_PERIOD_LENGTH;
    const newCycleData = { ...cycleData, periodLength: length };
    setCycleData(newCycleData);
    localStorage.setItem('nysaCycleData', JSON.stringify(newCycleData));
    onCycleDataChange(newCycleData);
    if (user) {
      const ref = doc(db, 'cycles', user.uid, 'current', 'settings');
      setDoc(ref, newCycleData, { merge: true }).catch(() => {});
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-8">
      <div className="space-y-6">
        <div className="space-y-4">
          <Label htmlFor="start-date" className="text-lg font-light text-gray-700">Last Period Start Date</Label>
          <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full p-6 bg-white/60 backdrop-blur-sm border-white/30 rounded-2xl hover:bg-white/80 hover:border-white/50 transition-all duration-300 shadow-lg hover:shadow-xl text-lg font-light justify-start text-left"
              >
                <CalendarIcon className="mr-3 h-5 w-5 text-gray-500" />
                {selectedDate ? format(selectedDate, 'PPP') : 'Select your last period start date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 bg-white/90 backdrop-blur-md border-white/30 rounded-2xl shadow-xl" align="start">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={handleDateSelect}
                initialFocus
                className="rounded-2xl"
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-4">
            <Label htmlFor="cycle-length" className="text-lg font-light text-gray-700">Cycle Length (days)</Label>
            <Input
              id="cycle-length"
              type="number"
              min="21"
              max="35"
              value={cycleData.cycleLength}
              onChange={(e) => handleCycleLengthChange(e.target.value)}
              placeholder="28"
              className="bg-white/60 backdrop-blur-sm border-white/30 rounded-2xl px-6 py-4 text-lg font-light shadow-lg focus:bg-white/80 focus:border-white/50 transition-all duration-300"
            />
            <p className="text-sm text-gray-500 font-light">
              Typical range: 21-35 days
            </p>
          </div>

          <div className="space-y-4">
            <Label htmlFor="period-length" className="text-lg font-light text-gray-700">Period Length (days)</Label>
            <Input
              id="period-length"
              type="number"
              min="3"
              max="7"
              value={cycleData.periodLength}
              onChange={(e) => handlePeriodLengthChange(e.target.value)}
              placeholder="5"
              className="bg-white/60 backdrop-blur-sm border-white/30 rounded-2xl px-6 py-4 text-lg font-light shadow-lg focus:bg-white/80 focus:border-white/50 transition-all duration-300"
            />
            <p className="text-sm text-gray-500 font-light">
              Typical range: 3-7 days
            </p>
          </div>
        </div>

        {cycleData.startDate && (
          <div className="p-8 bg-gradient-to-r from-emerald-50 to-emerald-100/50 backdrop-blur-sm border border-emerald-200/50 rounded-2xl shadow-lg">
            <h4 className="font-semibold text-emerald-800 mb-4 text-lg">Cycle Summary</h4>
            <div className="text-base text-emerald-700 space-y-2">
              <p className="flex items-center gap-3">
                <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                Started: {format(new Date(cycleData.startDate), 'MMM dd, yyyy')}
              </p>
              <p className="flex items-center gap-3">
                <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                Cycle: {cycleData.cycleLength} days
              </p>
              <p className="flex items-center gap-3">
                <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                Period: {cycleData.periodLength} days
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CycleSettings;
