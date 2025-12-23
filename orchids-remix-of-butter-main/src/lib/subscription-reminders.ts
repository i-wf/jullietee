// Subscription Expiry Reminders System

export interface SubscriptionReminder {
  userId: number;
  userName: string;
  userPhone: string;
  subscriptionType: string;
  expiryDate: Date;
  daysRemaining: number;
}

export async function checkExpiringSubscriptions(): Promise<SubscriptionReminder[]> {
  const reminders: SubscriptionReminder[] = [];
  const now = new Date();
  
  // Check teacher subscriptions
  const teacherResponse = await fetch('/api/users?role=teacher');
  if (teacherResponse.ok) {
    const teachers = await teacherResponse.json();
    
    for (const teacher of teachers) {
      if (teacher.teacherSubscriptionExpiresAt) {
        const expiryDate = new Date(teacher.teacherSubscriptionExpiresAt);
        const daysRemaining = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        
        // Notify 7, 3, and 1 day before expiry
        if ([7, 3, 1].includes(daysRemaining) && daysRemaining > 0) {
          reminders.push({
            userId: teacher.id,
            userName: teacher.name,
            userPhone: teacher.phone,
            subscriptionType: teacher.teacherSubscriptionType,
            expiryDate,
            daysRemaining
          });
        }
      }
    }
  }
  
  // Check student subscriptions
  const subscriptionsResponse = await fetch('/api/subscriptions?active=true');
  if (subscriptionsResponse.ok) {
    const subscriptions = await subscriptionsJson();
    
    for (const subscription of subscriptions) {
      const expiryDate = new Date(subscription.endDate);
      const daysRemaining = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      // Notify 7, 3, and 1 day before expiry
      if ([7, 3, 1].includes(daysRemaining) && daysRemaining > 0) {
        reminders.push({
          userId: subscription.studentId,
          userName: subscription.studentName,
          userPhone: subscription.studentPhone,
          subscriptionType: subscription.subscriptionType,
          expiryDate,
          daysRemaining
        });
      }
    }
  }
  
  return reminders;
}

export async function sendExpiryReminders() {
  const reminders = await checkExpiringSubscriptions();
  
  for (const reminder of reminders) {
    // Send notification
    await fetch('/api/notifications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentId: reminder.userId,
        notificationType: 'subscription_expiring',
        message: `تنبيه: اشتراكك في ${reminder.subscriptionType} سينتهي خلال ${reminder.daysRemaining} ${reminder.daysRemaining === 1 ? 'يوم' : 'أيام'}. جدد اشتراكك الآن!`
      })
    });
    
    // Send push notification if supported
    await fetch('/api/push-notifications/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: reminder.userId,
        title: 'تذكير بانتهاء الاشتراك',
        body: `اشتراكك سينتهي خلال ${reminder.daysRemaining} ${reminder.daysRemaining === 1 ? 'يوم' : 'أيام'}`,
        icon: '/icon.png',
        badge: '/badge.png',
        url: '/dashboard'
      })
    });
  }
  
  return reminders.length;
}

// Run this daily via cron job or scheduled task
export function scheduleReminderChecks() {
  // Check every 24 hours at 9 AM
  const checkInterval = 24 * 60 * 60 * 1000;
  
  setInterval(async () => {
    const count = await sendExpiryReminders();
    console.log(`Sent ${count} subscription expiry reminders`);
  }, checkInterval);
  
  // Run immediately on startup
  sendExpiryReminders();
}
