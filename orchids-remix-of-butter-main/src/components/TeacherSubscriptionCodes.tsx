"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { InvitationCodeGenerator } from './InvitationCodeGenerator';

interface TeacherSubscriptionCodesProps {
  onBack: () => void;
  teacherId: number;
}

export function TeacherSubscriptionCodes({ onBack, teacherId }: TeacherSubscriptionCodesProps) {
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0 page-transition">
      <header className="bg-card border-b border-border px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={onBack} className="btn-animate">
            <ArrowRight className="w-4 h-4" />
          </Button>
          <h1 className="text-lg sm:text-xl font-bold text-foreground">إضافة طلاب</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 sm:p-6">
        <InvitationCodeGenerator creatorId={teacherId} creatorType="teacher" />
      </main>
    </div>
  );
}