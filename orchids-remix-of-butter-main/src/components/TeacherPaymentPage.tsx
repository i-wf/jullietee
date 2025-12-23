"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { CreditCard, Smartphone, MessageSquare, Upload, ArrowRight, Check } from 'lucide-react';
import { toast } from 'sonner';

interface TeacherPaymentPageProps {
  planType: 'basic' | 'premium';
  onBack: () => void;
}

export function TeacherPaymentPage({ planType, onBack }: TeacherPaymentPageProps) {
  const [duration, setDuration] = useState<number>(1);
  const [paymentMethod, setPaymentMethod] = useState<string>('');
  const [promoCode, setPromoCode] = useState('');
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [prices, setPrices] = useState({ monthly: 0, threeMonth: 0, sixMonth: 0 });

  useEffect(() => {
    fetchPrices();
  }, [planType]);

  const fetchPrices = async () => {
    try {
      const response = await fetch(`/api/teacher-subscriptions/prices?type=${planType}`);
      if (response.ok) {
        const data = await response.json();
        setPrices({
          monthly: data.monthlyPrice || (planType === 'basic' ? 500 : 1000),
          threeMonth: data.threeMonthPrice || (planType === 'basic' ? 1350 : 2700),
          sixMonth: data.sixMonthPrice || (planType === 'basic' ? 2400 : 4800),
        });
      } else {
        setPrices({
          monthly: planType === 'basic' ? 500 : 1000,
          threeMonth: planType === 'basic' ? 1350 : 2700,
          sixMonth: planType === 'basic' ? 2400 : 4800,
        });
      }
    } catch (error) {
      setPrices({
        monthly: planType === 'basic' ? 500 : 1000,
        threeMonth: planType === 'basic' ? 1350 : 2700,
        sixMonth: planType === 'basic' ? 2400 : 4800,
      });
    }
  };

  const calculatePrice = () => {
    if (duration === 1) return prices.monthly;
    if (duration === 3) return prices.threeMonth;
    if (duration === 6) return prices.sixMonth;
    return duration * prices.monthly;
  };

  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type.startsWith('image/')) {
        setScreenshot(file);
      } else {
        toast.error('يرجى تحميل صورة فقط');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!paymentMethod) {
      toast.error('يرجى اختيار طريقة الدفع');
      return;
    }

    if (paymentMethod !== 'promo_code' && !screenshot) {
      toast.error('يرجى تحميل لقطة شاشة للدفع');
      return;
    }

    if (paymentMethod === 'promo_code' && !promoCode) {
      toast.error('يرجى إدخال كود الخصم');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('planType', planType);
      formData.append('duration', duration.toString());
      formData.append('paymentMethod', paymentMethod);
      formData.append('amount', calculatePrice().toString());
      
      if (promoCode) formData.append('promoCode', promoCode);
      if (screenshot) formData.append('screenshot', screenshot);

      const response = await fetch('/api/teacher-subscriptions/payment-request', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        toast.success('تم إرسال طلب الدفع بنجاح! سيتم مراجعته من قبل الإدارة');
      } else {
        const error = await response.json();
        toast.error(error.message || 'فشل إرسال طلب الدفع');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء إرسال الطلب');
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsAppContact = () => {
    window.parent.postMessage({ type: "OPEN_EXTERNAL_URL", data: { url: 'https://wa.me/201234567890' } }, "*");
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowRight className="w-4 h-4" />
        </Button>
        <h2 className="text-2xl font-bold">
          الدفع - خطة {planType === 'basic' ? 'Basic' : 'Premium'}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="p-6 space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-4">اختر مدة الاشتراك</h3>
            <RadioGroup value={duration.toString()} onValueChange={(v) => setDuration(parseInt(v))}>
              <div className="grid gap-3">
                <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent cursor-pointer">
                  <div className="flex items-center space-x-2 gap-3">
                    <RadioGroupItem value="1" id="month-1" />
                    <Label htmlFor="month-1" className="cursor-pointer flex-1">شهر واحد</Label>
                  </div>
                  <span className="font-bold text-primary">{prices.monthly} جنيه</span>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent cursor-pointer">
                  <div className="flex items-center space-x-2 gap-3">
                    <RadioGroupItem value="3" id="month-3" />
                    <Label htmlFor="month-3" className="cursor-pointer flex-1">3 أشهر</Label>
                  </div>
                  <span className="font-bold text-primary">{prices.threeMonth} جنيه</span>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent cursor-pointer">
                  <div className="flex items-center space-x-2 gap-3">
                    <RadioGroupItem value="6" id="month-6" />
                    <Label htmlFor="month-6" className="cursor-pointer flex-1">6 أشهر</Label>
                  </div>
                  <span className="font-bold text-primary">{prices.sixMonth} جنيه</span>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent">
                  <div className="flex items-center space-x-2 gap-3 flex-1">
                    <RadioGroupItem value="custom" id="month-custom" />
                    <Label htmlFor="month-custom" className="cursor-pointer">مدة مخصصة</Label>
                    {duration > 6 && (
                      <Input
                        type="number"
                        min="1"
                        value={duration}
                        onChange={(e) => setDuration(parseInt(e.target.value) || 1)}
                        className="w-20"
                      />
                    )}
                  </div>
                  {duration > 6 && (
                    <span className="font-bold text-primary">{calculatePrice()} جنيه</span>
                  )}
                </div>
              </div>
            </RadioGroup>
          </div>

          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold mb-4">اختر طريقة الدفع</h3>
            <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
              <div className="grid gap-3">
                <div className="flex items-center space-x-2 gap-3 p-4 border rounded-lg hover:bg-accent cursor-pointer">
                  <RadioGroupItem value="visa" id="visa" />
                  <CreditCard className="w-5 h-5" />
                  <Label htmlFor="visa" className="cursor-pointer flex-1">Visa / Mastercard</Label>
                </div>

                <div className="flex items-center space-x-2 gap-3 p-4 border rounded-lg hover:bg-accent cursor-pointer">
                  <RadioGroupItem value="fawry" id="fawry" />
                  <Smartphone className="w-5 h-5" />
                  <Label htmlFor="fawry" className="cursor-pointer flex-1">Fawry</Label>
                </div>

                <div className="flex items-center space-x-2 gap-3 p-4 border rounded-lg hover:bg-accent cursor-pointer">
                  <RadioGroupItem value="vodafone_cash" id="vodafone" />
                  <Smartphone className="w-5 h-5 text-red-500" />
                  <Label htmlFor="vodafone" className="cursor-pointer flex-1">Vodafone Cash</Label>
                </div>

                <div className="flex items-center space-x-2 gap-3 p-4 border rounded-lg hover:bg-accent cursor-pointer">
                  <RadioGroupItem value="instapay" id="instapay" />
                  <Smartphone className="w-5 h-5 text-blue-500" />
                  <Label htmlFor="instapay" className="cursor-pointer flex-1">InstaPay</Label>
                </div>

                <div className="flex items-center space-x-2 gap-3 p-4 border rounded-lg hover:bg-accent cursor-pointer">
                  <RadioGroupItem value="promo_code" id="promo" />
                  <Check className="w-5 h-5 text-green-500" />
                  <Label htmlFor="promo" className="cursor-pointer flex-1">كود خصم</Label>
                </div>
              </div>
            </RadioGroup>
          </div>

          {paymentMethod === 'promo_code' && (
            <div className="space-y-2">
              <Label htmlFor="promoCode">كود الخصم</Label>
              <Input
                id="promoCode"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="أدخل كود الخصم"
              />
            </div>
          )}

          {paymentMethod && paymentMethod !== 'promo_code' && (
            <div className="space-y-2">
              <Label htmlFor="screenshot">تحميل لقطة شاشة الدفع</Label>
              <div className="border-2 border-dashed rounded-lg p-6 text-center hover:bg-accent cursor-pointer">
                <input
                  type="file"
                  id="screenshot"
                  accept="image/*"
                  onChange={handleScreenshotChange}
                  className="hidden"
                />
                <label htmlFor="screenshot" className="cursor-pointer flex flex-col items-center gap-2">
                  <Upload className="w-8 h-8 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    {screenshot ? screenshot.name : 'اضغط لتحميل لقطة شاشة'}
                  </p>
                </label>
              </div>
            </div>
          )}

          <div className="bg-primary/5 border border-primary/10 rounded-lg p-4">
            <div className="flex justify-between items-center text-lg font-bold">
              <span>المجموع:</span>
              <span className="text-primary">{calculatePrice()} جنيه</span>
            </div>
          </div>

          <div className="flex gap-3">
            <Button type="submit" className="flex-1" disabled={loading}>
              {loading ? 'جاري الإرسال...' : 'إرسال طلب الدفع'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleWhatsAppContact}
              className="gap-2"
            >
              <MessageSquare className="w-4 h-4" />
              تواصل واتساب
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
