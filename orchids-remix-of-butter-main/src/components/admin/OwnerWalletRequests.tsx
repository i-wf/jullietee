"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, CheckCircle, XCircle, Eye, Clock, Wallet, Smartphone, TrendingUp } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

interface WalletTransaction {
  id: number;
  userId: number;
  amount: number;
  type: 'refill' | 'payment';
  status: 'pending' | 'approved' | 'rejected';
  paymentMethod: string;
  screenshotUrl: string | null;
  ownerNote: string | null;
  createdAt: string;
  updatedAt: string;
}

interface User {
  id: number;
  name: string;
  phone: string;
  walletBalance: number;
}

export function OwnerWalletRequests() {
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [users, setUsers] = useState<Record<number, User>>({});
  const [loading, setLoading] = useState(true);
  const [selectedTx, setSelectedTx] = useState<WalletTransaction | null>(null);
  const [ownerNote, setOwnerNote] = useState('');
  const [processing, setProcessing] = useState(false);
  const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected'>('pending');

  useEffect(() => {
    fetchTransactions();
  }, [filter]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/wallet/transactions?status=${filter}&type=refill&limit=100`);
      if (response.ok) {
        const data = await response.json();
        setTransactions(data);

        // Fetch user info for each transaction
        const userIds = [...new Set(data.map((tx: WalletTransaction) => tx.userId))];
        const usersData: Record<number, User> = { ...users };
        
        for (const userId of userIds) {
          if (!usersData[userId]) {
            const userRes = await fetch(`/api/users?id=${userId}`);
            if (userRes.ok) {
              usersData[userId] = await userRes.json();
            }
          }
        }
        setUsers(usersData);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
      toast.error('فشل في تحميل طلبات الشحن');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (tx: WalletTransaction, status: 'approved' | 'rejected') => {
    setProcessing(true);
    try {
      const response = await fetch(`/api/admin/wallet/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionId: tx.id,
          status,
          ownerNote: ownerNote || (status === 'approved' ? 'تم قبول الشحن' : 'تم رفض الشحن'),
        }),
      });

      if (response.ok) {
        toast.success(status === 'approved' ? 'تم قبول الشحن وإضافة الرصيد' : 'تم رفض الطلب');
        setSelectedTx(null);
        fetchTransactions();
      } else {
        const err = await response.json();
        throw new Error(err.error || 'Failed to update transaction');
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30',
      approved: 'bg-green-500/10 text-green-500 border-green-500/30',
      rejected: 'bg-red-500/10 text-red-500 border-red-500/30',
    };
    const labels = { pending: 'قيد الانتظار', approved: 'مقبول', rejected: 'مرفوض' };
    
    return (
      <span className={`px-2 py-1 rounded-full text-[10px] font-black border ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  const getMethodIcon = (method: string) => {
    if (method === 'vodafone_cash') return <Smartphone className="w-4 h-4 text-red-500" />;
    if (method === 'instapay') return <TrendingUp className="w-4 h-4 text-blue-500" />;
    return <Wallet className="w-4 h-4 text-[#007acc]" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2 bg-[#252526] p-1 rounded-xl border border-[#3e3e42] w-fit">
        {(['pending', 'approved', 'rejected'] as const).map((s) => (
          <Button
            key={s}
            variant={filter === s ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setFilter(s)}
            className={`rounded-lg font-black text-xs h-9 ${filter === s ? 'bg-[#007acc] text-white' : 'text-gray-400 hover:text-white'}`}
          >
            {s === 'pending' ? 'قيد المراجعة' : s === 'approved' ? 'مقبول' : 'مرفوض'}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#007acc]" />
        </div>
      ) : transactions.length === 0 ? (
        <Card className="p-12 text-center bg-[#252526] border-[#3e3e42] rounded-3xl">
          <Wallet className="w-16 h-16 text-gray-700 mx-auto mb-4" />
          <h3 className="text-lg font-black text-white">لا توجد طلبات شحن</h3>
          <p className="text-gray-500">كل الطلبات تم التعامل معها بنجاح</p>
        </Card>
      ) : (
        <div className="grid gap-4">
          {transactions.map((tx) => {
            const user = users[tx.userId];
            return (
              <Card key={tx.id} className="p-5 bg-[#252526] border-[#3e3e42] hover:border-[#007acc]/30 transition-all rounded-2xl">
                <div className="flex items-start justify-between">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#1e1e1e] border border-[#3e3e42] flex items-center justify-center">
                      {getMethodIcon(tx.paymentMethod)}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-white">{user?.name || 'جاري التحميل...'}</span>
                        {getStatusBadge(tx.status)}
                      </div>
                      <p className="text-xs text-gray-500 font-bold">المبلغ: <span className="text-[#007acc]">{tx.amount} ج.م</span></p>
                      <p className="text-[10px] text-gray-400">{new Date(tx.createdAt).toLocaleString('ar-EG')}</p>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setSelectedTx(tx)}
                    className="text-[#007acc] hover:bg-[#007acc]/10 rounded-xl"
                  >
                    <Eye className="w-4 h-4 ml-2" />
                    عرض التفاصيل
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {selectedTx && (
        <Dialog open={!!selectedTx} onOpenChange={() => setSelectedTx(null)}>
          <DialogContent className="bg-[#1e1e1e] border-[#3e3e42] text-white sm:max-w-lg rounded-[2rem]">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black text-white text-right">تفاصيل طلب الشحن</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-[#252526] rounded-2xl border border-[#3e3e42]">
                  <p className="text-[10px] text-gray-500 font-bold mb-1">المبلغ المطلوب</p>
                  <p className="text-xl font-black text-[#007acc]">{selectedTx.amount} ج.م</p>
                </div>
                <div className="p-3 bg-[#252526] rounded-2xl border border-[#3e3e42]">
                  <p className="text-[10px] text-gray-500 font-bold mb-1">طريقة الدفع</p>
                  <p className="text-sm font-black text-white">{selectedTx.paymentMethod}</p>
                </div>
              </div>

              {selectedTx.screenshotUrl && (
                <div className="space-y-2">
                  <p className="text-xs font-black text-gray-400">صورة إيصال التحويل:</p>
                  <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#3e3e42] bg-[#252526]">
                    <img 
                      src={selectedTx.screenshotUrl} 
                      alt="Payment Receipt" 
                      className="w-full h-full object-contain"
                    />
                    <a 
                      href={selectedTx.screenshotUrl} 
                      target="_blank" 
                      className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-md p-2 rounded-xl text-white hover:bg-black/80 transition-all"
                    >
                      <Eye className="w-5 h-5" />
                    </a>
                  </div>
                </div>
              )}

              {selectedTx.status === 'pending' && (
                <div className="space-y-2">
                  <p className="text-xs font-black text-gray-400">ملاحظة للطالب (اختياري):</p>
                  <Textarea 
                    value={ownerNote}
                    onChange={(e) => setOwnerNote(e.target.value)}
                    placeholder="مثلاً: تم الشحن بنجاح أو سبب الرفض..."
                    className="bg-[#252526] border-[#3e3e42] rounded-2xl resize-none h-24 text-right"
                  />
                </div>
              )}
            </div>

            {selectedTx.status === 'pending' && (
              <DialogFooter className="flex-row gap-3">
                <Button
                  onClick={() => handleAction(selectedTx, 'rejected')}
                  disabled={processing}
                  className="flex-1 bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20 rounded-2xl h-12 font-black"
                >
                  رفض الطلب
                </Button>
                <Button
                  onClick={() => handleAction(selectedTx, 'approved')}
                  disabled={processing}
                  className="flex-1 bg-[#007acc] text-white hover:bg-[#007acc]/90 rounded-2xl h-12 font-black shadow-lg shadow-[#007acc]/20"
                >
                  {processing ? <Loader2 className="w-5 h-5 animate-spin" /> : 'قبول وإضافة رصيد'}
                </Button>
              </DialogFooter>
            )}
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
