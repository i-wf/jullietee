"use client";

import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import {
  CreditCard,
  Smartphone,
  Wallet,
  Upload,
  CheckCircle2,
  Loader2,
  History,
  TrendingUp,
  Sparkles
} from "lucide-react";
import { toast } from "sonner";

interface WalletRefillModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: number;
  currentBalance: number;
  onSuccess: () => void;
}

type PaymentMethod = 'gateway' | 'vodafone_cash' | 'instapay';

export function WalletRefillModal({ isOpen, onClose, userId, currentBalance, onSuccess }: WalletRefillModalProps) {
  const [amount, setAmount] = useState<string>('50');
  const [method, setMethod] = useState<PaymentMethod>('gateway');
  const [loading, setLoading] = useState(false);
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [screenshotUrl, setScreenshotUrl] = useState<string>('');
  const [senderPhone, setSenderPhone] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [transactions, setTransactions] = useState<any[]>([]);

  const handleRefill = async () => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount < 5) {
      toast.error('الحد الأدنى للشحن هو 5 جنيهات');
      return;
    }

    setLoading(true);
    try {
      if (method === 'gateway') {
        const response = await fetch('/api/wallet/refill', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId,
            amount: numAmount,
            paymentMethod: 'paymob' // Use 'paymob' as per API route
          }),
        });

        const data = await response.json();
        if (data.checkoutUrl) {
          window.location.href = data.checkoutUrl;
        } else {
          toast.error('فشل في بدء عملية الدفع');
        }
      } else {
        if (!screenshot) {
          toast.error('يرجى رفع صورة التحويل');
          setLoading(false);
          return;
        }

        const formData = new FormData();
        formData.append('file', screenshot);
        formData.append('type', 'image');

        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        const uploadData = await uploadRes.json();

        if (!uploadData.success) throw new Error('فشل رفع الصورة');

        const response = await fetch('/api/wallet/refill', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId,
            amount: numAmount,
            paymentMethod: method,
            screenshotUrl: uploadData.url, // Correct field from upload API
            senderPhone
          }),
        });

        const data = await response.json();
        if (data.success) {
          toast.success('تم إرسال طلب الشحن بنجاح. سيتم المراجعة من قبل الإدارة.');
          onClose();
          onSuccess();
        } else {
          toast.error(data.error || 'فشل إرسال الطلب');
        }
      }
    } catch (error) {
      console.error('Wallet refill error:', error);
      toast.error('حدث خطأ أثناء محاولة الشحن');
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch(`/api/wallet/transactions?userId=${userId}`);
      const data = await res.json();
      setTransactions(data);
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] bg-[#1e1e1e] border-[#3e3e42] text-white p-0 overflow-hidden rounded-[2rem] max-h-[90vh] flex flex-col">
        <div className="bg-gradient-to-br from-[#007acc]/20 to-transparent p-6 border-b border-[#3e3e42] shrink-0">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#007acc] flex items-center justify-center shadow-lg shadow-[#007acc]/20">
                  <Wallet className="w-6 h-6 text-white" />
                </div>
                <div>
                  <DialogTitle className="text-2xl font-black text-white">رصيدي</DialogTitle>
                  <DialogDescription className="text-gray-400">اشحن رصيدك بسهولة</DialogDescription>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-1">الرصيد الحالي</p>
                <p className="text-2xl font-black text-[#007acc]">{currentBalance} <span className="text-sm">ج.م</span></p>
              </div>
            </div>
          </DialogHeader>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar flex-1">
          {!showHistory ? (
            <div className="space-y-6">
              <div className="space-y-4">
                <Label className="text-sm font-black text-gray-400">مبلغ الشحن (أقل مبلغ 5 ج.م)</Label>
                <div className="relative">
                  <Input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="h-16 text-2xl font-black bg-[#252526] border-[#3e3e42] rounded-2xl pr-12 text-[#007acc] focus:ring-[#007acc]"
                    placeholder="0.00"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-lg font-bold text-gray-500">ج.م</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['50', '100', '200', '500'].map((val) => (
                    <Button
                      key={val}
                      variant="outline"
                      size="sm"
                      onClick={() => setAmount(val)}
                      className={`rounded-xl border-[#3e3e42] h-12 px-4 transition-all ${amount === val
                        ? 'bg-[#007acc] text-white border-[#007acc] shadow-lg shadow-[#007acc]/20 scale-105'
                        : 'bg-[#252526] text-gray-400 hover:border-[#007acc]/50'
                        } ${val === '100' && amount !== '100' ? 'border-dashed border-[#007acc]/50 ring-1 ring-[#007acc]/20' : ''}`}
                    >
                      {val === '100' && <Sparkles className="w-3 h-3 ml-1 text-yellow-400" />}
                      {val} ج.م
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-black text-gray-400">طريقة الدفع</Label>
                  <Badge variant="outline" className="text-[10px] border-[#007acc]/30 text-[#007acc] font-black">آمن 100%</Badge>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  <Card
                    onClick={() => setMethod('gateway')}
                    className={`p-4 cursor-pointer transition-all border-2 rounded-2xl flex items-center justify-between ${method === 'gateway' ? 'bg-[#007acc]/10 border-[#007acc]' : 'bg-[#252526] border-[#3e3e42] hover:border-[#3e3e42]/80'}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#007acc]/20 flex items-center justify-center">
                        <CreditCard className="w-5 h-5 text-[#007acc]" />
                      </div>
                      <div>
                        <p className="font-bold text-white">دفع إلكتروني</p>
                        <p className="text-xs text-gray-500">فيزا، فوري، ميزة</p>
                      </div>
                    </div>
                    {method === 'gateway' && <CheckCircle2 className="w-5 h-5 text-[#007acc]" />}
                  </Card>

                  <Card
                    onClick={() => setMethod('vodafone_cash')}
                    className={`p-4 cursor-pointer transition-all border-2 rounded-2xl flex items-center justify-between ${method === 'vodafone_cash' ? 'bg-[#007acc]/10 border-[#007acc]' : 'bg-[#252526] border-[#3e3e42] hover:border-[#3e3e42]/80'}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
                        <Smartphone className="w-5 h-5 text-red-500" />
                      </div>
                      <div>
                        <p className="font-bold text-white">فودافون كاش</p>
                        <p className="text-xs text-gray-500">تحويل يدوي وتأكيد الصورة</p>
                      </div>
                    </div>
                    {method === 'vodafone_cash' && <CheckCircle2 className="w-5 h-5 text-[#007acc]" />}
                  </Card>

                  <Card
                    onClick={() => setMethod('instapay')}
                    className={`p-4 cursor-pointer transition-all border-2 rounded-2xl flex items-center justify-between ${method === 'instapay' ? 'bg-[#007acc]/10 border-[#007acc]' : 'bg-[#252526] border-[#3e3e42] hover:border-[#3e3e42]/80'}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-blue-500" />
                      </div>
                      <div>
                        <p className="font-bold text-white">إنستا باي (Instapay)</p>
                        <p className="text-xs text-gray-500">تحويل مباشر وسريع</p>
                      </div>
                    </div>
                    {method === 'instapay' && <CheckCircle2 className="w-5 h-5 text-[#007acc]" />}
                  </Card>
                </div>
              </div>

              {method !== 'gateway' && (
                <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                  <div className="p-4 bg-[#007acc]/5 border border-[#007acc]/20 rounded-2xl">
                    <p className="text-sm text-gray-400 mb-2 font-bold">يرجى التحويل إلى الرقم التالي:</p>
                    <p className="text-2xl font-black text-[#007acc] text-center tracking-widest">01026601460</p>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-bold text-gray-400">رقم الحساب المرسل منه</Label>
                    <Input
                      placeholder="01XXXXXXXXX"
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                      className="bg-[#252526] border-[#3e3e42] rounded-xl"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-bold text-gray-400">صورة إيصال التحويل</Label>
                    <div className="border-2 border-dashed border-[#3e3e42] rounded-2xl p-6 text-center cursor-pointer hover:border-[#007acc]/50 transition-all group relative min-h-[120px] flex flex-col items-center justify-center">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setScreenshot(file);
                            setScreenshotUrl(URL.createObjectURL(file));
                          }
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer z-10"
                      />
                      {screenshotUrl ? (
                        <div className="relative aspect-video w-full rounded-xl overflow-hidden">
                          <img src={screenshotUrl} alt="Screenshot" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Upload className="w-8 h-8 text-white" />
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-2">
                          <Upload className="w-8 h-8 text-gray-500 group-hover:text-[#007acc] transition-colors" />
                          <p className="text-sm text-gray-500">اضغط لرفع الصورة أو اسحبها هنا</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 pt-4">
                <Button
                  onClick={handleRefill}
                  disabled={loading}
                  className="flex-1 h-14 bg-[#007acc] hover:bg-[#007acc]/90 text-white font-black rounded-2xl shadow-lg shadow-[#007acc]/20 transition-all active:scale-95"
                >
                  {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'شحن الآن'}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setShowHistory(true);
                    fetchHistory();
                  }}
                  className="h-14 w-14 rounded-2xl border border-[#3e3e42] bg-[#252526] text-gray-400"
                >
                  <History className="w-6 h-6" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-black text-lg">سجل المعاملات</h3>
                <Button variant="ghost" size="sm" onClick={() => setShowHistory(false)} className="text-[#007acc]">رجوع للشحن</Button>
              </div>
              {transactions.length === 0 ? (
                <div className="text-center py-10 text-gray-500">لا توجد معاملات سابقة</div>
              ) : (
                <div className="space-y-3">
                  {transactions.map((tx) => (
                    <div key={tx.id} className="p-4 bg-[#252526] rounded-2xl border border-[#3e3e42] flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tx.type === 'refill' ? 'bg-green-500/20 text-green-500' : 'bg-[#007acc]/20 text-[#007acc]'}`}>
                          {tx.type === 'refill' ? <TrendingUp className="w-5 h-5" /> : <CreditCard className="w-5 h-5" />}
                        </div>
                        <div>
                          <p className="font-bold text-sm text-white">{tx.type === 'refill' ? 'شحن رصيد' : 'دفع اشتراك'}</p>
                          <p className="text-[10px] text-gray-500">{new Date(tx.createdAt).toLocaleDateString('ar-EG')}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-black ${tx.type === 'refill' ? 'text-green-500' : 'text-red-400'}`}>
                          {tx.type === 'refill' ? '+' : '-'}{tx.amount} ج.م
                        </p>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${tx.status === 'approved' ? 'bg-green-500/20 text-green-500' :
                          tx.status === 'rejected' ? 'bg-red-500/20 text-red-500' :
                            'bg-orange-500/20 text-orange-500'
                          }`}>
                          {tx.status === 'approved' ? 'مقبول' : tx.status === 'rejected' ? 'مرفوض' : 'قيد الانتظار'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
