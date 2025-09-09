import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Heart, Lock, Eye, Database, Users, CheckCircle } from 'lucide-react';
import Logo from '@/components/Logo';

interface TermsOfServiceProps {
  onAccept: () => void;
  onDecline: () => void;
  onTermsAccepted?: () => Promise<void>;
}

export const TermsOfService: React.FC<TermsOfServiceProps> = ({ onAccept, onDecline, onTermsAccepted }) => {
  const [accepted, setAccepted] = useState(false);
  const [readToBottom, setReadToBottom] = useState(false);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollTop + clientHeight >= scrollHeight - 10) {
      setReadToBottom(true);
    }
  };

  const collectedInfo = [
    "Personal identity information (gender category, age)",
    "Body measurements (height, weight)",
    "Activity level and fitness preferences",
    "Health conditions and hormonal information",
    "Dietary needs and restrictions",
    "Fitness goals and targets",
    "Menstrual cycle data (for cis women)",
    "Hormone therapy duration (for trans women)",
    "Nutrition tracking preferences",
    "Chat personality preferences",
    "Health notes and additional context"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-purple-50 to-violet-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-emerald-200/20 to-purple-200/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-violet-200/20 to-emerald-200/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-pink-200/10 to-blue-200/10 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      <div className="w-full max-w-4xl relative z-10 animate-in fade-in-0 slide-in-from-bottom-4 duration-700">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex flex-col items-center gap-6 mb-6">
            <div className="relative animate-in fade-in-0 duration-1000">
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-purple-400 rounded-full blur-xl opacity-30 animate-pulse"></div>
              <Logo width={120} height={60} className="relative z-10 animate-in zoom-in-50 duration-1000" />
            </div>
            <div className="space-y-2">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-purple-600 bg-clip-text text-transparent animate-in fade-in-50 duration-1000 delay-300">
                Terms of Service & Privacy
              </h1>
              <div className="w-32 h-1 bg-gradient-to-r from-emerald-400 to-purple-400 rounded-full mx-auto animate-in slide-in-from-left-4 duration-700 delay-500"></div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <Card className="bg-white/40 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 animate-in fade-in-50 slide-in-from-right-4 duration-500">
          <CardHeader className="text-center pb-6">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Shield className="h-8 w-8 text-emerald-600 animate-pulse" />
              <CardTitle className="text-3xl font-light text-gray-800">Your Privacy & Our Promise</CardTitle>
            </div>
            <p className="text-lg font-light text-gray-600 max-w-2xl mx-auto">
              Before we begin your personalized wellness journey, please review how we handle your information.
            </p>
          </CardHeader>

          <CardContent className="space-y-8">
            {/* Scrollable Terms Content */}
            <div
              className="max-h-96 overflow-y-auto bg-white/60 backdrop-blur-sm rounded-2xl p-8 border border-white/30 shadow-inner"
              onScroll={handleScroll}
            >
              <div className="space-y-8 animate-in fade-in-50 duration-1000 delay-500">
                {/* Introduction */}
                <div className="text-center space-y-4">
                  <Heart className="h-12 w-12 text-pink-500 mx-auto animate-pulse" />
                  <h2 className="text-2xl font-light text-gray-800">Welcome to Nysa</h2>
                  <p className="text-lg font-light text-gray-600 leading-relaxed">
                    We're committed to providing you with the most personalized and supportive wellness experience possible.
                    Your privacy and trust are our top priorities.
                  </p>
                </div>

                {/* What We Collect */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <Database className="h-6 w-6 text-emerald-600 animate-pulse" />
                    <h3 className="text-xl font-semibold text-gray-800">Information We Collect</h3>
                  </div>
                  <p className="text-gray-600 font-light leading-relaxed">
                    To create your personalized experience, we collect and store the following information:
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {collectedInfo.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-3 p-4 bg-white/40 rounded-xl border border-white/20 animate-in slide-in-from-left-4 duration-500"
                        style={{ animationDelay: `${index * 100}ms` }}
                      >
                        <CheckCircle className="h-5 w-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700 font-light">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* How We Use It */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <Eye className="h-6 w-6 text-purple-600 animate-pulse" />
                    <h3 className="text-xl font-semibold text-gray-800">How We Use Your Information</h3>
                  </div>
                  <div className="space-y-4">
                    <div className="p-6 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl border border-purple-200/50">
                      <h4 className="font-semibold text-purple-800 mb-3">Personalized Experience</h4>
                      <p className="text-purple-700 font-light leading-relaxed">
                        All information is used exclusively to tailor your wellness journey, providing personalized
                        nutrition guidance, cycle-aware recommendations, and supportive conversations that adapt to your unique needs.
                      </p>
                    </div>
                    <div className="p-6 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl border border-emerald-200/50">
                      <h4 className="font-semibold text-emerald-800 mb-3">Better Support</h4>
                      <p className="text-emerald-700 font-light leading-relaxed">
                        Your data helps us understand your health context, enabling more accurate calorie calculations,
                        appropriate workout suggestions, and compassionate responses that consider your specific situation.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Privacy Promise */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <Lock className="h-6 w-6 text-blue-600 animate-pulse" />
                    <h3 className="text-xl font-semibold text-gray-800">Our Privacy Promise</h3>
                  </div>
                  <div className="space-y-4">
                    <div className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-200/50">
                      <div className="flex items-center gap-3 mb-3">
                        <Shield className="h-6 w-6 text-blue-600" />
                        <h4 className="font-semibold text-blue-800">Your Data is Safe</h4>
                      </div>
                      <p className="text-blue-700 font-light leading-relaxed">
                        We never sell, share, or monetize your personal information. Your data remains private and secure,
                        used only to enhance your experience with Nysa.
                      </p>
                    </div>
                    <div className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl border border-green-200/50">
                      <div className="flex items-center gap-3 mb-3">
                        <Users className="h-6 w-6 text-green-600" />
                        <h4 className="font-semibold text-green-800">Your Experience is Everything</h4>
                      </div>
                      <p className="text-green-700 font-light leading-relaxed">
                        Every piece of information you share is carefully considered to make your wellness journey
                        more supportive, accurate, and meaningful. We're here to help you thrive.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Final Note */}
                <div className="text-center space-y-4 p-6 bg-gradient-to-r from-gray-50 to-slate-50 rounded-2xl border border-gray-200/50">
                  <Heart className="h-8 w-8 text-pink-500 mx-auto animate-pulse" />
                  <p className="text-gray-700 font-light leading-relaxed">
                    By continuing, you're choosing a wellness companion that respects your privacy while
                    providing the most personalized support possible. Your trust means everything to us.
                  </p>
                </div>
              </div>
            </div>

            {/* Acceptance Section */}
            <div className="space-y-6 pt-6 border-t border-white/30">
              <div className="flex items-start space-x-3">
                <Checkbox
                  id="accept-terms"
                  checked={accepted}
                  onCheckedChange={(checked) => setAccepted(checked as boolean)}
                  className="border-2 border-gray-300 mt-1"
                  disabled={!readToBottom}
                />
                <div className="grid gap-1.5 leading-none">
                  <Label
                    htmlFor="accept-terms"
                    className="text-lg font-light text-gray-700 cursor-pointer"
                  >
                    I understand and accept these terms
                  </Label>
                  <p className="text-sm text-gray-500 font-light">
                    {!readToBottom && "Please scroll to the bottom to continue"}
                  </p>
                </div>
              </div>

              <div className="flex justify-center space-x-4">
                <Button
                  variant="outline"
                  onClick={onDecline}
                  className="px-8 py-3 bg-white/60 backdrop-blur-sm border-white/30 hover:bg-white/80 hover:border-white/50 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 text-gray-700 font-light"
                >
                  Decline
                </Button>
                <Button
                  onClick={async () => {
                    if (onTermsAccepted) {
                      await onTermsAccepted();
                    }
                    onAccept();
                  }}
                  disabled={!accepted || !readToBottom}
                  className="px-10 py-3 bg-gradient-to-r from-emerald-500 to-purple-600 hover:from-emerald-600 hover:to-purple-700 text-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed font-light"
                >
                  Accept & Continue
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
