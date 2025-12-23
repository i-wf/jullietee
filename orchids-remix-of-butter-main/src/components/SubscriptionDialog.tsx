"use client";

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Loader2, Crown, Zap, Upload, MessageCircle, Check, Key } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'; // Added import
import { toast } from 'sonner';

interface SubscriptionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  folderId: number;
  folderName: string;
  studentId: number;
  onSubscriptionSuccess: () => void;
}

export function SubscriptionDialog({
  isOpen,
  onClose,
  folderId,
  folderName,
  studentId,
  onSubscriptionSuccess,
}: SubscriptionDialogProps) {
  const [paymentMethod, setPaymentMethod] = useState<'vodafone_cash' | 'fawry' | 'instapay'>('vodafone_cash');
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Fixed price for now, as tiers are removed
  const PRICE = 150;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setScreenshot(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleWhatsAppContact = () => {
    const message = encodeURIComponent(
      `مرحباً، أريد الاشتراك في المجلد: ${folderName}\nالسعر: ${PRICE} جنيه\nID الطالب: ${studentId}`
    );
    window.open(`https://wa.me/201234567890?text=${message}`, '_blank');
  };

  const handleSubmit = async () => {
    if (!screenshot) {
      toast.error('يرجى رفع صورة إيصال الدفع');
      return;
    }

    setLoading(true);

    try {
      const uploadFormData = new FormData();
      uploadFormData.append('file', screenshot);
      uploadFormData.append('folder', 'payment-screenshots');

      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: uploadFormData,
      });

      if (!uploadResponse.ok) {
        throw new Error('فشل رفع الصورة');
      }

      const uploadData = await uploadResponse.json();
      const screenshotUrl = uploadData.url;

      const startDate = new Date().toISOString();
      const endDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

      const response = await fetch('/api/payment-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          folderId,
          subscriptionType: 'premium', // Defaulting to premium as backend might expect a value
          paymentMethod,
          amount: PRICE,
          screenshotUrl,
          startDate,
          endDate,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to submit payment request');
      }

      toast.success('تم إرسال طلب الاشتراك بنجاح! سيتم مراجعته قريباً');
      onClose();
      onSubscriptionSuccess();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'حدث خطأ');
    } finally {
      setLoading(false);
    }
  };

  const [activeTab, setActiveTab] = useState<'online' | 'code'>('online');
  const [code, setCode] = useState('');
  const [verifyingCode, setVerifyingCode] = useState(false);

  const handleUseCode = async () => {
    if (!code.trim()) {
      toast.error('الرجاء إدخال الكود');
      return;
    }

    setVerifyingCode(true);
    try {
      const response = await fetch('/api/invitation-codes/use', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code.trim(),
          studentId,
          folderId
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'كود غير صالح');
      }

      toast.success('تم تفعيل الاشتراك بالكود بنجاح! ✓');
      onSubscriptionSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'فشل تفعيل الكود');
    } finally {
      setVerifyingCode(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right text-2xl flex items-center gap-2">
            <Crown className="w-6 h-6 text-[#007acc]" />
            الاشتراك في {folderName}
          </DialogTitle>
          <DialogDescription className="text-right">
            اختر طريقة تفعيل الاشتراك المناسبة لك
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
          <TabsList className="grid w-full grid-cols-2 h-12 bg-[#252526] p-1 rounded-xl">
            <TabsTrigger value="online" className="rounded-lg data-[state=active]:bg-[#007acc] data-[state=active]:text-white">
              <Zap className="w-4 h-4 ml-2" />
              دفع أونلاين
            </TabsTrigger>
            <TabsTrigger value="code" className="rounded-lg data-[state=active]:bg-[#007acc] data-[state=active]:text-white">
              <Key className="w-4 h-4 ml-2" />
              كود تفعيل
            </TabsTrigger>
          </TabsList>

          <TabsContent value="online" className="space-y-6 py-4 mt-2">
            {/* Existing Online Payment UI */}
            <div className="space-y-6">
              {/* Info Card - Direct folder subscription */}
              <div className="p-4 bg-[#252526] rounded-xl border border-[#3e3e42]">
                <p className="text-sm font-medium mb-2">معلومات الاشتراك:</p>
                <div className="space-y-1">
                  <p className="text-xs text-gray-400">المادة: {folderName}</p>
                  <p className="text-sm font-bold text-[#007acc] mt-2">السعر الشهري: {PRICE} ج.م</p>
                </div>
              </div>

              {/* Payment Methods */}
              <div className="space-y-3">
                <Label className="text-base font-semibold">طريقة الدفع</Label>
                <RadioGroup value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as any)}>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className={`flex items-center space-x-2 space-x-reverse p-3 border rounded-xl cursor-pointer ${paymentMethod === 'vodafone_cash' ? 'border-[#007acc] bg-[#007acc]/5' : 'border-[#3e3e42]'}`} onClick={() => setPaymentMethod('vodafone_cash')}>
                      <RadioGroupItem value="vodafone_cash" id="vodafone" />
                      <Label htmlFor="vodafone" className="flex-1 cursor-pointer text-sm">فودافون كاش</Label>
                    </div>
                    <div className={`flex items-center space-x-2 space-x-reverse p-3 border rounded-xl cursor-pointer ${paymentMethod === 'instapay' ? 'border-[#007acc] bg-[#007acc]/5' : 'border-[#3e3e42]'}`} onClick={() => setPaymentMethod('instapay')}>
                      <RadioGroupItem value="instapay" id="instapay" />
                      <Label htmlFor="instapay" className="flex-1 cursor-pointer text-sm">انستا باي</Label>
                    </div>
                    <div className={`flex items-center space-x-2 space-x-reverse p-3 border rounded-xl cursor-pointer ${paymentMethod === 'fawry' ? 'border-[#007acc] bg-[#007acc]/5' : 'border-[#3e3e42]'}`} onClick={() => setPaymentMethod('fawry')}>
                      <RadioGroupItem value="fawry" id="fawry" />
                      <Label htmlFor="fawry" className="flex-1 cursor-pointer text-sm">فوري</Label>
                    </div>
                  </div>
                </RadioGroup>
              </div>

              {/* Screenshot Upload UI preserved... */}
              <div className="p-4 bg-[#252526] rounded-xl border border-[#3e3e42]">
                <p className="text-sm font-medium mb-2">بيانات التحويل:</p>
                <p className="text-xs text-gray-400">
                  {paymentMethod === 'vodafone_cash' && 'رقم فودافون كاش: 01012345678'}
                  {paymentMethod === 'instapay' && 'InstaPay ID: student@instapay'}
                  {paymentMethod === 'fawry' && 'كود فوري للخدمة: 789'}
                </p>
                <p className="text-sm font-bold text-[#007acc] mt-2">المبلغ: {PRICE} ج.م</p>
              </div>

              <div className="space-y-3">
                <Label className="text-base font-semibold">ارفق صورة التحويل</Label>
                <div className="border-2 border-dashed border-[#3e3e42] rounded-xl p-8 text-center bg-[#252526] hover:border-[#007acc]/50 transition-colors cursor-pointer" onClick={() => document.getElementById('screenshot-upload')?.click()}>
                  {screenshotPreview ? (
                    <img src={screenshotPreview} className="max-h-40 mx-auto rounded-lg shadow-xl" />
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <Upload className="w-10 h-10 text-gray-500" />
                      <p className="text-sm text-gray-400">اضغط لرفع الإيصال</p>
                    </div>
                  )}
                  <input id="screenshot-upload" type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                </div>
              </div>

              <Button onClick={handleSubmit} disabled={loading || !screenshot} className="w-full h-12 bg-[#007acc] hover:bg-[#007acc]/90 text-white font-bold text-lg rounded-xl">
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'إرسال طلب الاشتراك'}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="code" className="space-y-6 py-6 mt-2">
            <div className="p-4 bg-[#007acc]/10 rounded-xl border border-[#007acc]/20 text-center">
              <p className="text-sm text-gray-300">
                أدخل كود التفعيل الذي حصلت عليه من معلمك لتفعيل الاشتراك فوراً
              </p>
            </div>

            <div className="space-y-4">
              <div className="text-center space-y-2">
                <Label htmlFor="code" className="text-lg font-bold">كود التفعيل</Label>
                <Input
                  id="code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="EX: CODE-123-ABC"
                  className="h-14 text-center text-2xl font-mono tracking-widest bg-[#252526] border-[#3e3e42] focus:border-[#007acc] rounded-xl"
                />
              </div>

              <Button
                onClick={handleUseCode}
                disabled={verifyingCode || !code.trim()}
                className="w-full h-14 bg-green-600 hover:bg-green-700 text-white font-bold text-lg rounded-xl shadow-lg shadow-green-900/20"
              >
                {verifyingCode ? <Loader2 className="w-6 h-6 animate-spin" /> : 'تفعيل الكود الآن ✓'}
              </Button>
            </div>

            <div className="pt-4 border-t border-[#3e3e42]">
              <p className="text-xs text-gray-500 text-center">
                لا تملك كود؟ يمكنك الدفع أونلاين أو التواصل مع المعلم
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}