
"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, CheckCircle, XCircle, Eye, Clock, Wallet, Check } from 'lucide-react';
import { Label } from '@/components/ui/label';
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
  type: string;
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
      const response = await fetch(`/api/admin/wallet?status=${filter}&limit=100`);
      if (response.ok) {
        const data = await response.json();
        setTransactions(data);

        // Fetch related users
        const userIds = [...new Set(data.map((tx: WalletTransaction) => tx.userId))];
        await fetchUsers(userIds as number[]);
      }
    } catch (error) {
      console.error('Error fetching wallet transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async (ids: number[]) => {
    const usersData: Record<number, User> = {};
    await Promise.all(
      ids.map(async (id) => {
        const res = await fetch(`/api/users?id=${id}`);
        if (res.ok) {
          const data = await res.json();
          usersData[id] = data;
        }
      })
    );
    setUsers(prev => ({ ...prev, ...usersData }));
  };

    const handleApprove = async (tx: WalletTransaction) => {
      setProcessing(true);
      try {
        const approvalNote = ownerNote || `accept ${tx.amount}`;
        const response = await fetch('/api/admin/wallet/approve', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transactionId: tx.id,
            status: 'approved',
            ownerNote: approvalNote,
          }),
        });

      if (response.ok) {
        toast.success(`تم قبول العملية وإضافة ${tx.amount} ج.م للمحفظة`);
        setSelectedTx(null);
        fetchTransactions();
      } else {
        throw new Error('Failed to approve');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء معالجة الطلب');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (tx: WalletTransaction) => {
    setProcessing(true);
    try {
      const response = await fetch('/api/admin/wallet/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionId: tx.id,
          status: 'rejected',
          ownerNote: ownerNote || 'تم رفض الطلب',
        }),
      });

      if (response.ok) {
        toast.success('تم رفض طلب الشحن');
        setSelectedTx(null);
        fetchTransactions();
      } else {
        throw new Error('Failed to reject');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء رفض الطلب');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {(['pending', 'approved', 'rejected'] as const).map((status) => (
          <Button
            key={status}
            variant={filter === status ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter(status)}
            className={filter === status ? 'bg-[#007acc]' : ''}
          >
            {status === 'pending' && 'قيد الانتظار'}
            {status === 'approved' && 'مقبول'}
            {status === 'rejected' && 'مرفوض'}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#007acc]" />
        </div>
      ) : transactions.length === 0 ? (
        <Card className="p-12 text-center bg-[#252526] border-[#3e3e42]">
          <Wallet className="w-16 h-16 text-gray-700 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-white mb-2">لا توجد طلبات شحن</h3>
        </Card>
      ) : (
        <div className="grid gap-4">
          {transactions.map((tx) => {
            const user = users[tx.userId];
            return (
              <Card key={tx.id} className="p-4 bg-[#252526] border-[#3e3e42] hover:border-[#007acc]/30 transition-all">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#007acc]/10 flex items-center justify-center">
                      <Wallet className="w-6 h-6 text-[#007acc]" />
                    </div>
                    <div>
                      <p className="font-bold text-white">{user?.name || 'جاري التحميل...'}</p>
                      <p className="text-xs text-gray-500">{user?.phone} | ID: {tx.userId}</p>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-black text-[#007acc]">{tx.amount} <span className="text-xs">ج.م</span></p>
                    <p className="text-[10px] text-gray-500">{new Date(tx.createdAt).toLocaleString('ar-EG')}</p>
                  </div>
                    <div className="flex items-center gap-2">
                      {tx.screenshotUrl && (
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => setSelectedTx(tx)} 
                          className="border-[#007acc] text-[#007acc] hover:bg-[#007acc] hover:text-white font-bold rounded-xl"
                        >
                          <Eye className="w-4 h-4 ml-2" />
                          فحص الإيصال
                        </Button>
                      )}
                      {tx.status === 'pending' && (
                        <div className="flex gap-1">
                          <Button 
                            size="sm" 
                            onClick={() => handleApprove(tx)} 
                            className="bg-green-600 hover:bg-green-700 text-white font-black rounded-xl px-4"
                            title={`Accept ${tx.amount}`}
                          >
                            <Check className="w-4 h-4 ml-1" />
                            قبول
                          </Button>
                          <Button 
                            size="sm" 
                            onClick={() => handleReject(tx)} 
                            variant="destructive"
                            className="rounded-xl"
                          >
                            <XCircle className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {selectedTx && (
        <Dialog open={!!selectedTx} onOpenChange={() => setSelectedTx(null)}>
          <DialogContent className="bg-[#1e1e1e] border-[#3e3e42] text-white" dir="rtl">
            <DialogHeader>
              <DialogTitle>تفاصيل طلب الشحن</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="flex justify-between items-center p-3 bg-[#252526] rounded-xl border border-[#3e3e42]">
                <div>
                  <p className="text-xs text-gray-500">اسم الطالب</p>
                  <p className="font-bold">{users[selectedTx.userId]?.name}</p>
                </div>
                <div className="text-left">
                  <p className="text-xs text-gray-500">المبلغ المطلوب</p>
                  <p className="text-xl font-black text-[#007acc]">{selectedTx.amount} ج.م</p>
                </div>
              </div>
              
              {selectedTx.screenshotUrl && (
                <div>
                  <p className="text-sm font-bold mb-2">إيصال الدفع:</p>
                  <img src={selectedTx.screenshotUrl} alt="Receipt" className="w-full rounded-xl border border-[#3e3e42] shadow-2xl" />
                </div>
              )}

              <div className="space-y-2">
                <Label>ملاحظة للمستخدم</Label>
                <Textarea 
                  value={ownerNote} 
                  onChange={(e) => setOwnerNote(e.target.value)}
                  placeholder={`اكتب ملاحظة (مثال: Accept ${selectedTx.amount})`}
                  className="bg-[#252526] border-[#3e3e42]"
                />
              </div>
            </div>
            <DialogFooter className="gap-2">
              <Button onClick={() => handleReject(selectedTx)} disabled={processing} variant="destructive" className="flex-1">
                {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'رفض'}
              </Button>
              <Button onClick={() => handleApprove(selectedTx)} disabled={processing} className="flex-1 bg-green-600 hover:bg-green-700">
                {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : `Accept ${selectedTx.amount}`}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
