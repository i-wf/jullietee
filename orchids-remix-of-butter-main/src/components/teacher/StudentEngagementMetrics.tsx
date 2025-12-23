"use client";

import React, { useState, useEffect } from 'react';
import { ArrowLeft, Users, Activity, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface Props {
  teacherId: number;
  onBack: () => void;
}

interface Student {
  id: number;
  name: string;
  lastActive: string;
  completionRate: number;
  avgScore: number;
  status: 'active' | 'inactive';
}

export function StudentEngagementMetrics({ teacherId, onBack }: Props) {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudentEngagement();
  }, [teacherId]);

  const fetchStudentEngagement = async () => {
    try {
      const response = await fetch(`/api/student-engagement?teacherId=${teacherId}`);
      if (response.ok) {
        const data = await response.json();
        setStudents(data);
      }
    } catch (error) {
      console.error('Error fetching engagement:', error);
    } finally {
      setLoading(false);
    }
  };

  const activeCount = students.filter(s => s.status === 'active').length;
  const inactiveCount = students.length - activeCount;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="icon" onClick={onBack} className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">مقاييس تفاعل الطلاب</h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <Card className="p-6 bg-green-50 dark:bg-green-500/10 border-2 border-green-200 dark:border-green-500/30">
            <div className="flex items-center gap-4">
              <CheckCircle className="w-12 h-12 text-green-500" />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">طلاب نشطون</p>
                <p className="text-3xl font-bold text-green-500">{activeCount}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-red-50 dark:bg-red-500/10 border-2 border-red-200 dark:border-red-500/30">
            <div className="flex items-center gap-4">
              <XCircle className="w-12 h-12 text-red-500" />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">طلاب غير نشطون</p>
                <p className="text-3xl font-bold text-red-500">{inactiveCount}</p>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          {students.map((student) => (
            <Card key={student.id} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    student.status === 'active' ? 'bg-green-100 dark:bg-green-500/20' : 'bg-red-100 dark:bg-red-500/20'
                  }`}>
                    <Users className={`w-6 h-6 ${student.status === 'active' ? 'text-green-500' : 'text-red-500'}`} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">{student.name}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">آخر نشاط: {new Date(student.lastActive).toLocaleDateString('ar-EG')}</p>
                  </div>
                </div>
                <div className="text-left">
                  <p className="text-sm text-gray-600 dark:text-gray-400">نسبة الإنجاز</p>
                  <p className="text-lg font-bold text-primary">{student.completionRate}%</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
