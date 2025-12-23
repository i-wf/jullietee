"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2, GraduationCap, Building2, Home, ArrowRight, Check, Info, Lock, Gift } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { VSCBackground } from '@/components/ui/vsc-background';

interface RegisterPageProps {
  onSwitchToLogin: () => void;
}

const GRADES = [
  { value: '4-primary', label: 'الصف الرابع الابتدائي' },
  { value: '5-primary', label: 'الصف الخامس الابتدائي' },
  { value: '6-primary', label: 'الصف السادس الابتدائي' },
  { value: '1-preparatory', label: 'الصف الأول الإعدادي' },
  { value: '2-preparatory', label: 'الصف الثاني الإعدادي' },
  { value: '3-preparatory', label: 'الصف الثالث الإعدادي' },
  { value: '1-secondary', label: 'الصف الأول الثانوي' },
  { value: '2-secondary', label: 'الصف الثاني الثانوي' },
  { value: '3-secondary', label: 'الصف الثالث الثانوي' },
];

const SUBSCRIPTION_BENEFITS = {
  basic: [
    'إنشاء حتى 5 دروس',
    'تحميل الفيديوهات',
    'نظام الواجبات',
    'متابعة الطلاب'
  ],
  premium: [
    'دروس غير محدودة',
    'تحميل الفيديوهات والصور',
    'نظام الواجبات والاختبارات',
    'متابعة تقدم الطلاب',
    'الذكاء الاصطناعي',
    'التحليلات المتقدمة',
    'الدعم الفوري'
  ]
};

