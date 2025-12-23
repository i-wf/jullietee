"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Bell, X } from 'lucide-react';
import { subscribeToPushNotifications, checkNotificationSupport } from '@/lib/pushNotifications';
import { toast } from 'sonner';

interface PushNotificationPromptProps {
  userId: number;
}

export function PushNotificationPrompt({ userId }: PushNotificationPromptProps) {
  const [showPrompt, setShowPrompt] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    checkNotificationSupport().then(supported => {
      setIsSupported(supported);
      
      if (supported && Notification.permission === 'default') {
        const dismissed = localStorage.getItem('notification-prompt-dismissed');
        if (!dismissed) {
          setTimeout(() => setShowPrompt(true), 5000);
        }
      }
      
      if (Notification.permission === 'granted') {
        setIsSubscribed(true);
      }
    });
  }, []);

  const handleSubscribe = async () => {
    try {
      await subscribeToPushNotifications(userId);
      setIsSubscribed(true);
      setShowPrompt(false);
      toast.success('✅ تم تفعيل الإشعارات بنجاح!');
    } catch (error) {
      console.error('Failed to subscribe:', error);
      toast.error('فشل تفعيل الإشعارات');
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('notification-prompt-dismissed', 'true');
  };

  if (!isSupported || isSubscribed || !showPrompt) {
    return null;
  }

  return (
    <Card className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-96 p-4 shadow-2xl border-2 border-primary/50 z-50 animate-slide-up bg-gradient-to-br from-primary/10 to-primary/5">
      <Button
        variant="ghost"
        size="sm"
        onClick={handleDismiss}
        className="absolute top-2 left-2 h-6 w-6 p-0"
      >
        <X className="h-4 w-4" />
      </Button>
      
      <div className="flex gap-3 items-start">
        <div className="rounded-full bg-primary/20 p-3">
          <Bell className="w-6 h-6 text-primary animate-pulse" />
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-foreground mb-1">فعّل الإشعارات</h3>
          <p className="text-sm text-muted-foreground mb-3">
            احصل على إشعارات فورية عند إضافة دروس جديدة، واجبات، أو موعد الحصص المباشرة
          </p>
          <div className="flex gap-2">
            <Button onClick={handleSubscribe} size="sm" className="flex-1">
              تفعيل
            </Button>
            <Button onClick={handleDismiss} size="sm" variant="outline">
              لاحقاً
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
