"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Upload, Loader2, Phone, Wallet, Image as ImageIcon, Clock, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface TeacherEwalletPaymentProps {
  planType: 'basic' | 'premium';
  onBack: () => void;
}

const OWNER_PHONES = ['01012345678', '01098765432'];

export function TeacherEwalletPayment({ planType, onBack }: TeacherEwalletPaymentProps) {
  const { user } = useAuth();
  const [duration, setDuration] = useState<number>(1);
  const [selectedOwnerPhone, setSelectedOwnerPhone] = useState(OWNER_PHONES[0]);
  const [senderPhone, setSenderPhone] = useState('');
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [prices, setPrices] = useState({ monthly: 0, threeMonth: 0, sixMonth: 0 });
  const [myRequests, setMyRequests] = useState<any[]>([]);

  useEffect(() => {
    fetchPrices();
    fetchMyRequests();
  }, [planType, user]);

  const fetchPrices = async () => {
    setPrices({
      monthly: planType === 'basic' ? 500 : 1000,
      threeMonth: planType === 'basic' ? 1350 : 2700,
      sixMonth: planType === 'basic' ? 2400 : 4800,
    });
  };

  const fetchMyRequests = async () => {
    if (!user?.id) return;
    try {
      const response = await fetch(`/api/ewallet-payment-requests?teacherId=${user.id}`);
      if (response.ok) {
        const data = await response.json();
        setMyRequests(data);
      }
    } catch (error) {
      console.error('Error fetching requests:', error);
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
        const reader = new FileReader();
        reader.onloadend = () => {
          setScreenshotPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        toast.error('يرجى تحميل صورة فقط');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!senderPhone || senderPhone.length !== 11) {
      toast.error('يرجى إدخال رقم هاتف صحيح (11 رقم)');
      return;
    }

    if (!screenshot) {
      toast.error('يرجى تحميل لقطة شاشة للتحويل');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('screenshot', screenshot);

      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!uploadResponse.ok) {
        throw new Error('فشل رفع الصورة');
      }

      const { url: screenshotUrl } = await uploadResponse.json();

      const response = await fetch('/api/ewallet-payment-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teacherId: user?.id,
          subscriptionType: planType,
          duration,
          amount: calculatePrice(),
          ownerPhoneNumber: selectedOwnerPhone,
          senderPhoneNumber: senderPhone,
          screenshotUrl,
        }),
      });

      if (response.ok) {
        toast.success('تم إرسال طلب الدفع بنجاح! سيتم مراجعته من قبل المالك');
        setScreenshot(null);
        setScreenshotPreview(null);
        setSenderPhone('');
        fetchMyRequests();
      } else {
        const error = await response.json();
        toast.error(error.error || 'فشل إرسال طلب الدفع');
      }
    } catch (error) {
      console.error('Error submitting payment:', error);
      toast.error('حدث خطأ أثناء إرسال الطلب');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'approved':
        return 'تم الموافقة';
      case 'rejected':
        return 'مرفوض';
      default:
        return 'قيد المراجعة';
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Wallet className="w-6 h-6 text-primary" />
          الدفع عبر المحفظة الإلكترونية - خطة {planType === 'basic' ? 'Basic' : 'Premium'}
        </h2>
        <p className="text-sm text-muted-foreground mt-2">
          قم بتحويل المبلغ للمحفظة الإلكترونية وأرسل إثبات الدفع
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="p-6 space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5" />
              اختر مدة الاشتراك
            </h3>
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
                    <Label htmlFor="month-3" className="cursor-pointer flex-1">3 أشهر (خصم 10%)</Label>
                  </div>
                  <span className="font-bold text-primary">{prices.threeMonth} جنيه</span>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent cursor-pointer">
                  <div className="flex items-center space-x-2 gap-3">
                    <RadioGroupItem value="6" id="month-6" />
                    <Label htmlFor="month-6" className="cursor-pointer flex-1">6 أشهر (خصم 20%)</Label>
                  </div>
                  <span className="font-bold text-primary">{prices.sixMonth} جنيه</span>
                </div>
              </div>
            </RadioGroup>

            <div className="mt-4 p-4 bg-primary/10 rounded-lg">
              <p className="text-sm font-semibold">المبلغ الإجمالي: <span className="text-xl text-primary">{calculatePrice()} جنيه</span></p>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Phone className="w-5 h-5" />
              اختر رقم المحفظة للتحويل
            </h3>
            <RadioGroup value={selectedOwnerPhone} onValueChange={setSelectedOwnerPhone}>
              <div className="grid gap-3">
                {OWNER_PHONES.map((phone) => (
                  <div key={phone} className="flex items-center p-4 border rounded-lg hover:bg-accent cursor-pointer">
                    <RadioGroupItem value={phone} id={phone} />
                    <Label htmlFor={phone} className="cursor-pointer flex-1 mr-3" dir="ltr">
                      {phone}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
            <p className="text-xs text-muted-foreground mt-2">
              قم بتحويل المبلغ إلى أحد الأرقام أعلاه عبر فودافون كاش أو أي محفظة أخرى
            </p>
          </div>

          <div>
            <Label htmlFor="senderPhone" className="mb-2 block font-semibold">
              رقم هاتفك الذي أرسلت منه المبلغ *
            </Label>
            <Input
              id="senderPhone"
              type="tel"
              value={senderPhone}
              onChange={(e) => setSenderPhone(e.target.value)}
              placeholder="01xxxxxxxxx"
              maxLength={11}
              dir="ltr"
              className="text-lg"
              required
            />
            <p className="text-xs text-muted-foreground mt-1">
              يجب أن يطابق الرقم الذي حولت منه المبلغ
            </p>
          </div>

          <div>
            <Label htmlFor="screenshot" className="mb-2 block font-semibold flex items-center gap-2">
              <ImageIcon className="w-4 h-4" />
              صورة إثبات التحويل *
            </Label>
            <div className="flex flex-col gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => document.getElementById('screenshot')?.click()}
                className="w-full h-24 border-dashed"
              >
                <Upload className="w-6 h-6 ml-2" />
                {screenshot ? 'تغيير الصورة' : 'ارفع صورة التحويل'}
              </Button>
              <input
                id="screenshot"
                type="file"
                accept="image/*"
                onChange={handleScreenshotChange}
                className="hidden"
              />
              {screenshotPreview && (
                <div className="relative rounded-lg overflow-hidden border">
                  <img
                    src={screenshotPreview}
                    alt="Screenshot preview"
                    className="w-full h-48 object-cover"
                  />
                </div>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              التقط صورة لشاشة تأكيد التحويل من محفظتك
            </p>
          </div>

          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onBack}
              disabled={loading}
              className="flex-1"
            >
              رجوع
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                  جارٍ الإرسال...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 ml-2" />
                  إرسال الطلب
                </>
              )}
            </Button>
          </div>
        </Card>
      </form>

      {myRequests.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">طلبات الدفع السابقة</h3>
          <div className="space-y-3">
            {myRequests.map((request) => (
              <div
                key={request.id}
                className="p-4 border rounded-lg flex items-center justify-between"
              >
                <div>
                  <p className="font-semibold">{request.amount} جنيه - {request.duration} شهر</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(request.createdAt).toLocaleString('ar-EG')}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(request.status)}`}>
                  {getStatusText(request.status)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
