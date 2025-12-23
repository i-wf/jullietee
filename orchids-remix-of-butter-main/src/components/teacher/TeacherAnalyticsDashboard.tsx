"use client";

import React, { useState, useEffect } from 'react';
import { ArrowLeft, TrendingUp, Users, DollarSign, Eye, Clock, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface Props {
  teacherId: number;
  onBack: () => void;
}

interface Analytics {
  totalStudents: number;
  activeStudents: number;
  totalRevenue: number;
  totalViews: number;
  avgWatchTime: number;
  avgQuizScore: number;
  growthRate: number;
}

export function TeacherAnalyticsDashboard({ teacherId, onBack }: Props) {
  const [analytics, setAnalytics] = useState<Analytics>({
    totalStudents: 0,
    activeStudents: 0,
    totalRevenue: 0,
    totalViews: 0,
    avgWatchTime: 0,
    avgQuizScore: 0,
    growthRate: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [teacherId]);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch(`/api/teacher-analytics?teacherId=${teacherId}`);
      if (response.ok) {
        const data = await response.json();
        setAnalytics(data);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    { icon: Users, label: 'إجمالي الطلاب', value: analytics.totalStudents, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10' },
    { icon: TrendingUp, label: 'الطلاب النشطون', value: analytics.activeStudents, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-500/10' },
    { icon: DollarSign, label: 'الإيرادات (جنيه)', value: analytics.totalRevenue, color: 'text-yellow-500', bg: 'bg-yellow-50 dark:bg-yellow-500/10' },
    { icon: Eye, label: 'المشاهدات', value: analytics.totalViews, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-500/10' },
    { icon: Clock, label: 'متوسط وقت المشاهدة (دقيقة)', value: Math.round(analytics.avgWatchTime / 60), color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-500/10' },
    { icon: Award, label: 'متوسط درجة الاختبارات', value: `${analytics.avgQuizScore}%`, color: 'text-pink-500', bg: 'bg-pink-50 dark:bg-pink-500/10' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="icon" onClick={onBack} className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">لوحة التحليلات</h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {stats.map((stat, index) => (
            <Card key={index} className={`p-6 ${stat.bg} border-2 hover:scale-105 transition-transform`}>
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl ${stat.bg} flex items-center justify-center`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</p>
                  <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <Card className="p-6 bg-gradient-to-br from-primary/5 to-primary/10 border-2 border-primary/20">
          <div className="flex items-center gap-3 mb-4">
            <TrendingUp className="w-6 h-6 text-primary" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">معدل النمو</h2>
          </div>
          <p className="text-3xl font-bold text-primary">{analytics.growthRate > 0 ? '+' : ''}{analytics.growthRate}%</p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">مقارنة بالشهر الماضي</p>
        </Card>
      </div>
    </div>
  );
}
