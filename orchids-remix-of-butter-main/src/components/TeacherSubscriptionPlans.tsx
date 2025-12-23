"use client";

import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Lock, Info, Sparkles, Crown } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

interface TeacherSubscriptionPlansProps {
  onSelectPlan: (planType: 'basic' | 'premium') => void;
}

export function TeacherSubscriptionPlans({ onSelectPlan }: TeacherSubscriptionPlansProps) {
  const [showInfoDialog, setShowInfoDialog] = useState(false);
  const [selectedPlanForInfo, setSelectedPlanForInfo] = useState<'basic' | 'premium' | null>(null);

  const basicFeatures = [
    'إنشاء حساب معلم',
    '3 مواد دراسية فقط',
    '3 صفوف دراسية',
    'إضافة طلاب في المواد فقط',
    'عرض تحليلات الطلاب',
    'عرض الواجبات المنزلية',
    'عرض الاختبارات',
    'عرض معدل النجاح',
    'تحميل حتى 10GB (فيديوهات و PDF)',
  ];

  const premiumFeatures = [
    'كل مميزات Basic',
    'عدد لا محدود من المواد',
    'جميع الصفوف الدراسية',
    'إضافة طلاب بدون قيود',
    'توليد الملخصات بالذكاء الاصطناعي',
    'بطاقات تعليمية بالذكاء الاصطناعي',
    'تحميل بدون حدود (مساحة غير محدودة)',
    'وصول كامل للموقع',
    'دعم فني أولوية',
  ];

  const showInfo = (plan: 'basic' | 'premium') => {
    setSelectedPlanForInfo(plan);
    setShowInfoDialog(true);
  };

  return (
    <>
      <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="text-center space-y-3">
          <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-primary to-[#4ec9b0] bg-clip-text text-transparent">
            اختر الخطة المناسبة لك
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base">
            قارن بين الخطط واختر الأنسب لاحتياجاتك التعليمية
          </p>
          <button
            onClick={() => setShowInfoDialog(true)}
            className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
          >
            <Info className="w-4 h-4" />
            اضغط لمعرفة المزيد عن هذه الاشتراكات
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Basic Plan */}
          <Card className="relative p-6 border-2 hover:border-primary/50 transition-all duration-300 hover:shadow-lg bg-gradient-to-br from-background to-primary/5">
            <div className="absolute top-4 left-4">
              <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                أساسي
              </div>
            </div>

            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-primary/10">
                  <Lock className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-foreground">Basic</h3>
                  <p className="text-sm text-muted-foreground">للمعلمين المبتدئين</p>
                </div>
              </div>

              <Button
                onClick={() => showInfo('basic')}
                variant="outline"
                size="sm"
                className="w-full"
              >
                <Info className="w-4 h-4 ml-2" />
                معلومات تفصيلية
              </Button>

              <div className="space-y-3 pt-4">
                {basicFeatures.map((feature, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm text-foreground">{feature}</span>
                  </div>
                ))}
              </div>

              <Button
                onClick={() => onSelectPlan('basic')}
                className="w-full mt-6 bg-primary hover:bg-primary/90"
              >
                <Lock className="w-4 h-4 ml-2" />
                الدفع الآن
              </Button>
            </div>
          </Card>

          {/* Premium Plan */}
          <Card className="relative p-6 border-2 border-[#4ec9b0] hover:border-[#4ec9b0]/70 transition-all duration-300 hover:shadow-xl shadow-[#4ec9b0]/20 bg-gradient-to-br from-background via-[#4ec9b0]/5 to-[#4ec9b0]/10 animate-pulse-slow">
            <div className="absolute top-4 left-4">
              <div className="bg-gradient-to-r from-[#4ec9b0] to-primary text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 shadow-lg">
                <Crown className="w-3 h-3" />
                الأكثر شعبية
              </div>
            </div>

            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-gradient-to-br from-[#4ec9b0]/20 to-primary/10">
                  <Crown className="w-6 h-6 text-[#4ec9b0]" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-[#4ec9b0] to-primary bg-clip-text text-transparent">
                    Premium
                  </h3>
                  <p className="text-sm text-muted-foreground">وصول كامل بدون حدود</p>
                </div>
              </div>

              <Button
                onClick={() => showInfo('premium')}
                variant="outline"
                size="sm"
                className="w-full border-[#4ec9b0]/30 hover:bg-[#4ec9b0]/10"
              >
                <Info className="w-4 h-4 ml-2" />
                معلومات تفصيلية
              </Button>

              <div className="space-y-3 pt-4">
                {premiumFeatures.map((feature, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-[#4ec9b0] shrink-0 mt-0.5" />
                    <span className="text-sm text-foreground font-medium">{feature}</span>
                  </div>
                ))}
              </div>

              <Button
                onClick={() => onSelectPlan('premium')}
                className="w-full mt-6 bg-gradient-to-r from-[#4ec9b0] to-primary hover:from-[#4ec9b0]/90 hover:to-primary/90 shadow-lg"
              >
                <Crown className="w-4 h-4 ml-2" />
                الدفع الآن
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Info Dialog */}
      <Dialog open={showInfoDialog} onOpenChange={setShowInfoDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              {selectedPlanForInfo === 'basic' ? 'خطة Basic' : selectedPlanForInfo === 'premium' ? 'خطة Premium' : 'مقارنة الخطط'}
            </DialogTitle>
            <DialogDescription>
              {selectedPlanForInfo === 'basic' && 'معلومات تفصيلية عن الخطة الأساسية'}
              {selectedPlanForInfo === 'premium' && 'معلومات تفصيلية عن الخطة المميزة'}
              {!selectedPlanForInfo && 'قارن بين الخطط المتاحة'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 pt-4">
            {(!selectedPlanForInfo || selectedPlanForInfo === 'basic') && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-primary/10">
                    <Sparkles className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold">Basic - الخطة الأساسية</h3>
                </div>
                <p className="text-muted-foreground">
                  خطة مثالية للمعلمين المبتدئين الذين يريدون البدء في استخدام المنصة بميزانية محدودة.
                </p>
                <div className="space-y-2">
                  <h4 className="font-semibold">المميزات:</h4>
                  <ul className="space-y-2">
                    {basicFeatures.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-primary shrink-0 mt-1" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                  <p className="text-sm text-yellow-700 dark:text-yellow-400 font-medium">
                    ⚠️ القيود: لا يمكن حذف حسابات الطلاب، مساحة تخزين محدودة 10GB
                  </p>
                </div>
              </div>
            )}

            {(!selectedPlanForInfo || selectedPlanForInfo === 'premium') && (
              <div className="space-y-4 pt-6 border-t">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-[#4ec9b0]/20 to-primary/10">
                    <Crown className="w-6 h-6 text-[#4ec9b0]" />
                  </div>
                  <h3 className="text-xl font-bold bg-gradient-to-r from-[#4ec9b0] to-primary bg-clip-text text-transparent">
                    Premium - الخطة المميزة
                  </h3>
                </div>
                <p className="text-muted-foreground">
                  الحل الأمثل للمعلمين المحترفين الذين يريدون الاستفادة الكاملة من جميع مميزات المنصة بدون أي قيود.
                </p>
                <div className="space-y-2">
                  <h4 className="font-semibold">المميزات:</h4>
                  <ul className="space-y-2">
                    {premiumFeatures.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#4ec9b0] shrink-0 mt-1" />
                        <span className="text-sm font-medium">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 bg-[#4ec9b0]/10 border border-[#4ec9b0]/20 rounded-lg">
                  <p className="text-sm text-[#4ec9b0] font-medium">
                    ✨ مساحة تخزين غير محدودة + مميزات الذكاء الاصطناعي المتقدمة
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setShowInfoDialog(false)}>
              إغلاق
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
