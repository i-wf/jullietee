"use client";

import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Loader2, Image as ImageIcon, Phone, Wallet, Calendar, DollarSign } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface EwalletPaymentRequest {
  id: number;
  teacherId: number;
  subscriptionType: string;
  duration: number;
  amount: number;
  ownerPhoneNumber: string;
  senderPhoneNumber: string;
  screenshotUrl: string;
  status: string;
  ownerNote: string | null;
  rejectionReason: string | null;
  approvedAt: string | null;
  approvedByOwnerId: number | null;
  createdAt: string;
  updatedAt: string;
}

interface Teacher {
  id: number;
  name: string;
  phone: string;
}

export function OwnerEwalletPayments() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<EwalletPaymentRequest[]>([]);
  const [teachers, setTeachers] = useState<Record<number, Teacher>>({});
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<EwalletPaymentRequest | null>(null);
  const [viewingImage, setViewingImage] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [ownerNote, setOwnerNote] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'rejected'>('pending');

  useEffect(() => {
    fetchPaymentRequests();
    fetchTeachers();
  }, []);

  const fetchPaymentRequests = async () => {
    try {
      const response = await fetch('/api/ewallet-payment-requests');
      if (response.ok) {
        const data = await response.json();
        setRequests(data);
      }
    } catch (error) {
      console.error('Error fetching payment requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    try {
      const response = await fetch('/api/users');
      if (response.ok) {
        const users = await response.json();
        const teacherMap: Record<number, Teacher> = {};
        users.filter((u: any) => u.role === 'teacher').forEach((t: any) => {
          teacherMap[t.id] = { id: t.id, name: t.name, phone: t.phone };
        });
        setTeachers(teacherMap);
      }
    } catch (error) {
      console.error('Error fetching teachers:', error);
    }
  };

  const handleApprove = async () => {
    if (!selectedRequest) return;

    const duration = selectedRequest.duration;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + duration * 30 * 24 * 60 * 60 * 1000);

    setProcessing(true);
    try {
      const response = await fetch('/api/ewallet-payment-requests', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentRequestId: selectedRequest.id,
          status: 'approved',
          ownerNote,
          ownerId: user?.id,
          subscriptionExpiresAt: expiresAt.toISOString(),
        }),
      });

      if (response.ok) {
        toast.success('تم الموافقة على الطلب بنجاح');
        setSelectedRequest(null);
        setOwnerNote('');
        fetchPaymentRequests();
      } else {
        const error = await response.json();
        toast.error(error.error || 'فشل الموافقة على الطلب');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء الموافقة على الطلب');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedRequest || !rejectionReason) {
      toast.error('يرجى إدخال سبب الرفض');
      return;
    }

    setProcessing(true);
    try {
      const response = await fetch('/api/ewallet-payment-requests', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentRequestId: selectedRequest.id,
          status: 'rejected',
          rejectionReason,
          ownerNote,
          ownerId: user?.id,
        }),
      });

      if (response.ok) {
        toast.success('تم رفض الطلب');
        setSelectedRequest(null);
        setOwnerNote('');
        setRejectionReason('');
        fetchPaymentRequests();
      } else {
        const error = await response.json();
        toast.error(error.error || 'فشل رفض الطلب');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء رفض الطلب');
    } finally {
      setProcessing(false);
    }
  };

  const getSubscriptionLabel = (type: string) => {
    return type === 'basic' ? 'أساسي' : 'مميز';
  };

  const filteredRequests = requests.filter(r => r.status === activeTab);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2 mb-4">
        <Button
          variant={activeTab === 'pending' ? 'default' : 'outline'}
          onClick={() => setActiveTab('pending')}
        >
          قيد الانتظار ({requests.filter(r => r.status === 'pending').length})
        </Button>
        <Button
          variant={activeTab === 'approved' ? 'default' : 'outline'}
          onClick={() => setActiveTab('approved')}
        >
          موافق عليها ({requests.filter(r => r.status === 'approved').length})
        </Button>
        <Button
          variant={activeTab === 'rejected' ? 'default' : 'outline'}
          onClick={() => setActiveTab('rejected')}
        >
          مرفوضة ({requests.filter(r => r.status === 'rejected').length})
        </Button>
      </div>

      {filteredRequests.length === 0 ? (
        <Card className="p-8 text-center">
          <Wallet className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-sm text-muted-foreground">لا توجد طلبات دفع</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredRequests.map((request) => (
            <Card key={request.id} className="p-4 transition-all hover:border-primary/50">
              <div className="flex flex-col gap-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Wallet className="w-4 h-4 text-primary" />
                      <h4 className="font-bold text-foreground">
                        {teachers[request.teacherId]?.name || 'معلم'}
                      </h4>
                      {request.status === 'pending' && (
                        <span className="px-2 py-1 text-xs font-semibold bg-yellow-100 text-yellow-800 rounded-full">
                          قيد الانتظار
                        </span>
                      )}
                      {request.status === 'approved' && (
                        <span className="px-2 py-1 text-xs font-semibold bg-green-100 text-green-800 rounded-full">
                          موافق
                        </span>
                      )}
                      {request.status === 'rejected' && (
                        <span className="px-2 py-1 text-xs font-semibold bg-red-100 text-red-800 rounded-full">
                          مرفوض
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">المبلغ:</span>
                        <span className="font-semibold">{request.amount} جنيه</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">المدة:</span>
                        <span className="font-semibold">{request.duration} شهر</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">المرسل:</span>
                        <span className="font-mono text-sm" dir="ltr">{request.senderPhoneNumber}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">المستلم:</span>
                        <span className="font-mono text-sm" dir="ltr">{request.ownerPhoneNumber}</span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(request.createdAt).toLocaleString('ar-EG')}
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setViewingImage(request.screenshotUrl)}
                  >
                    <ImageIcon className="w-4 h-4 ml-2" />
                    عرض الصورة
                  </Button>
                  
                  {request.status === 'pending' && (
                    <>
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => setSelectedRequest(request)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle2 className="w-4 h-4 ml-2" />
                        موافقة
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          setSelectedRequest(request);
                          setRejectionReason('');
                        }}
                      >
                        <XCircle className="w-4 h-4 ml-2" />
                        رفض
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {viewingImage && (
        <Dialog open={true} onOpenChange={() => setViewingImage(null)}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>صورة إثبات الدفع</DialogTitle>
            </DialogHeader>
            <img
              src={viewingImage}
              alt="Payment screenshot"
              className="w-full h-auto rounded-lg"
            />
          </DialogContent>
        </Dialog>
      )}

      {selectedRequest && (
        <Dialog open={true} onOpenChange={() => setSelectedRequest(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {rejectionReason === '' && !processing ? 'الموافقة على الطلب' : 'رفض الطلب'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="p-4 bg-secondary rounded-lg">
                <p className="text-sm"><span className="font-semibold">المعلم:</span> {teachers[selectedRequest.teacherId]?.name}</p>
                <p className="text-sm"><span className="font-semibold">المبلغ:</span> {selectedRequest.amount} جنيه</p>
                <p className="text-sm"><span className="font-semibold">المدة:</span> {selectedRequest.duration} شهر</p>
                <p className="text-sm"><span className="font-semibold">النوع:</span> {getSubscriptionLabel(selectedRequest.subscriptionType)}</p>
              </div>

              {rejectionReason !== '' || processing ? (
                <div className="space-y-2">
                  <Label>سبب الرفض</Label>
                  <Textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="اذكر سبب رفض الطلب..."
                    rows={3}
                  />
                </div>
              ) : null}

              <div className="space-y-2">
                <Label>ملاحظة (اختياري)</Label>
                <Textarea
                  value={ownerNote}
                  onChange={(e) => setOwnerNote(e.target.value)}
                  placeholder="أضف ملاحظة للمعلم..."
                  rows={3}
                />
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedRequest(null);
                    setOwnerNote('');
                    setRejectionReason('');
                  }}
                  disabled={processing}
                  className="flex-1"
                >
                  إلغاء
                </Button>
                {rejectionReason === '' && !processing ? (
                  <Button
                    onClick={handleApprove}
                    disabled={processing}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    {processing ? (
                      <>
                        <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                        جارٍ الموافقة...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 ml-2" />
                        موافقة
                      </>
                    )}
                  </Button>
                ) : (
                  <Button
                    onClick={handleReject}
                    disabled={processing}
                    variant="destructive"
                    className="flex-1"
                  >
                    {processing ? (
                      <>
                        <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                        جارٍ الرفض...
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 ml-2" />
                        رفض
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
