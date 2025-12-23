"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Crown, CreditCard, AlertTriangle, Calendar, RefreshCw, Check, X, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';

interface TeacherSubscriptionStatusProps {
  user: {
    id: number;
    phone?: string;
    name?: string;
    teacherSubscriptionType?: string;
    teacherSubscriptionExpiresAt?: string;
  };
  onUpgrade?: () => void;
}

interface SubscriptionInfo {
  plan: string;
  expiresAt: Date | null;
  daysRemaining: number;
  isExpired: boolean;
  isExpiringSoon: boolean;
  autoRenew: boolean;
  savedCardLast4?: string;
}

export function TeacherSubscriptionStatus({ user, onUpgrade }: TeacherSubscriptionStatusProps) {
  const [subscriptionInfo, setSubscriptionInfo] = useState<SubscriptionInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingAutoRenew, setSavingAutoRenew] = useState(false);
  const [showRenewDialog, setShowRenewDialog] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [renewMonths, setRenewMonths] = useState(1);
  const [isRenewing, setIsRenewing] = useState(false);

  useEffect(() => {
    fetchSubscriptionInfo();
  }, [user]);

  const fetchSubscriptionInfo = async () => {
    try {
      const expiresAt = user.teacherSubscriptionExpiresAt ? new Date(user.teacherSubscriptionExpiresAt) : null;
      const now = new Date();
      const daysRemaining = expiresAt ? Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) : 0;

      setSubscriptionInfo({
        plan: user.teacherSubscriptionType || 'none',
        expiresAt,
        daysRemaining,
        isExpired: expiresAt ? expiresAt < now : true,
        isExpiringSoon: daysRemaining > 0 && daysRemaining <= 7,
        autoRenew: false,
        savedCardLast4: undefined
      });
    } catch (error) {
      console.error('Error fetching subscription:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleWalletRenew = async () => {
    setIsRenewing(true);
    try {
      const response = await fetch('/api/teacher-subscriptions/renew', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': user.id.toString()
        },
        body: JSON.stringify({
          subscriptionPlan: user.teacherSubscriptionType || 'basic',
          months: renewMonths
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(`تم تجديد الاشتراك بنجاح حتى ${new Date(data.newExpiresAt).toLocaleDateString('ar-EG')}`);
        setShowRenewDialog(false);
        setShowDialog(false);
        // We might want to refresh the page or context here
        window.location.reload();
      } else {
        toast.error(data.error || 'حدث خطأ أثناء التجديد');
      }
    } catch (error) {
      toast.error('حدث خطأ في الاتصال بالسيرفر');
    } finally {
      setIsRenewing(false);
    }
  };

  const handleToggleAutoRenew = async () => {
    if (!subscriptionInfo) return;
    setSavingAutoRenew(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      setSubscriptionInfo(prev => prev ? { ...prev, autoRenew: !prev.autoRenew } : null);
    } finally {
      setSavingAutoRenew(false);
    }
  };

  const getPlanLabel = (plan: string) => {
    switch (plan) {
      case 'basic': return 'الباقة الأساسية';
      case 'premium': return 'الباقة المميزة';
      default: return 'غير مشترك';
    }
  };

  const getStatusColor = () => {
    if (!subscriptionInfo) return 'bg-gray-500';
    if (subscriptionInfo.isExpired) return 'bg-red-500';
    if (subscriptionInfo.isExpiringSoon) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getStatusText = () => {
    if (!subscriptionInfo) return 'جاري التحميل...';
    if (subscriptionInfo.isExpired) return 'منتهي';
    if (subscriptionInfo.isExpiringSoon) return `ينتهي خلال ${subscriptionInfo.daysRemaining} أيام`;
    if (subscriptionInfo.plan === 'none') return 'غير مشترك';
    return 'نشط';
  };

  if (loading) {
    return (
      <Button variant="outline" size="sm" disabled className="btn-animate">
        <Loader2 className="w-4 h-4 animate-spin" />
      </Button>
    );
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setShowDialog(true)}
        className={`btn-animate flex items-center gap-2 ${subscriptionInfo?.isExpired ? 'border-red-500/50 text-red-500' :
          subscriptionInfo?.isExpiringSoon ? 'border-yellow-500/50 text-yellow-500' :
            'border-green-500/50 text-green-500'
          }`}
      >
        <Crown className="w-4 h-4" />
        <span className="hidden sm:inline">{getStatusText()}</span>
        {subscriptionInfo?.isExpiringSoon && <AlertTriangle className="w-3 h-3" />}
      </Button>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-yellow-500" />
              حالة الاشتراك
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <Card className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">الباقة الحالية</span>
                <Badge className={`${subscriptionInfo?.plan === 'premium' ? 'bg-purple-500' : subscriptionInfo?.plan === 'basic' ? 'bg-blue-500' : 'bg-gray-500'}`}>
                  {getPlanLabel(subscriptionInfo?.plan || 'none')}
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">الحالة</span>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${getStatusColor()}`} />
                  <span className="text-sm font-medium">{getStatusText()}</span>
                </div>
              </div>

              {subscriptionInfo?.expiresAt && !subscriptionInfo.isExpired && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">تاريخ الانتهاء</span>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">
                      {subscriptionInfo.expiresAt.toLocaleDateString('ar-EG')}
                    </span>
                  </div>
                </div>
              )}

              {subscriptionInfo?.expiresAt && !subscriptionInfo.isExpired && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">الأيام المتبقية</span>
                  <Badge variant={subscriptionInfo.isExpiringSoon ? "destructive" : "secondary"}>
                    {subscriptionInfo.daysRemaining} يوم
                  </Badge>
                </div>
              )}
            </Card>

            {subscriptionInfo?.plan !== 'none' && !subscriptionInfo?.isExpired && (
              <Card className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-5 h-5 text-blue-500" />
                    <div>
                      <p className="text-sm font-medium">التجديد التلقائي</p>
                      <p className="text-xs text-muted-foreground">
                        {subscriptionInfo.autoRenew ? 'سيتم التجديد تلقائياً' : 'التجديد اليدوي'}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleToggleAutoRenew}
                    disabled={savingAutoRenew}
                  >
                    {savingAutoRenew ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : subscriptionInfo.autoRenew ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <X className="w-4 h-4 text-red-500" />
                    )}
                  </Button>
                </div>
                {subscriptionInfo.savedCardLast4 && (
                  <p className="text-xs text-muted-foreground mt-2">
                    البطاقة المحفوظة: **** {subscriptionInfo.savedCardLast4}
                  </p>
                )}
              </Card>
            )}

            {(subscriptionInfo?.isExpired || subscriptionInfo?.isExpiringSoon || subscriptionInfo?.plan === 'none') && (
              <div className="pt-2">
                {subscriptionInfo?.isExpired && (
                  <p className="text-sm text-red-500 mb-3 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    انتهى اشتراكك! قم بالتجديد للاستمرار.
                  </p>
                )}
                {subscriptionInfo?.isExpiringSoon && !subscriptionInfo.isExpired && (
                  <p className="text-sm text-yellow-500 mb-3 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    اشتراكك سينتهي قريباً!
                  </p>
                )}
                <Button
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500"
                  onClick={() => {
                    setShowRenewDialog(true);
                  }}
                >
                  <RefreshCw className="w-4 h-4 ml-2" />
                  {subscriptionInfo?.plan === 'none' ? 'اشترك الآن' : 'تجديد الاشتراك بالرصيد'}
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showRenewDialog} onOpenChange={setShowRenewDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>تجديد الاشتراك</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 pt-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-400">مدة التجديد (بالشهور)</label>
              <div className="grid grid-cols-4 gap-2">
                {[1, 3, 6, 12].map((m) => (
                  <Button
                    key={m}
                    variant={renewMonths === m ? 'default' : 'outline'}
                    onClick={() => setRenewMonths(m)}
                    className={renewMonths === m ? 'bg-[#007acc]' : ''}
                  >
                    {m}
                  </Button>
                ))}
              </div>
            </div>

            <Card className="p-4 bg-[#1e1e1e] border-[#3e3e42]">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-400">تكلفة التجديد:</span>
                <span className="text-lg font-bold text-white">
                  {(subscriptionInfo?.plan === 'premium' ? 999 : 599) * renewMonths} ج.م
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-400">رصيد المحفظة الحالي:</span>
                <span className={`text-sm font-bold ${(user as any).walletBalance < ((subscriptionInfo?.plan === 'premium' ? 999 : 599) * renewMonths) ? 'text-red-500' : 'text-green-500'}`}>
                  {(user as any).walletBalance || 0} ج.م
                </span>
              </div>
            </Card>

            <Button
              className="w-full bg-[#007acc] hover:bg-[#007acc]/90"
              onClick={handleWalletRenew}
              disabled={isRenewing || (user as any).walletBalance < ((subscriptionInfo?.plan === 'premium' ? 999 : 599) * renewMonths)}
            >
              {isRenewing ? <Loader2 className="w-4 h-4 animate-spin ml-2" /> : <RefreshCw className="w-4 h-4 ml-2" />}
              تأكيد التجديد وخصم الرصيد
            </Button>

            {(user as any).walletBalance < ((subscriptionInfo?.plan === 'premium' ? 999 : 599) * renewMonths) && (
              <p className="text-xs text-center text-red-500">
                رصيدك غير كافٍ. يرجى شحن المحفظة أولاً.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>

    </>
  );
}
