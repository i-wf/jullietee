"use client";

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GraduationCap, PartyPopper, ArrowRight } from 'lucide-react';
import { Scene } from '@/components/ui/hero-section';

export default function PaymentSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [plan, setPlan] = useState('');
  const [months, setMonths] = useState('');
  const [amount, setAmount] = useState('');
  const [name, setName] = useState('');

  useEffect(() => {
    setPlan(searchParams.get('plan') || '');
    setMonths(searchParams.get('months') || '');
    setAmount(searchParams.get('amount') || '');
    setName(decodeURIComponent(searchParams.get('name') || ''));
  }, [searchParams]);

  return (
    <div className="min-h-screen flex flex-col bg-background animate-fade-in relative overflow-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <Scene />
      </div>
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-black/60 via-black/40 to-background" />

      <nav className="relative z-20 w-full px-4 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/30 to-[#4ec9b0]/20 flex items-center justify-center border-2 border-primary/40 shadow-lg animate-pulse-glow">
              <GraduationCap className="w-5 h-5 text-primary" />
            </div>
            <span className="text-lg font-bold bg-gradient-to-r from-primary via-[#4ec9b0] to-primary bg-clip-text text-transparent">معلمينك</span>
          </div>
        </div>
      </nav>

      <div className="flex-1 flex items-center justify-center p-4 relative z-10">
        <Card className="w-full max-w-lg p-8 bg-white/10 backdrop-blur-2xl border border-white/20 shadow-2xl animate-scale-in rounded-3xl text-center">
          <div className="mb-8 animate-bounce">
            <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-green-500/30 to-emerald-500/30 flex items-center justify-center border-4 border-green-500/50 shadow-2xl shadow-green-500/50">
              <PartyPopper className="w-12 h-12 text-green-400" />
            </div>
          </div>

          <h1 className="text-4xl font-bold text-white mb-4 animate-pulse-glow">
            هوراي! 🎉
          </h1>
          
          <div className="space-y-4 mb-8">
            <p className="text-2xl text-white font-semibold">
              حسابك الآن مفتوح!
            </p>
            
            <div className="p-6 rounded-2xl bg-gradient-to-br from-white/20 to-white/10 border border-white/30">
              <p className="text-white/90 mb-4">تفاصيل الاشتراك:</p>
              <div className="space-y-2 text-white">
                <p><span className="text-white/70">الباقة:</span> <span className="font-bold text-xl">{plan === 'basic' ? 'Basic' : 'Premium'}</span></p>
                <p><span className="text-white/70">المدة:</span> <span className="font-bold text-xl">{months} شهر</span></p>
                <p><span className="text-white/70">المبلغ:</span> <span className="font-bold text-xl">{amount} ج.م</span></p>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30">
              <p className="text-white text-lg leading-relaxed">
                سيتم التواصل معك عبر الواتساب لإتمام عملية الدفع.
                <br />
                بعد تأكيد الدفع، سيتم تفعيل حسابك مباشرة!
              </p>
            </div>
            
            <p className="text-white text-xl font-semibold animate-pulse">
              سجل دخولك الآن لتستمتع بالمنصة! 🚀
            </p>
          </div>

          <div className="space-y-3">
            <Button
              onClick={() => router.push('/login')}
              className="w-full h-14 text-lg font-bold bg-gradient-to-r from-primary to-[#4ec9b0] hover:from-primary/90 hover:to-[#4ec9b0]/90 transition-all hover:scale-105"
            >
              <ArrowRight className="w-5 h-5 ml-2" />
              سجل دخولك للاستمتاع بالمزيد!
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}