export function RegisterPage({ onSwitchToLogin }: RegisterPageProps) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'student' | 'teacher' | 'secretary' | 'owner'>('student');
  const [grade, setGrade] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [parentPhone2, setParentPhone2] = useState('');
  const [subscriptionPlan, setSubscriptionPlan] = useState<'basic' | 'premium'>('basic');
  const [showSubscriptionInfo, setShowSubscriptionInfo] = useState(false);
  const [accessCode, setAccessCode] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [centerName, setCenterName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showCenterRegister, setShowCenterRegister] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (role === 'teacher') {
        if (!phone || !password || !name || !accessCode) {
          setError('يرجى ملء جميع الحقول المطلوبة بما في ذلك كود الاشتراك');
          setLoading(false);
          return;
        }

        // We will call the registration API directly now
      }

      if (role === 'secretary' && !accessCode) {
        setError('يرجى إدخال كود المعلم');
        setLoading(false);
        return;
      }

      const data: any = { phone, password, name, role, referralCode };
      if (role === 'student') {
        data.grade = grade;
        data.parentPhone = parentPhone;
        if (parentPhone2) {
          data.parentPhone2 = parentPhone2;
        }
      }
      if (role === 'owner') {
        data.centerName = centerName;
        data.accessCode = accessCode;
      }
      // Pass teacher code for secretary or registration code for teacher
      if (role === 'secretary') {
        data.teacherCode = accessCode;
      }
      if (role === 'teacher') {
        data.invitationCode = accessCode;
        data.subscriptionPlan = subscriptionPlan;
      }

      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const userData = await response.json();

      if (!response.ok) {
        throw new Error(userData.error || 'فشل التسجيل');
      }

      await register(data);
    } catch (err: any) {
      setError(err.message || 'فشل التسجيل');
    } finally {
      setLoading(false);
    }
  };

  if (showCenterRegister) {
    return (
      <div className="min-h-screen flex flex-col bg-[#1e1e1e] animate-fade-in relative overflow-hidden text-[#cccccc] selection:bg-[#007acc]/30 font-sans">
        <VSCBackground opacity={0.15} showFloatingCards={true} />

        <nav className="relative z-20 w-full px-4 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <button
              onClick={() => setShowCenterRegister(false)}
              className="flex items-center gap-2 text-[#cccccc]/80 hover:text-white transition-all duration-300">
              <ArrowRight className="w-5 h-5" />
              <span className="text-sm font-bold">رجوع</span>
            </button>
            <button
              onClick={() => router.push('/')}
              className="flex items-center gap-2 hover:opacity-80 transition-all duration-300 group">
              <div className="w-10 h-10 rounded-xl bg-[#007acc] flex items-center justify-center border border-[#3e3e42] shadow-lg group-hover:shadow-[#007acc]/40 transition-all duration-300">
                <GraduationCap className="w-5 h-5 text-white group-hover:rotate-12 transition-transform duration-300" />
              </div>
            </button>
          </div>
        </nav>
        <div className="flex-1 flex items-center justify-center p-4 relative z-10">
          <Card className="w-full max-w-md p-6 sm:p-8 bg-[#252526] backdrop-blur-2xl border border-[#3e3e42] shadow-2xl animate-scale-in rounded-3xl">
            <div className="flex flex-col items-center mb-6 sm:mb-8">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#007acc]/10 flex items-center justify-center mb-3 sm:mb-4 border border-[#3e3e42] shadow-lg">
                <Building2 className="w-7 h-7 sm:w-8 sm:h-8 text-[#007acc] animate-icon-bounce" />
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white text-center">تسجيل سنتر جديد</h1>
              <p className="text-[#cccccc]/80 mt-2 text-sm sm:text-base text-center font-bold">أدخل بيانات السنتر للتسجيل</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
              <input type="hidden" value="owner" />
              <div className="space-y-2 animate-slide-up">
                <Label htmlFor="centerName" className="text-[#cccccc] font-bold">اسم السنتر</Label>
                <Input
                  id="centerName"
                  type="text"
                  value={centerName}
                  onChange={(e) => setCenterName(e.target.value)}
                  placeholder="أدخل اسم السنتر"
                  required
                  disabled={loading}
                  className="text-right w-full bg-[#1e1e1e] border-[#3e3e42] text-white placeholder:text-[#cccccc]/30 focus:border-[#007acc]"
                />
              </div>
              <div className="space-y-2 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                <Label htmlFor="ownerName" className="text-[#cccccc] font-bold">اسم صاحب السنتر</Label>
                <Input
                  id="ownerName"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="أدخل اسم صاحب السنتر"
                  required
                  disabled={loading}
                  className="text-right w-full bg-[#1e1e1e] border-[#3e3e42] text-white placeholder:text-[#cccccc]/30 focus:border-[#007acc]"
                />
              </div>
              <div className="space-y-2 animate-slide-up" style={{ animationDelay: '0.2s' }}>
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
              <div className="space-y-2 animate-slide-up" style={{ animationDelay: '0.3s' }}>
                <Label htmlFor="password" title="كلمة المرور يجب أن تكون 6 أحرف على الأقل" className="text-[#cccccc] font-bold">كلمة المرور</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  disabled={loading}
                  autoComplete="off"
                  className="w-full bg-[#1e1e1e] border-[#3e3e42] text-white placeholder:text-[#cccccc]/30 focus:border-[#007acc]"
                />
              </div>
              <div className="space-y-2 animate-slide-up" style={{ animationDelay: '0.4s' }}>
                <Label htmlFor="accessCode" className="text-[#cccccc] font-bold">كود الدخول</Label>
                <Input
                  id="accessCode"
                  type="text"
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value)}
                  placeholder="أدخل كود الدخول الخاص بالسنتر"
                  required
                  disabled={loading}
                  className="text-right w-full bg-[#1e1e1e] border-[#3e3e42] text-white placeholder:text-[#cccccc]/30 focus:border-[#007acc]"
                />
                <p className="text-xs text-[#cccccc]/60 font-medium">الكود موجود في صفحة الـ Owner</p>
              </div>
              {error && (
                <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm text-center animate-shake">
                  {error}
                </div>
              )}
              <Button
                type="submit"
                className="w-full transition-all hover:scale-105 bg-[#007acc] hover:bg-[#007acc]/90 text-white font-black"
                disabled={loading}
                onClick={() => setRole('owner')}>
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                    جارٍ التسجيل...
                  </>
                ) : (
                  <>
                    <Building2 className="w-4 h-4 ml-2" />
                    تسجيل السنتر
                  </>
                )}
              </Button>
            </form>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#1e1e1e] animate-fade-in relative overflow-hidden text-[#cccccc] selection:bg-[#007acc]/30 font-sans">
      <VSCBackground opacity={0.1} showFloatingCards={true} />


      <nav className="relative z-20 w-full px-4 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-center">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-2 hover:opacity-80 transition-all duration-300 group">
            <div className="w-10 h-10 rounded-xl bg-[#007acc] flex items-center justify-center shadow-lg shadow-[#007acc]/20 border border-[#007acc]/30 group-hover:scale-110 transition-transform">
              <GraduationCap className="w-5 h-5 text-white group-hover:rotate-12 transition-transform duration-300" />
            </div>
            <span className="text-lg font-bold text-white">معلمينك</span>
            <Home className="w-5 h-5 text-gray-400 group-hover:text-white transition-colors ml-2" />
          </button>
        </div>
      </nav>

      <div className="flex-1 flex items-center justify-center p-4 relative z-10">
        <Card className="w-full max-w-md p-6 sm:p-8 bg-[#252526] backdrop-blur-2xl border border-[#3e3e42] shadow-2xl animate-scale-in rounded-3xl">
          <div className="flex flex-col items-center mb-6 sm:mb-8">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#007acc]/10 flex items-center justify-center mb-3 sm:mb-4 border border-[#007acc]/30 shadow-lg">
              <GraduationCap className="w-7 h-7 sm:w-8 sm:h-8 text-[#007acc] animate-icon-bounce" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white text-center">مِنَصَّةِ مُعَلِّمِيكَ</h1>
            <p className="text-gray-400 mt-2 text-sm sm:text-base font-bold">إنشاء حساب جديد</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
            <div className="space-y-2 animate-slide-up">
              <Label htmlFor="name" className="text-gray-300 font-bold">الاسم</Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="أدخل اسمك"
                required
                disabled={loading}
                className="text-right w-full bg-[#1e1e1e] border-[#3e3e42] text-white placeholder:text-gray-600 focus:border-[#007acc] transition-colors"
              />
            </div>

            <div className="space-y-2 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <Label htmlFor="phone" className="text-gray-300 font-bold">رقم الهاتف</Label>
              <Input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01234567890"
                required
                disabled={loading}
                className="text-right w-full bg-[#1e1e1e] border-[#3e3e42] text-white placeholder:text-gray-600 focus:border-[#007acc] transition-colors"
                dir="ltr"
              />
            </div>

            <div className="space-y-2 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <Label htmlFor="password" title="كلمة المرور يجب أن تكون 6 أحرف على الأقل" className="text-gray-300 font-bold">كلمة المرور</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                disabled={loading}
                autoComplete="off"
                className="w-full bg-[#1e1e1e] border-[#3e3e42] text-white placeholder:text-gray-600 focus:border-[#007acc] transition-colors"
              />
            </div>

            <div className="space-y-2 animate-slide-up" style={{ animationDelay: '0.25s' }}>
              <div className="flex items-center justify-between">
                <Label htmlFor="referralCode" className="text-gray-300 font-bold">كود الدعوة (اختياري)</Label>
                <Gift className="w-4 h-4 text-[#007acc]" />
              </div>
              <Input
                id="referralCode"
                type="text"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value)}
                placeholder="أدخل كود الدعوة إذا كان معك"
                disabled={loading}
                className="text-right w-full bg-[#1e1e1e] border-[#3e3e42] text-white placeholder:text-gray-600 focus:border-[#007acc] transition-colors uppercase font-mono"
              />
            </div>

            <div className="space-y-2 animate-slide-up w-full" style={{ animationDelay: '0.3s' }}>
              <Label htmlFor="role" className="text-gray-300 font-bold">نوع الحساب</Label>
              <Select value={role} onValueChange={(value: any) => setRole(value)} disabled={loading}>
                <SelectTrigger id="role" className="w-full bg-[#1e1e1e] border-[#3e3e42] text-white">
                  <SelectValue placeholder="اختر نوع الحساب" />
                </SelectTrigger>
                <SelectContent className="w-full bg-[#252526] border-[#3e3e42]">
                  <SelectItem value="student" className="text-white hover:bg-[#3e3e42]">طالب</SelectItem>
                  <SelectItem value="teacher" className="text-white hover:bg-[#3e3e42]">معلم</SelectItem>
                  <SelectItem value="secretary" className="text-white hover:bg-[#3e3e42]">سكرتير</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {role === 'student' && (
              <>
                <div className="space-y-2 animate-scale-in w-full">
                  <Label htmlFor="grade" className="text-gray-300 font-bold">الصف الدراسي</Label>
                  <Select value={grade} onValueChange={setGrade} disabled={loading}>
                    <SelectTrigger id="grade" className="w-full bg-[#1e1e1e] border-[#3e3e42] text-white">
                      <SelectValue placeholder="اختر الصف الدراسي" />
                    </SelectTrigger>
                    <SelectContent className="w-full bg-[#252526] border-[#3e3e42]">
                      {GRADES.map((g) => (
                        <SelectItem key={g.value} value={g.value} className="text-white hover:bg-[#3e3e42]">
                          {g.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2 animate-scale-in">
                  <Label htmlFor="parentPhone" className="text-gray-300 font-bold">رقم ولي الأمر (الأول)</Label>
                  <Input
                    id="parentPhone"
                    type="tel"
                    value={parentPhone}
                    onChange={(e) => setParentPhone(e.target.value)}
                    placeholder="01234567890"
                    required
                    disabled={loading}
                    className="text-right w-full bg-[#1e1e1e] border-[#3e3e42] text-white placeholder:text-gray-600 focus:border-[#007acc] transition-colors"
                    dir="ltr"
                  />
                </div>

                <div className="space-y-2 animate-scale-in">
                  <Label htmlFor="parentPhone2" className="text-gray-300 font-bold">رقم ولي الأمر (الثاني - اختياري)</Label>
                  <Input
                    id="parentPhone2"
                    type="tel"
                    value={parentPhone2}
                    onChange={(e) => setParentPhone2(e.target.value)}
                    placeholder="01234567890"
                    disabled={loading}
                    className="text-right w-full bg-[#1e1e1e] border-[#3e3e42] text-white placeholder:text-gray-600 focus:border-[#007acc] transition-colors"
                    dir="ltr"
                  />
                </div>
              </>
            )}

            {(role === 'teacher' || role === 'secretary') && (
              <div className="space-y-3 animate-scale-in">
                <Label className="text-gray-300 text-center block font-bold">اختر خطة الاشتراك</Label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSubscriptionPlan('basic')}
                    className={`p-4 rounded-xl border-2 transition-all duration-300 ${subscriptionPlan === 'basic'
                      ? 'border-[#007acc] bg-[#007acc]/20 shadow-lg shadow-[#007acc]/30'
                      : 'border-[#3e3e42] bg-[#1e1e1e] hover:border-[#007acc]/50'
                      }`}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${subscriptionPlan === 'basic' ? 'bg-[#007acc]' : 'bg-[#3e3e42]'
                        }`}>
                        {subscriptionPlan === 'basic' && <Check className="w-5 h-5 text-white" />}
                      </div>
                      <span className="text-white font-bold">Basic</span>
                      <span className="text-gray-400 text-xs">الباقة الأساسية</span>
                      <span className="text-white font-bold text-lg">599 ج.م</span>
                      <span className="text-gray-500 text-xs">شهرياً</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSubscriptionPlan('premium')}
                    className={`p-4 rounded-xl border-2 transition-all duration-300 ${subscriptionPlan === 'premium'
                      ? 'border-purple-500 bg-purple-500/20 shadow-lg shadow-purple-500/30'
                      : 'border-[#3e3e42] bg-[#1e1e1e] hover:border-[#007acc]/50'
                      }`}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${subscriptionPlan === 'premium' ? 'bg-purple-500' : 'bg-[#3e3e42]'
                        }`}>
                        {subscriptionPlan === 'premium' && <Check className="w-5 h-5 text-white" />}
                      </div>
                      <span className="text-white font-bold">Premium</span>
                      <span className="text-gray-400 text-xs">الباقة المميزة</span>
                      <span className="text-white font-bold text-lg">999 ج.م</span>
                      <span className="text-gray-500 text-xs">شهرياً</span>
                    </div>
                  </button>
                </div>

                <div className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => {
                      setRole('teacher');
                      setAccessCode(''); // Clear if switching
                    }}
                    className="text-[#007acc] hover:underline text-xs font-bold transition-all"
                  >
                    لديك كود من المالك؟ (فتح حساب شهر مجاني)
                  </button>
                  <div className="mt-2 w-full animate-scale-in">
                    <Input
                      type="text"
                      value={accessCode}
                      onChange={(e) => setAccessCode(e.target.value)}
                      placeholder="أدخل كود المالك هنا"
                      className="text-right w-full bg-[#1e1e1e] border-[#3e3e42] text-white placeholder:text-gray-600 focus:border-[#007acc] h-10 text-sm"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowSubscriptionInfo(!showSubscriptionInfo)}
                  className="text-[#007acc] hover:text-[#007acc]/80 text-xs transition-colors flex items-center justify-center gap-1 w-full mt-2"
                >
                  <Info className="w-3 h-3" />
                  اضغط لمزيد من المعلومات عن الباقات
                </button>

                {showSubscriptionInfo && (
                  <div className="grid grid-cols-2 gap-3 mt-3 animate-scale-in">
                    <div className="p-3 rounded-lg bg-[#007acc]/10 border border-[#007acc]/30">
                      <h4 className="text-[#007acc] font-bold text-sm mb-2">Basic</h4>
                      <ul className="space-y-1">
                        {SUBSCRIPTION_BENEFITS.basic.map((benefit, i) => (
                          <li key={i} className="text-[#cccccc] text-xs flex items-start gap-1">
                            <Check className="w-3 h-3 text-[#007acc] mt-0.5 flex-shrink-0" />
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-3 rounded-lg bg-purple-500/10 border border-purple-500/30">
                      <h4 className="text-purple-500 font-bold text-sm mb-2">Premium</h4>
                      <ul className="space-y-1">
                        {SUBSCRIPTION_BENEFITS.premium.map((benefit, i) => (
                          <li key={i} className="text-[#cccccc] text-xs flex items-start gap-1">
                            <Check className="w-3 h-3 text-purple-500 mt-0.5 flex-shrink-0" />
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            )}

            {error && (
              <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm text-center animate-shake">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full transition-all hover:scale-105 bg-[#007acc] hover:bg-[#007acc]/90 text-white font-black shadow-lg shadow-[#007acc]/20 h-12 text-lg"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                  جارٍ التسجيل...
                </>
              ) : (role === 'teacher' || role === 'secretary') ? (
                <div className="flex items-center justify-center gap-2">
                  <Lock className="w-4 h-4" />
                  <span>إنشاء حساب - دفع آمن</span>
                </div>
              ) : (
                'إنشاء حساب'
              )}
            </Button>

            <div className="text-center pt-3 sm:pt-4 space-y-2">
              <button
                type="button"
                onClick={onSwitchToLogin}
                className="text-[#007acc] hover:underline text-sm transition-colors block w-full font-bold"
                disabled={loading}
              >
                لديك حساب؟ سجل دخولك
              </button>

              <button
                type="button"
                onClick={() => setShowCenterRegister(true)}
                className="text-[#cccccc]/60 hover:text-white hover:underline text-sm transition-colors flex items-center justify-center gap-2 w-full mt-2 font-bold"
                disabled={loading}
              >
                <Building2 className="w-4 h-4" />
                التسجيل كسنتر
              </button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
