"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2, GraduationCap, Home } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { VSCBackground } from '@/components/ui/vsc-background';

interface LoginPageProps {
  onSwitchToRegister: () => void;
}

export function LoginPage({ onSwitchToRegister }: LoginPageProps) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [clickCount, setClickCount] = useState(0);
  const [showOwnerLogin, setShowOwnerLogin] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleIconClick = () => {
    const newCount = clickCount + 1;
    setClickCount(newCount);

    if (newCount >= 50) {
      setShowOwnerLogin(true);
      setClickCount(0);
    }

    setTimeout(() => setClickCount(0), 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(phone, password);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'فشل تسجيل الدخول');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#1e1e1e] animate-fade-in relative overflow-hidden text-[#cccccc] selection:bg-[#007acc]/30 font-sans">
      {/* Shared VS Code Dark Background - Sync with Home */}
      <VSCBackground opacity={0.1} showFloatingCards={true} />
      
      {/* Navigation */}
      <nav className="relative z-20 w-full px-4 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-2 hover:opacity-80 transition-all duration-300 group">
            <div className="w-10 h-10 rounded-xl bg-[#007acc] flex items-center justify-center border border-[#3e3e42] shadow-lg group-hover:shadow-[#007acc]/40 transition-all duration-300">
              <GraduationCap className="w-5 h-5 text-white group-hover:rotate-12 transition-transform duration-300" />
            </div>
            <span className="text-lg font-black text-white">معلمينك</span>
          </button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push('/')}
            className="border-[#3e3e42] bg-[#252526]/50 text-white hover:bg-[#252526] hover:border-[#3e3e42] transition-all rounded-xl h-10 px-4">
            <Home className="w-4 h-4 ml-2" />
            <span className="font-bold">الرئيسية</span>
          </Button>
        </div>
      </nav>

      {/* Form */}
      <div className="flex-1 flex items-center justify-center p-4 relative z-10">
        <Card className="w-full max-w-md p-6 sm:p-8 bg-[#252526] backdrop-blur-2xl border border-[#3e3e42] shadow-2xl animate-scale-in rounded-3xl">
          <div className="flex flex-col items-center mb-6 sm:mb-8">
            <div
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#007acc]/10 flex items-center justify-center mb-3 sm:mb-4 border border-[#3e3e42] shadow-lg cursor-pointer hover:bg-[#007acc]/20 transition-all active:scale-95 group"
              onClick={handleIconClick}
            >
              <GraduationCap className="w-7 h-7 sm:w-8 sm:h-8 text-[#007acc] animate-icon-bounce" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white text-center tracking-tight">مِنَصَّةِ مُعَلِّمِيكَ</h1>
            <p className="text-[#cccccc]/80 mt-2 text-sm sm:text-base font-bold">
              {showOwnerLogin ? 'تسجيل دخول المالك 🔐' : 'تسجيل الدخول'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
            <div className="space-y-2 animate-slide-up">
              <Label htmlFor="phone" className="text-[#cccccc] font-bold">رقم الهاتف</Label>
              <Input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01234567890"
                required
                disabled={loading}
                className="text-right w-full bg-[#1e1e1e] border-[#3e3e42] text-white placeholder:text-[#cccccc]/30 focus:border-[#007acc]"
                dir="ltr"
              />
            </div>

            <div className="space-y-2 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <Label htmlFor="password" className="text-[#cccccc] font-bold">كلمة المرور</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                disabled={loading}
                className="w-full bg-[#1e1e1e] border-[#3e3e42] text-white placeholder:text-[#cccccc]/30 focus:border-[#007acc]"
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm text-center animate-shake">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full transition-all hover:scale-105 bg-[#007acc] hover:bg-[#007acc]/90 text-white font-black" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                  جارٍ تسجيل الدخول...
                </>
              ) : (
                'تسجيل الدخول'
              )}
            </Button>

            <div className="text-center pt-3 sm:pt-4">
              <button
                type="button"
                onClick={onSwitchToRegister}
                className="text-[#007acc] hover:underline text-sm transition-colors font-bold"
                disabled={loading}
              >
                ليس لديك حساب؟ سجل الآن
              </button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
