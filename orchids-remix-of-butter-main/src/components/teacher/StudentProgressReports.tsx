"use client";

import React, { useState, useEffect } from 'react';
import { ArrowLeft, FileText, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';

interface Props {
  teacherId: number;
  onBack: () => void;
}

interface Student {
  id: number;
  name: string;
  completionRate: number;
  avgScore: number;
  lastActive: string;
}

export function StudentProgressReports({ teacherId, onBack }: Props) {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudents();
  }, [teacherId]);

  const fetchStudents = async () => {
    try {
      const response = await fetch(`/api/student-progress?teacherId=${teacherId}`);
      if (response.ok) {
        const data = await response.json();
        setStudents(data);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateReport = (studentId: number) => {
    toast.success('سيتم إنشاء التقرير قريباً');
  };

  return (
    <div className="min-h-screen bg-[#1e1e1e] p-4 sm:p-6 text-[#cccccc]">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="icon" onClick={onBack} className="rounded-full text-white hover:bg-[#3e3e42]">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">تقارير تقدم الطلاب</h1>
        </div>

        <div className="space-y-4">
          {students.map((student) => (
            <Card key={student.id} className="p-6 bg-[#252526] border-[#3e3e42] hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-white text-lg">{student.name}</h3>
                  <p className="text-sm text-gray-400">نسبة الإنجاز: {student.completionRate}%</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">متوسط الدرجات: {student.avgScore}%</p>
                </div>
                <Button onClick={() => generateReport(student.id)} className="bg-[#007acc] hover:bg-[#007acc]/90 text-white">
                  <Download className="w-4 h-4 ml-2" />
                  تحميل التقرير
                </Button>
              </div>
            </Card>
          ))}

          {students.length === 0 && !loading && (
            <Card className="p-12 text-center bg-[#252526] border-[#3e3e42]">
              <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">لا توجد تقارير متاحة</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
