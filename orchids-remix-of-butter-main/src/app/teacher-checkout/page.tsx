"use client";

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { GraduationCap, Check, CreditCard, Smartphone, Building2, Loader2, Lock, Calendar, Shield, MessageCircle, Upload, Copy, Phone } from 'lucide-react';
import { Scene } from '@/components/ui/hero-section';
import { toast } from 'sonner';

const PLANS = {
  basic: { name: 'Basic', price: 599, color: 'from-blue-500 to-cyan-500', features: ['10 دروس شهرياً', 'دعم فني أساسي', 'رفع فيديوهات'] },
  premium: { name: 'Premium', price: 999, color: 'from-purple-500 to-pink-500', features: ['دروس غير محدودة', 'دعم فني VIP', 'رفع فيديوهات', 'تحليلات متقدمة', 'أولوية في العرض'] }
};

const PAYMENT_METHODS = [
  { id: 'card', name: 'بطاقة ائتمان', icon: CreditCard, color: 'blue' },
  { id: 'wallet', name: 'محفظة إلكترونية / InstaPay', icon: Smartphone, color: 'green' },
  { id: 'fawry', name: 'Fawry', icon: Building2, color: 'yellow' }
];

const OWNER_PHONES = ['01012345678', '01098765432'];

function TeacherCheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedPlan, setSelectedPlan] = useState<'basic' | 'premium'>('basic');
  const [months, setMonths] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('teacher');
  const [saveCard, setSaveCard] = useState(true);
  const [walletPhone, setWalletPhone] = useState('');
  const [showEwalletFlow, setShowEwalletFlow] = useState(false);
  const [selectedOwnerPhone, setSelectedOwnerPhone] = useState(OWNER_PHONES[0]);
  const [senderPhone, setSenderPhone] = useState('');
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);

  useEffect(() => {
    const plan = searchParams.get('plan') as 'basic' | 'premium';
    const phoneParam = searchParams.get('phone');
    const nameParam = searchParams.get('name');
    const passwordParam = searchParams.get('password');
    const roleParam = searchParams.get('role');
    
    if (plan && (plan === 'basic' || plan === 'premium')) {
      setSelectedPlan(plan);
    }
    if (phoneParam) setPhone(decodeURIComponent(phoneParam));
    if (nameParam) setName(decodeURIComponent(nameParam));
    if (passwordParam) setPassword(decodeURIComponent(passwordParam));
    if (roleParam) setRole(roleParam);
  }, [searchParams]);

  const totalAmount = PLANS[selectedPlan].price * months;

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

    const handleEwalletSubmit = async () => {
      if (!senderPhone || senderPhone.length !== 11) {
        toast.error('يرجى إدخال رقم هاتف صحيح (11 رقم)');
        return;
      }

      if (!screenshot) {
        toast.error('يرجى تحميل لقطة شاشة للتحويل');
        return;
      }

      const isRenewal = searchParams.get('renewal') === 'true';
      
      if (!isRenewal && (!phone || !name || !password)) {
        toast.error('بيانات التسجيل غير مكتملة');
        router.push('/register');
        return;
      }

      setLoading(true);

      try {
        // Use FormData for file upload with all data
        const formData = new FormData();
        formData.append('screenshot', screenshot);
        formData.append('subscriptionType', selectedPlan);
        formData.append('duration', months.toString());
        formData.append('amount', totalAmount.toString());
        formData.append('ownerPhoneNumber', selectedOwnerPhone);
        formData.append('senderPhoneNumber', senderPhone);
        
        // Add new teacher data if not a renewal
        if (!isRenewal) {
          formData.append('teacherName', name);
          formData.append('teacherPhone', phone);
          formData.append('teacherPassword', password);
        }

        const response = await fetch('/api/ewallet-payment-requests', {
          method: 'POST',
          body: formData,
        });

        if (response.ok) {
          toast.success('تم إرسال طلب الدفع بنجاح! سيتم مراجعته من قبل المالك');
          setTimeout(() => {
            router.push(isRenewal ? '/dashboard' : '/login');
          }, 2000);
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

    const handleCheckout = async () => {
      const isRenewal = searchParams.get('renewal') === 'true';
      
      if (!isRenewal && (!phone || !name || !password)) {
        alert('بيانات التسجيل غير مكتملة');
        router.push('/register');
        return;
      }

      if (paymentMethod === 'wallet') {
        setShowEwalletFlow(true);
        return;
      }

      setLoading(true);

      try {
        const metadata = {
          phone,
          name,
          password: password || undefined,
          role,
          subscriptionPlan: selectedPlan,
          months,
          type: 'teacher_subscription',
          saveCard,
          isRenewal: searchParams.get('renewal') === 'true'
        };

        // Handle Fawry payment separately
        if (paymentMethod === 'fawry') {
          const fawryResponse = await fetch('/api/payments/fawry/charge', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              amount: totalAmount,
              email: `${phone}@teacher.platform.com`,
              firstName: name.split(' ')[0] || name,
              lastName: name.split(' ').slice(1).join(' ') || name,
              phone,
              type: 'teacher_subscription',
              metadata
            })
          });

          const fawryData = await fawryResponse.json();

          if (!fawryResponse.ok) {
            throw new Error(fawryData.error || 'فشل إنشاء طلب الدفع عبر فوري');
          }

          if (fawryData.paymentUrl) {
            window.location.href = fawryData.paymentUrl;
          } else if (fawryData.fawryRefNumber) {
            // For pay-at-Fawry, show the reference number
            toast.success(`رقم الدفع في فوري: ${fawryData.fawryRefNumber}`);
            alert(`رقم الدفع في فوري: ${fawryData.fawryRefNumber}\n\nاذهب إلى أقرب فرع فوري وادفع باستخدام هذا الرقم.`);
          } else {
            throw new Error('لم يتم إرجاع معلومات الدفع من فوري');
          }
          setLoading(false);
          return;
        }

        // Handle Card payment via PayMob
        const paymentData = {
          amount: totalAmount * 100,
          currency: 'EGP',
          billing: {
            first_name: name.split(' ')[0] || name,
            last_name: name.split(' ').slice(1).join(' ') || name,
            phone_number: phone,
            email: `${phone}@teacher.platform.com`
          },
          items: [
            {
              name: `اشتراك ${PLANS[selectedPlan].name} - ${months} شهر`,
              amount: totalAmount * 100,
              quantity: 1
            }
          ],
          metadata
        };

        const response = await fetch('/api/payments/paymob/create-intention', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...paymentData,
            paymentMethod: 'card',
            saveCard
          })
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'فشل إنشاء طلب الدفع');
        }

        if (data.checkoutUrl) {
          window.location.href = data.checkoutUrl;
        } else {
          throw new Error('لم يتم إرجاع رابط الدفع');
        }
      } catch (error: any) {
        alert(error.message || 'حدث خطأ أثناء معالجة الدفع');
        setLoading(false);
      }
    };

  return (
    <div className="min-h-screen flex flex-col bg-background animate-fade-in relative overflow-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <Scene />
      </div>
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-black/60 via-black/40 to-background" />

      <nav className="relative z-20 w-full px-4 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-center">
          <div className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/30 to-[#4ec9b0]/20 flex items-center justify-center border-2 border-primary/40 shadow-lg animate-pulse-glow">
              <GraduationCap className="w-5 h-5 text-primary" />
            </div>
            <span className="text-lg font-bold bg-gradient-to-r from-primary via-[#4ec9b0] to-primary bg-clip-text text-transparent">معلمينك</span>
          </div>
        </div>
      </nav>

      <div className="flex-1 flex items-start justify-center p-4 md:p-8 relative z-10">
        <div className="w-full max-w-7xl grid md:grid-cols-2 gap-6 animate-scale-in">
          
          {/* LEFT SIDE: CHECKOUT SUMMARY */}
          <Card className="p-6 md:p-8 bg-white/10 backdrop-blur-2xl border border-white/20 shadow-2xl rounded-3xl h-fit sticky top-8">
            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-500/30 to-emerald-500/20 flex items-center justify-center mx-auto mb-4 border-2 border-green-500/40 shadow-lg">
                <Lock className="w-8 h-8 text-green-500" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">ملخص الطلب</h2>
              <p className="text-white/70 text-sm">مراجعة تفاصيل اشتراكك</p>
            </div>

            <div className={`p-6 rounded-2xl bg-gradient-to-br ${PLANS[selectedPlan].color} mb-6`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">{PLANS[selectedPlan].name}</h3>
                <div className="text-right">
                  <p className="text-2xl font-bold text-white">{PLANS[selectedPlan].price} ج.م</p>
                  <p className="text-white/80 text-xs">شهرياً</p>
                </div>
              </div>
              <div className="space-y-2">
                {PLANS[selectedPlan].features.map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-white" />
                    <p className="text-white/90 text-sm">{feature}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 mb-6">
              <div className="flex justify-between items-center p-4 rounded-xl bg-white/10">
                <span className="text-white/80">المدة</span>
                <span className="text-white font-bold">{months} شهر</span>
              </div>
              <div className="flex justify-between items-center p-4 rounded-xl bg-white/10">
                <span className="text-white/80">السعر الشهري</span>
                <span className="text-white font-bold">{PLANS[selectedPlan].price} ج.م</span>
              </div>
              <div className="flex justify-between items-center p-4 rounded-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30">
                <span className="text-white font-medium">الإجمالي</span>
                <span className="text-white text-2xl font-bold">{totalAmount} ج.م</span>
              </div>
            </div>

            <div className="space-y-3 text-white/60 text-xs">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-green-400" />
                <p>جميع المدفوعات مشفرة وآمنة</p>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-400" />
                <p>يبدأ الاشتراك فوراً بعد الدفع</p>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-purple-400" />
                <p>حماية بيانات البطاقة مع PayMob</p>
              </div>
            </div>
          </Card>

          {/* RIGHT SIDE: PLAN & PAYMENT SELECTOR */}
          <Card className="p-6 md:p-8 bg-white/10 backdrop-blur-2xl border border-white/20 shadow-2xl rounded-3xl">
            <h1 className="text-3xl font-bold text-white mb-6 text-center">إتمام الدفع</h1>

            {!showEwalletFlow ? (
              <>
                {/* PLAN SELECTION */}
                <div className="mb-8">
                  <Label className="text-white mb-4 block text-lg font-medium">اختر باقتك</Label>
                  <div className="grid grid-cols-2 gap-4">
                    {Object.entries(PLANS).map(([key, plan]) => (
                      <button
                        key={key}
                        onClick={() => setSelectedPlan(key as 'basic' | 'premium')}
                        disabled={loading}
                        className={`p-5 rounded-2xl border-2 transition-all duration-300 ${
                          selectedPlan === key
                            ? `bg-gradient-to-br ${plan.color} border-white/50 shadow-2xl scale-105`
                            : 'bg-white/10 border-white/30 hover:border-white/50'
                        }`}
                      >
                        <div className="flex flex-col items-center gap-2">
                          {selectedPlan === key && (
                            <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center">
                              <Check className="w-4 h-4 text-purple-600" />
                            </div>
                          )}
                          <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                          <p className="text-2xl font-bold text-white">{plan.price} <span className="text-sm">ج.م</span></p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* MONTHS SELECTION */}
                <div className="mb-8">
                  <Label className="text-white mb-4 block text-lg font-medium">عدد الأشهر</Label>
                  <div className="flex items-center gap-4">
                    <Button
                      type="button"
                      onClick={() => setMonths(Math.max(1, months - 1))}
                      disabled={months <= 1 || loading}
                      className="w-12 h-12 text-xl bg-white/20 hover:bg-white/30 border border-white/30 disabled:opacity-50"
                    >
                      -
                    </Button>
                    <div className="flex-1 text-center">
                      <Input
                        type="number"
                        min="1"
                        max="12"
                        value={months}
                        onChange={(e) => setMonths(Math.max(1, Math.min(12, parseInt(e.target.value) || 1)))}
                        disabled={loading}
                        className="text-center text-2xl font-bold bg-white/20 border-white/30 text-white h-12"
                      />
                      <p className="text-white/70 text-sm mt-2">شهر</p>
                    </div>
                    <Button
                      type="button"
                      onClick={() => setMonths(Math.min(12, months + 1))}
                      disabled={months >= 12 || loading}
                      className="w-12 h-12 text-xl bg-white/20 hover:bg-white/30 border border-white/30 disabled:opacity-50"
                    >
                      +
                    </Button>
                  </div>
                </div>

                {/* PAYMENT METHOD SELECTION */}
                <div className="mb-8">
                  <Label className="text-white mb-4 block text-lg font-medium">طريقة الدفع</Label>
                  <div className="grid grid-cols-1 gap-3">
                    {PAYMENT_METHODS.map((method) => {
                      const Icon = method.icon;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() => setPaymentMethod(method.id)}
                          disabled={loading}
                          className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                            paymentMethod === method.id
                              ? 'border-white bg-white/20 shadow-lg scale-105'
                              : 'border-white/30 bg-white/10 hover:border-white/50'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Icon className={`w-7 h-7 ${paymentMethod === method.id ? 'text-white' : 'text-white/70'}`} />
                            <span className={`text-base font-medium ${paymentMethod === method.id ? 'text-white' : 'text-white/70'}`}>
                              {method.name}
                            </span>
                            {paymentMethod === method.id && <Check className="w-5 h-5 text-white mr-auto" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* SAVE CARD OPTION */}
                {paymentMethod === 'card' && (
                  <div className="mb-8 p-4 rounded-xl bg-blue-500/10 border border-blue-500/30">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <CreditCard className="w-5 h-5 text-blue-400" />
                        <div>
                          <p className="text-white font-medium">حفظ بيانات البطاقة</p>
                          <p className="text-white/60 text-xs">للتجديد التلقائي الشهري</p>
                        </div>
                      </div>
                      <Switch
                        checked={saveCard}
                        onCheckedChange={setSaveCard}
                        disabled={loading}
                      />
                    </div>
                  </div>
                )}

                {/* CHECKOUT BUTTON */}
                <Button
                  onClick={handleCheckout}
                  disabled={loading}
                  className="w-full h-14 text-lg font-bold bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                      جارٍ توجيهك للدفع...
                    </>
                  ) : (
                    <>
                      <Lock className="w-5 h-5 ml-2" />
                      المتابعة للدفع - {totalAmount} ج.م
                    </>
                  )}
                </Button>
              </>
            ) : (
              <>
                {/* E-WALLET FLOW */}
                <div className="space-y-6">
                  <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-xl">
                    <h3 className="text-white font-semibold mb-2 flex items-center gap-2">
                      <Phone className="w-5 h-5" />
                      خطوات الدفع عبر المحفظة الإلكترونية
                    </h3>
                    <ol className="text-white/80 text-sm space-y-2 mr-5 list-decimal">
                      <li>اختر رقم المحفظة الإلكترونية المراد التحويل إليه</li>
                      <li>احفظ الرقم وقم بتحويل {totalAmount} جنيه من محفظتك</li>
                      <li>أدخل رقم هاتفك الذي حولت منه</li>
                      <li>ارفع صورة إثبات التحويل</li>
                      <li>أرسل الطلب وانتظر الموافقة</li>
                    </ol>
                  </div>

                  <div>
                    <Label className="text-white mb-3 block text-base font-medium">رقم محفظة المنصة للتحويل إليه</Label>
                    <div className="space-y-2">
                      {OWNER_PHONES.map((ownerPhone) => (
                        <button
                          key={ownerPhone}
                          type="button"
                          onClick={() => setSelectedOwnerPhone(ownerPhone)}
                          className={`w-full p-4 rounded-xl border-2 transition-all ${
                            selectedOwnerPhone === ownerPhone
                              ? 'border-white bg-white/20'
                              : 'border-white/30 bg-white/10 hover:border-white/50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-white font-mono text-lg" dir="ltr">{ownerPhone}</span>
                            <div className="flex items-center gap-2">
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigator.clipboard.writeText(ownerPhone);
                                  toast.success('تم نسخ الرقم');
                                }}
                                className="text-white hover:bg-white/10"
                              >
                                <Copy className="w-4 h-4" />
                              </Button>
                              {selectedOwnerPhone === ownerPhone && (
                                <Check className="w-5 h-5 text-white" />
                              )}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                    <p className="text-white/60 text-xs mt-2">
                      يمكنك التحويل عبر فودافون كاش، InstaPay، أو أي محفظة إلكترونية أخرى
                    </p>
                  </div>

                  <div>
                    <Label className="text-white mb-3 block text-base font-medium">رقم هاتفك الذي حولت منه المبلغ *</Label>
                    <Input
                      type="tel"
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                      placeholder="01xxxxxxxxx"
                      maxLength={11}
                      dir="ltr"
                      disabled={loading}
                      className="h-12 text-lg bg-white/20 border-white/30 text-white placeholder:text-white/50"
                      required
                    />
                    <p className="text-white/60 text-xs mt-1">
                      يجب أن يطابق الرقم الذي حولت منه المبلغ للتحقق
                    </p>
                  </div>

                  <div>
                    <Label className="text-white mb-3 block text-base font-medium flex items-center gap-2">
                      <Upload className="w-4 h-4" />
                      صورة إثبات التحويل *
                    </Label>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById('screenshot-upload')?.click()}
                      disabled={loading}
                      className="w-full h-24 border-dashed border-2 border-white/30 bg-white/10 hover:bg-white/20 text-white"
                    >
                      <Upload className="w-6 h-6 ml-2" />
                      {screenshot ? 'تغيير الصورة' : 'ارفع صورة التحويل'}
                    </Button>
                    <input
                      id="screenshot-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleScreenshotChange}
                      className="hidden"
                    />
                    {screenshotPreview && (
                      <div className="relative rounded-lg overflow-hidden border border-white/30 mt-3">
                        <img
                          src={screenshotPreview}
                          alt="Screenshot preview"
                          className="w-full h-48 object-cover"
                        />
                      </div>
                    )}
                    <p className="text-white/60 text-xs mt-1">
                      التقط صورة لشاشة تأكيد التحويل من محفظتك
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowEwalletFlow(false)}
                      disabled={loading}
                      className="flex-1 border-white/30 text-white hover:bg-white/20"
                    >
                      رجوع
                    </Button>
                    <Button
                      type="button"
                      onClick={handleEwalletSubmit}
                      disabled={loading}
                      className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                          جارٍ الإرسال...
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4 ml-2" />
                          إرسال الطلب
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </>
            )}

            {/* WHATSAPP BUTTON */}
            <Button
              type="button"
              variant="outline"
              onClick={() => window.parent.postMessage({ type: "OPEN_EXTERNAL_URL", data: { url: "https://wa.me/201234567890" } }, "*")}
              className="w-full h-12 mt-3 text-base font-medium bg-green-500/10 hover:bg-green-500/20 border-green-500/30 hover:border-green-500/50 text-white"
            >
              <MessageCircle className="w-5 h-5 ml-2" />
              تواصل معنا عبر واتساب
            </Button>

            <p className="text-white/50 text-xs text-center mt-4">
              بالنقر على "المتابعة للدفع"، أنت توافق على شروط الخدمة وسياسة الخصوصية
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function TeacherCheckoutPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    }>
      <TeacherCheckoutContent />
    </Suspense>
  );
}
