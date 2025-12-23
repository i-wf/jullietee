"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Gift, Users, Copy, Check, Share2, Trophy, 
  Sparkles, Award, Crown, TrendingUp 
} from 'lucide-react';
import { toast } from 'sonner';

interface ReferralSystemProps {
  userId: number;
  userName: string;
}

interface ReferralStats {
  totalReferrals: number;
  activeReferrals: number;
  rewardsEarned: number;
  referralCode: string;
  rank: string;
}

export function ReferralSystem({ userId, userName }: ReferralSystemProps) {
  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReferralStats();
  }, [userId]);

  const fetchReferralStats = async () => {
    try {
      const response = await fetch(`/api/referrals?userId=${userId}`);
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching referral stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = () => {
    if (!stats) return;
    navigator.clipboard.writeText(stats.referralCode);
    setCopied(true);
    toast.success('تم نسخ كود الإحالة!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (!stats) return;
    
    const shareText = `انضم معي لمعلمينك! 🎓\nاستخدم كود الإحالة: ${stats.referralCode}\nواحصل على مكافآت رائعة! 🎁`;
    const shareUrl = `${window.location.origin}/register?ref=${stats.referralCode}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'معلمينك',
          text: shareText,
          url: shareUrl
        });
      } catch (error) {
        console.log('Share cancelled');
      }
    } else {
      navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
      toast.success('تم نسخ رابط الإحالة!');
    }
  };

  const getRankIcon = (rank: string) => {
    switch (rank) {
      case 'bronze': return <Award className="w-5 h-5 text-orange-700" />;
      case 'silver': return <Award className="w-5 h-5 text-gray-400" />;
      case 'gold': return <Crown className="w-5 h-5 text-yellow-500" />;
      case 'platinum': return <Trophy className="w-5 h-5 text-cyan-400" />;
      default: return <Gift className="w-5 h-5 text-primary" />;
    }
  };

  const getRankName = (rank: string) => {
    switch (rank) {
      case 'bronze': return 'برونزي';
      case 'silver': return 'فضي';
      case 'gold': return 'ذهبي';
      case 'platinum': return 'بلاتيني';
      default: return 'مبتدئ';
    }
  };

  if (loading) {
    return (
      <Card className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/2" />
          <div className="h-32 bg-muted rounded" />
        </div>
      </Card>
    );
  }

    return (
      <div className="space-y-6">
        {/* Header Card */}
        <Card className="p-6 bg-[#252526] border border-[#3e3e42] shadow-xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-[#007acc]/10 to-transparent opacity-50" />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[#1e1e1e] border border-[#3e3e42] flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                <Gift className="w-8 h-8 text-[#007acc]" />
              </div>
              <div>
                <h2 className="text-3xl font-black text-white">برنامج الإحالات</h2>
                <p className="text-[#cccccc]/70 font-bold">ادعُ أصدقاءك واكسب مكافآت!</p>
              </div>
            </div>
            <div className="flex items-center gap-3 px-6 py-3 bg-[#1e1e1e] border border-[#3e3e42] rounded-2xl shadow-inner">
              {stats && (
                <>
                  <div className="w-10 h-10 rounded-xl bg-[#252526] border border-[#3e3e42] flex items-center justify-center">
                    {getRankIcon(stats.rank)}
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-[#cccccc]/50 font-black uppercase">المستوى الحالي</p>
                    <p className="text-lg font-black text-[#007acc]">{getRankName(stats.rank)}</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Referral Code */}
          <div className="relative z-10 bg-[#1e1e1e] rounded-2xl p-6 border border-[#3e3e42] shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-black text-[#cccccc]/80">كود الإحالة الخاص بك</p>
              <Sparkles className="w-4 h-4 text-[#007acc] animate-pulse" />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <Input
                  value={stats?.referralCode || ''}
                  readOnly
                  className="h-14 font-mono text-2xl font-black bg-[#252526] border-[#3e3e42] text-white text-center tracking-widest focus:border-[#007acc]"
                  dir="ltr"
                />
              </div>
              <div className="flex gap-2">
                <Button 
                  onClick={handleCopyCode} 
                  variant="outline" 
                  className="h-14 px-6 border-[#3e3e42] bg-[#252526] hover:bg-[#3e3e42] text-white rounded-xl transition-all active:scale-95"
                >
                  {copied ? <Check className="w-6 h-6 text-emerald-400" /> : <Copy className="w-6 h-6" />}
                </Button>
                <Button 
                  onClick={handleShare} 
                  className="h-14 px-8 bg-[#007acc] hover:bg-[#007acc]/90 text-white font-black rounded-xl shadow-lg shadow-[#007acc]/20 transition-all hover:scale-105 active:scale-95"
                >
                  <Share2 className="w-6 h-6 ml-2" />
                  مشاركة
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Users, label: 'إجمالي الإحالات', value: stats?.totalReferrals || 0, color: 'text-blue-400', bg: 'bg-blue-400/5', border: 'border-blue-400/20' },
            { icon: TrendingUp, label: 'إحالات نشطة', value: stats?.activeReferrals || 0, color: 'text-emerald-400', bg: 'bg-emerald-400/5', border: 'border-emerald-400/20' },
            { icon: Sparkles, label: 'نقاط المكافآت', value: stats?.rewardsEarned || 0, color: 'text-[#007acc]', bg: 'bg-[#007acc]/5', border: 'border-[#007acc]/20' }
          ].map((item, i) => (
            <Card key={i} className={`p-8 bg-[#252526] border ${item.border} text-center relative overflow-hidden group hover:scale-105 transition-all duration-300 rounded-3xl`}>
              <div className={`absolute inset-0 ${item.bg} opacity-0 group-hover:opacity-100 transition-opacity`} />
              <div className="relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-[#1e1e1e] border border-[#3e3e42] flex items-center justify-center mx-auto mb-4 group-hover:rotate-6 transition-transform">
                  <item.icon className={`w-8 h-8 ${item.color}`} />
                </div>
                <p className="text-4xl font-black text-white mb-2">{item.value}</p>
                <p className="text-sm font-bold text-[#cccccc]/50 uppercase tracking-widest">{item.label}</p>
              </div>
            </Card>
          ))}
        </div>

        {/* How it Works & Tiers */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-8 bg-[#252526] border border-[#3e3e42] rounded-3xl">
            <h3 className="text-2xl font-black text-white mb-8 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#007acc]/10 flex items-center justify-center">
                <Trophy className="w-5 h-5 text-[#007acc]" />
              </div>
              كيف يعمل؟
            </h3>
            <div className="space-y-6">
              {[
                'شارك كود الإحالة الخاص بك مع أصدقائك',
                'عندما يسجلون باستخدام كودك، تحصل على 100 نقطة',
                'عندما يشتركون في باقة، تحصل على 500 نقطة إضافية',
                'استبدل نقاطك بخصومات وأيام مجانية!'
              ].map((step, i) => (
                <div key={i} className="flex items-start gap-4 group">
                  <div className="w-10 h-10 rounded-full bg-[#1e1e1e] border border-[#3e3e42] flex items-center justify-center flex-shrink-0 font-black text-[#007acc] group-hover:border-[#007acc] transition-colors">
                    {i + 1}
                  </div>
                  <p className="text-[#cccccc] font-bold text-lg leading-tight pt-1">{step}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-8 bg-[#252526] border border-[#3e3e42] rounded-3xl">
            <h3 className="text-2xl font-black text-white mb-8 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-yellow-500/10 flex items-center justify-center">
                <Crown className="w-5 h-5 text-yellow-500" />
              </div>
              مستويات المكافآت
            </h3>
            <div className="space-y-4">
              {[
                { rank: 'برونزي', range: '0-4 إحالات', benefit: 'خصم 5%', color: 'text-orange-700', bg: 'bg-orange-700/10' },
                { rank: 'فضي', range: '5-9 إحالات', benefit: 'خصم 10%', color: 'text-gray-400', bg: 'bg-gray-400/10' },
                { rank: 'ذهبي', range: '10-19 إحالة', benefit: 'خصم 15%', color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
                { rank: 'بلاتيني', range: '20+ إحالة', benefit: 'خصم 20% + شهر مجاني', color: 'text-cyan-400', bg: 'bg-cyan-400/10' }
              ].map((tier, i) => (
                <div key={i} className="flex items-center justify-between p-5 rounded-2xl bg-[#1e1e1e] border border-[#3e3e42] hover:border-[#007acc]/30 transition-all group">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl ${tier.bg} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <Award className={`w-6 h-6 ${tier.color}`} />
                    </div>
                    <div>
                      <p className={`font-black text-lg ${tier.color}`}>{tier.rank}</p>
                      <p className="text-xs font-bold text-[#cccccc]/50">{tier.range}</p>
                    </div>
                  </div>
                  <span className="text-sm font-black text-white px-4 py-2 bg-[#252526] rounded-xl border border-[#3e3e42]">{tier.benefit}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
    </div>
  );
}

