"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Store, DollarSign, Eye, EyeOff, TrendingUp, Package } from 'lucide-react';
import { toast } from 'sonner';

interface Props {
  teacherId: number;
  folders: any[];
}

export function MarketplaceSettings({ teacherId, folders }: Props) {
  const [marketplaceCourses, setMarketplaceCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMarketplaceCourses();
  }, [teacherId]);

  const fetchMarketplaceCourses = async () => {
    try {
      const response = await fetch(`/api/marketplace-courses?teacherId=${teacherId}`);
      if (response.ok) {
        const data = await response.json();
        setMarketplaceCourses(data);
      }
    } catch (error) {
      console.error('Error fetching marketplace courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePublic = async (folderId: number, isPublic: boolean) => {
    try {
      const response = await fetch('/api/marketplace-courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teacherId,
          folderId,
          isPublic: !isPublic
        })
      });

      if (response.ok) {
        toast.success(isPublic ? 'تم إخفاء الكورس من السوق' : 'تم نشر الكورس في السوق');
        fetchMarketplaceCourses();
      }
    } catch (error) {
      toast.error('حدث خطأ');
    }
  };

  const handleUpdatePrice = async (folderId: number, price: number) => {
    try {
      const response = await fetch('/api/marketplace-courses', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teacherId,
          folderId,
          price
        })
      });

      if (response.ok) {
        toast.success('تم تحديث السعر');
        fetchMarketplaceCourses();
      }
    } catch (error) {
      toast.error('حدث خطأ');
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-6 bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">سوق الكورسات</h2>
            <p className="text-white/90">قم ببيع كورساتك للطلاب في جميع أنحاء المنصة</p>
          </div>
        </div>
      </Card>

      <div className="grid gap-4">
        {folders.map((folder) => {
          const marketplaceCourse = marketplaceCourses.find(mc => mc.folderId === folder.id);
          const isPublic = marketplaceCourse?.isPublic || false;
          const price = marketplaceCourse?.price || folder.subscriptionPrice || 150;

          return (
            <Card key={folder.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{folder.name}</h3>
                  <p className="text-sm text-muted-foreground">{folder.grade}</p>
                </div>
                <Switch
                  checked={isPublic}
                  onCheckedChange={() => handleTogglePublic(folder.id, isPublic)}
                />
              </div>

              {isPublic && (
                <div className="space-y-4 mt-4 pt-4 border-t">
                  <div>
                    <Label>السعر الشهري (ج.م)</Label>
                    <div className="flex gap-2 mt-2">
                      <Input
                        type="number"
                        defaultValue={price}
                        id={`price-${folder.id}`}
                        className="flex-1"
                      />
                      <Button
                        onClick={() => {
                          const input = document.getElementById(`price-${folder.id}`) as HTMLInputElement;
                          handleUpdatePrice(folder.id, parseInt(input.value));
                        }}
                      >
                        حفظ
                      </Button>
                    </div>
                  </div>

                  {marketplaceCourse && (
                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <div className="text-center p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                        <Package className="w-6 h-6 mx-auto mb-1 text-green-600" />
                        <p className="text-2xl font-bold text-green-600">{marketplaceCourse.totalSales}</p>
                        <p className="text-xs text-muted-foreground">مبيعات</p>
                      </div>
                      <div className="text-center p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                        <DollarSign className="w-6 h-6 mx-auto mb-1 text-blue-600" />
                        <p className="text-2xl font-bold text-blue-600">{marketplaceCourse.revenue}</p>
                        <p className="text-xs text-muted-foreground">إيرادات (ج.م)</p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
