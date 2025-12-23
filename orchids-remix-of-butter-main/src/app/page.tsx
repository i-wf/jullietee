"use client";

import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FeaturesSection } from '@/components/ui/features-section';
import { TopTeachersSpotlight } from '@/components/ui/top-teachers-spotlight';
import { AppReviewsSection } from '@/components/ui/app-reviews-section';
import { WebsiteReviewsSection } from '@/components/ui/website-reviews-section';
import { RatingPopup } from '@/components/ui/rating-popup';
import { ScrollToTop } from '@/components/ui/scroll-to-top';
import { ContainerScroll } from '@/components/ui/container-scroll-animation';
import Image from 'next/image';
import { GraduationCap, Sparkles, BookOpen, Brain, Users, ArrowRight, LayoutDashboard, Zap, Shield, Target } from 'lucide-react';

import { VSCBackground } from '@/components/ui/vsc-background';

export const dynamic = 'force-dynamic';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (loading) {
    return null;
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#1e1e1e] text-[#cccccc] selection:bg-[#007acc]/30 font-sans">
      <RatingPopup />
      <ScrollToTop />

      {/* Shared VS Code Dark Background - Using higher opacity for 'Cards' effect */}
      <VSCBackground opacity={0.1} showFloatingCards={true} />

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Hero Section */}
        <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-32 relative">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#252526] border border-[#3e3e42] text-[#007acc] text-sm font-bold mb-8 animate-fade-in backdrop-blur-md shadow-xl">
            <Sparkles className="w-4 h-4" />
            <span>أول منصة تعليمية بذكاء اصطناعي في مصر</span>
          </div>

          <h1 className="text-6xl md:text-9xl font-black mb-6 tracking-tighter leading-tight animate-slide-up text-white drop-shadow-2xl">
            تَعَلَّم <span className="text-[#007acc] relative inline-block">
              بِذَكَاءٍ
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 8" fill="none">
                <path d="M0 4C50 1 150 1 200 4" stroke="#007acc" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span><br />
            ارْتَقِ <span className="text-[#007acc] relative inline-block">
              بِمُسْتَوَاكَ
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 8" fill="none">
                <path d="M0 4C50 7 150 7 200 4" stroke="#007acc" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span>
          </h1>

          <p className="text-[#cccccc] text-lg md:text-2xl max-w-3xl mx-auto mb-12 leading-relaxed animate-slide-up font-bold drop-shadow-md opacity-90" style={{ animationDelay: '0.1s' }}>
            مِنَصَّةٌ مُتَكَامِلَةٌ تَجْمَعُ بَيْنَ أَفْضَلِ الْمُدَرِّسِينَ وَتِقْنِيَاتِ الذَّكَاءِ الاصْطِنَاعِيِّ لِتَوْفِيرِ تَجْرِبَةٍ تَعْلِيمِيَّةٍ مُخَصَّصَةٍ لِكُلِّ طَالِبٍ.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Button
              size="lg"
              onClick={() => router.push('/register')}
              className="h-20 px-14 rounded-3xl bg-[#007acc] hover:bg-[#007acc]/90 text-2xl font-black shadow-2xl shadow-[#007acc]/40 transition-all hover:scale-105 active:scale-95 group text-white border-b-4 border-[#005a9e]"
            >
              ابدأ الآن مجاناً
              <ArrowRight className="mr-3 w-8 h-8 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                const features = document.getElementById('features');
                features?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="h-20 px-14 rounded-3xl border-[#3e3e42] bg-[#252526]/50 hover:bg-[#252526] text-2xl font-black backdrop-blur-xl transition-all text-white border-t border-white/5"
            >
              اكتشف المزيد
            </Button>
          </div>

          {/* Stats Cards - New "Cards" Design element */}
          <div className="mt-32 grid grid-cols-1 md:grid-cols-4 gap-6 max-w-6xl w-full animate-fade-in" style={{ animationDelay: '0.4s' }}>
            {[
              { icon: BookOpen, label: 'مادة تعليمية', value: '+500', color: 'text-blue-400' },
              { icon: Brain, label: 'مساعد ذكي', value: 'AI', color: 'text-[#007acc]' },
              { icon: Users, label: 'طالب نشط', value: '+10K', color: 'text-emerald-400' },
              { icon: Target, label: 'نسبة النجاح', value: '98%', color: 'text-purple-400' }
            ].map((stat, i) => (
              <div key={i} className="group p-6 rounded-3xl bg-[#252526] border border-[#3e3e42] hover:border-[#007acc]/50 transition-all duration-300 hover:-translate-y-2 shadow-xl">
                <div className="w-14 h-14 rounded-2xl bg-[#1e1e1e] border border-[#3e3e42] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <stat.icon className={`w-7 h-7 ${stat.color}`} />
                </div>
                <div className="text-left">
                  <h3 className="text-3xl font-black text-white mb-1">{stat.value}</h3>
                  <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>

      {/* Content Sections */}
      <div className="relative z-10 bg-[#1e1e1e]">
        <div id="teachers" className="py-32 border-t border-[#3e3e42]/50">
          <TopTeachersSpotlight />
        </div>

        <div className="bg-gradient-to-br from-[#007acc]/20 via-[#005a9e]/10 to-[#1e1e1e] py-32 overflow-hidden border-y border-[#007acc]/20">
          <ContainerScroll
            titleComponent={
              <div className="space-y-4 mb-16">
                <h2 className="text-4xl md:text-7xl font-black text-white tracking-tight">
                  بِيئَةٌ تَعْلِيمِيَّةٌ <span className="text-[#007acc]">مُتَطَوِّرَةٌ</span>
                </h2>
                <p className="text-gray-400 text-xl max-w-2xl mx-auto font-medium">
                  اسْتَخْدِمْ أَحْدَثَ الأَدَوَاتِ وَالتِّقْنِيَاتِ لِتَسْهِيلِ عَمَلِيَّةِ الْمُذَاكَرَةِ وَتَحْقِيقِ أَعْلَى الدَّرَجَاتِ.
                </p>
              </div>
            }
          >
            <div className="relative w-full h-full p-4 bg-[#007acc]/10 rounded-[2rem] border border-[#007acc]/30 shadow-2xl shadow-[#007acc]/10">
              <Image
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop"
                alt="Dashboard Preview"
                height={720}
                width={1400}
                className="mx-auto rounded-2xl object-cover h-full w-full shadow-2xl"
                draggable={false}
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1e1e1e] via-transparent to-transparent opacity-40 rounded-2xl" />
            </div>
          </ContainerScroll>
        </div>

        <div id="features" className="py-32">
          <FeaturesSection />
        </div>

        <div className="bg-[#1e1e1e] py-32 border-y border-[#3e3e42]/50 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#007acc] to-transparent" />
          <AppReviewsSection />
        </div>

        <div className="py-32 bg-[#252526]/30">
          <WebsiteReviewsSection />
        </div>

        {/* CTA Section */}
        <div className="py-32 px-6">
          <div className="max-w-5xl mx-auto rounded-[3rem] bg-gradient-to-br from-[#007acc] to-[#005a9e] p-12 md:p-20 text-center relative overflow-hidden shadow-2xl shadow-[#007acc]/20">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
            <div className="relative z-10">
              <h2 className="text-4xl md:text-6xl font-black text-white mb-6">جَاهِزٌ لِتَبْدَأَ رِحْلَتَكَ؟</h2>
              <p className="text-white/80 text-xl mb-12 font-bold max-w-2xl mx-auto">
                انْضَمَّ إِلَى آلافِ الطُّلابِ الْمُتَفَوِّقِينَ وَابْدَأْ فِي تَحْقِيقِ أَحْلامِكَ الْآنَ.
              </p>
              <Button
                size="lg"
                onClick={() => router.push('/register')}
                className="h-16 px-12 rounded-2xl bg-white text-[#007acc] hover:bg-white/90 text-2xl font-black shadow-xl hover:scale-105 transition-all"
              >
                سَجِّلْ الْآنَ مَجَانًا
              </Button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="py-20 px-6 border-t border-[#3e3e42] bg-[#1e1e1e]">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-16 text-right">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-[#007acc] flex items-center justify-center shadow-lg">
                  <GraduationCap className="w-6 h-6 text-white" />
                </div>
                <span className="text-2xl font-black tracking-tight text-white">مُعَلِّمُيكَ</span>
              </div>
              <p className="text-gray-400 font-bold max-w-sm">
                مِنَصَّةٌ تَعْلِيمِيَّةٌ مِصْرِيَّةٌ رَائِدَةٌ تَهْدِفُ إِلَى تَطْوِيرِ مَنْظُومَةِ التَّعْلِيمِ بِاسْتِخْدَامِ أحدث تقنيات الذكاء الاصطناعي.
              </p>
            </div>
            <div>
              <h4 className="text-white font-black mb-6">روابط سريعة</h4>
              <ul className="space-y-4 text-gray-400 font-bold">
                <li><a href="#" className="hover:text-[#007acc] transition-colors">الرئيسية</a></li>
                <li><a href="#teachers" className="hover:text-[#007acc] transition-colors">المدرسين</a></li>
                <li><a href="#features" className="hover:text-[#007acc] transition-colors">المميزات</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-black mb-6">تواصل معنا</h4>
              <ul className="space-y-4 text-gray-400 font-bold">
                <li>support@moalimeek.com</li>
                <li>+20 123 456 7890</li>
              </ul>
            </div>
          </div>
          <div className="max-w-7xl mx-auto pt-12 border-t border-[#3e3e42] flex flex-col md:flex-row items-center justify-between gap-6">
            <p className="text-gray-500 text-sm font-bold">© 2024 جَمِيعُ الْحُقُوقِ مَحْفُوظَةٌ لِمِنَصَّةِ مُعَلِّمُيكَ</p>
            <div className="flex items-center gap-8 text-sm text-gray-400 font-bold">
              <a href="/privacy" className="hover:text-[#007acc] transition-colors">سِيَاسَةُ الْخُصُوصِيَّةِ</a>
              <a href="/terms" className="hover:text-[#007acc] transition-colors">الشُّرُوطُ وَالأَحْكَامُ</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
