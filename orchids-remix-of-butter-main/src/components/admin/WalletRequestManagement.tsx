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

interface WalletRequest {
  id: number;
  userId: number;
  amount: number;
  method: string;
  screenshotUrl: string | null;
  senderPhone: string | null;
  status: 'pending' | 'approved' | 'rejected';
  ownerNote: string | null;
  createdAt: string;
}

interface User {
  id: number;
  name: string;
  phone: string;
  grade: string;
}

export function WalletRequestManagement() {
  const [requests, setRequests] = useState<WalletRequest[]>([]);
  const [users, setUsers] = useState<Record<number, User>>({});
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<WalletRequest | null>(null);
  const [ownerNote, setOwnerNote] = useState('');
  const [processing, setProcessing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');

  useEffect(() => {
    fetchRequests();
  }, [filter]);

  const fetchRequests = async () => {
    try {
      const res = await fetch(`/api/wallet/transactions?status=${filter === 'all' ? '' : filter}&limit=100`);
      if (res.ok) {
        const data = await res.json();
        const refillRequests = data.filter((r: any) => r.type === 'refill' && (r.method === 'vodafone_cash' || r.method === 'instapay'));
        setRequests(refillRequests);

        const userIds = [...new Set(refillRequests.map((r: WalletRequest) => r.userId))];
        await fetchUsers(userIds as number[]);
      }
    } catch (error) {
      console.error('Error fetching wallet requests:', error);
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
    setUsers(usersData);
  };

  const handleAction = async (request: WalletRequest, status: 'approved' | 'rejected') => {
    setProcessing(true);
    try {
      const response = await fetch('/api/admin/wallet/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionId: request.id,
          status,
          note: ownerNote,
        }),
      });

      if (response.ok) {
        toast.success(status === 'approved' ? 'تم قبول الشحن بنجاح' : 'تم رفض الشحن');
        setSelectedRequest(null);
        fetchRequests();
      } else {
        const data = await response.json();
        toast.error(data.error || 'فشل معالجة الطلب');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء معالجة الطلب');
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
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${styles[status as keyof typeof styles]}`}>
        {status === 'pending' ? 'قيد المراجعة' : status === 'approved' ? 'مقبول' : 'مرفوض'}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2 flex-wrap">
        {(['all', 'pending', 'approved', 'rejected'] as const).map((s) => (
          <Button
            key={s}
            variant={filter === s ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter(s)}
          >
            {s === 'all' ? 'الكل' : s === 'pending' ? 'قيد الانتظار' : s === 'approved' ? 'مقبول' : 'مرفوض'}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin" /></div>
      ) : requests.length === 0 ? (
        <Card className="p-12 text-center text-muted-foreground">لا توجد طلبات شحن حالياً</Card>
      ) : (
        <div className="grid gap-4">
          {requests.map((req) => (
            <Card key={req.id} className="p-4 bg-[#252526] border-[#3e3e42]">
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    {getStatusBadge(req.status)}
                    <span className="text-xs text-gray-500">{new Date(req.createdAt).toLocaleString('ar-EG')}</span>
                  </div>
                  <p className="font-bold text-white">{users[req.userId]?.name || 'جاري التحميل...'} (ID: {req.userId})</p>
                  <div className="flex items-center gap-4 text-sm text-gray-400">
                    <div className="flex items-center gap-1"><Wallet className="w-4 h-4" /> {req.amount} ج.م</div>
                    <div className="flex items-center gap-1">
                      {req.method === 'vodafone_cash' ? <Smartphone className="w-4 h-4 text-red-500" /> : <TrendingUp className="w-4 h-4 text-blue-500" />}
                      {req.method === 'vodafone_cash' ? 'فودافون كاش' : 'انستا باي'}
                    </div>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => setSelectedRequest(req)}>عرض التفاصيل</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {selectedRequest && (
        <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
          <DialogContent className="bg-[#1e1e1e] border-[#3e3e42] text-white" dir="rtl">
            <DialogHeader><DialogTitle>تفاصيل طلب الشحن</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              {selectedRequest.screenshotUrl && (
                <div>
                  <p className="text-sm font-bold mb-2">إيصال التحويل:</p>
                  <img src={selectedRequest.screenshotUrl} className="w-full rounded-lg border border-[#3e3e42]" />
                </div>
              )}
              {selectedRequest.senderPhone && <p className="text-sm">رقم المحول: <span className="font-bold text-[#007acc]">{selectedRequest.senderPhone}</span></p>}
              <div className="space-y-2">
                <label className="text-sm font-bold">ملاحظة (اختياري):</label>
                <Textarea value={ownerNote} onChange={(e) => setOwnerNote(e.target.value)} className="bg-[#252526] border-[#3e3e42]" />
              </div>
            </div>
            <DialogFooter className="gap-2">
              {selectedRequest.status === 'pending' ? (
                <>
                  <Button variant="outline" className="border-red-500/30 text-red-500" onClick={() => handleAction(selectedRequest, 'rejected')} disabled={processing}>رفض</Button>
                  <Button className="bg-green-500 hover:bg-green-600 text-white" onClick={() => handleAction(selectedRequest, 'approved')} disabled={processing}>قبول الشحن</Button>
                </>
              ) : <Button variant="outline" onClick={() => setSelectedRequest(null)}>إغلاق</Button>}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
