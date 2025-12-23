"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Smartphone, Upload, CheckCircle, AlertCircle, Loader2, Copy, Phone } from 'lucide-react';
import { toast } from 'sonner';

interface Props {
  open: boolean;
  onClose: () => void;
  subscriptionType: 'basic' | 'premium';
  months: number;
  totalAmount: number;
  teacherId: number;
  teacherPhone: string;
}

const OWNER_PAYMENT_NUMBERS = [
  { label: 'فودافون كاش', number: '01234567890', icon: '📱' },
  { label: 'إنستا باي', number: '01234567891', icon: '💳' },
];

export function EwalletPaymentFlow({
  open,
  onClose,
  subscriptionType,
  months,
  totalAmount,
  teacherId,
  teacherPhone
}: Props) {
  const [senderPhone, setSenderPhone] = useState(teacherPhone || '');
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleCopyNumber = (number: string) => {
    navigator.clipboard.writeText(number);
    toast.success('تم نسخ الرقم');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setScreenshot(e.target.files[0]);
    }
  };

  const handleSubmit = async () => {
    if (!senderPhone || !screenshot) {
      toast.error('يرجى إدخال رقم الهاتف وإرفاق لقطة الشاشة');
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('screenshot', screenshot);
      formData.append('subscriptionType', subscriptionType);
      formData.append('duration', months.toString());
      formData.append('amount', totalAmount.toString());
      formData.append('senderPhoneNumber', senderPhone);
      formData.append('ownerPhoneNumber', OWNER_PAYMENT_NUMBERS[0].number);

      const response = await fetch('/api/ewallet-payment-requests', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'فشل إرسال طلب الدفع');
      }

      setSuccess(true);
      toast.success('تم إرسال طلب الدفع بنجاح');
      
      setTimeout(() => {
        onClose();
        window.location.href = '/dashboard';
      }, 2000);
    } catch (error: any) {
      toast.error(error.message || 'حدث خطأ أثناء إرسال الطلب');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Smartphone className="w-6 h-6 text-green-500" />
            الدفع عبر المحفظة الإلكترونية
          </DialogTitle>
        </DialogHeader>

        {!success ? (
          <div className="space-y-6">
            <Card className="p-4 bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">الباقة</span>
                  <span className="text-sm">{subscriptionType === 'premium' ? 'Premium' : 'Basic'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">المدة</span>
                  <span className="text-sm">{months} شهر</span>
                </div>
                <div className="flex items-center justify-between border-t border-blue-200 dark:border-blue-800 pt-3">
                  <span className="text-base font-bold">المبلغ الإجمالي</span>
                  <span className="text-lg font-bold text-green-600">{totalAmount} ج.م</span>
                </div>
              </div>
            </Card>

            <div className="space-y-3">
              <h3 className="font-semibold text-base flex items-center gap-2">
                <span className="bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm">1</span>
                اختر رقم الدفع
              </h3>
              <div className="grid gap-3">
                {OWNER_PAYMENT_NUMBERS.map((payment, index) => (
                  <Card key={index} className="p-4 hover:bg-accent transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{payment.icon}</span>
                        <div>
                          <p className="font-medium">{payment.label}</p>
                          <p className="text-lg font-bold text-primary" dir="ltr">{payment.number}</p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopyNumber(payment.number)}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-base flex items-center gap-2">
                <span className="bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm">2</span>
                أدخل رقم هاتفك المرسل
              </h3>
              <div>
                <Label htmlFor="sender-phone" className="mb-2 block">
                  رقم الهاتف المرسل منه
                </Label>
                <Input
                  id="sender-phone"
                  type="tel"
                  value={senderPhone}
                  onChange={(e) => setSenderPhone(e.target.value)}
                  placeholder="01xxxxxxxxx"
                  dir="ltr"
                  className="text-lg"
                  required
                />
                <p className="text-sm text-muted-foreground mt-2">
                  <Phone className="w-4 h-4 inline mr-1" />
                  سنستخدم هذا الرقم للتحقق من الدفع
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-base flex items-center gap-2">
                <span className="bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm">3</span>
                ارفع لقطة شاشة للتحويل
              </h3>
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-6 text-center">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="screenshot-upload"
                />
                <label htmlFor="screenshot-upload" className="cursor-pointer">
                  <Upload className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                  {screenshot ? (
                    <p className="text-sm text-green-600 font-medium">{screenshot.name}</p>
                  ) : (
                    <>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                        اضغط لاختيار صورة
                      </p>
                      <p className="text-xs text-gray-500">PNG, JPG حتى 10MB</p>
                    </>
                  )}
                </label>
              </div>
            </div>

            <Card className="p-4 bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800">
              <div className="flex gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0" />
                <div className="text-sm space-y-1">
                  <p className="font-medium text-yellow-800 dark:text-yellow-200">ملاحظات هامة:</p>
                  <ul className="list-disc list-inside text-yellow-700 dark:text-yellow-300 space-y-1">
                    <li>تأكد من إرسال المبلغ الصحيح ({totalAmount} ج.م)</li>
                    <li>احتفظ بلقطة الشاشة للتحويل</li>
                    <li>سيتم مراجعة طلبك خلال 24 ساعة</li>
                  </ul>
                </div>
              </div>
            </Card>

            <Button
              onClick={handleSubmit}
              disabled={!senderPhone || !screenshot || uploading}
              className="w-full h-12 text-base font-semibold bg-gradient-to-r from-green-500 to-emerald-500"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                  جارٍ الإرسال...
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5 ml-2" />
                  إرسال طلب الدفع
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="py-8 text-center space-y-4">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
            <h3 className="text-xl font-bold text-green-600">تم إرسال الطلب بنجاح!</h3>
            <p className="text-muted-foreground">
              سيتم مراجعة طلبك وتفعيل اشتراكك خلال 24 ساعة
            </p>
            <p className="text-sm text-muted-foreground">
              ستتلقى إشعاراً عند الموافقة على طلبك
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
