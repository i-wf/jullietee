"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { CalendarDays, Clock, Bell, Calendar as CalendarIcon, Loader2 } from 'lucide-react';

interface Schedule {
    id: number;
    title: string;
    description: string | null;
    scheduledAt: string;
    type: 'announcement' | 'live' | 'lesson';
    teacherId: number;
    createdAt: string;
}

export function StudentScheduleView({ userId }: { userId: number }) {
    const [schedules, setSchedules] = useState<Schedule[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSchedules();
    }, [userId]);

    const fetchSchedules = async () => {
        try {
            const res = await fetch('/api/schedules');
            if (res.ok) {
                const data = await res.json();
                setSchedules(data);
            }
        } catch (error) {
            console.error('Fetch schedules error:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-20">
                <Loader2 className="w-8 h-8 animate-spin text-[#007acc]" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#007acc]/10 flex items-center justify-center">
                    <CalendarDays className="w-6 h-6 text-[#007acc]" />
                </div>
                <div>
                    <h2 className="text-2xl font-black text-white">جدول المواعيد</h2>
                    <p className="text-gray-400 font-bold">مواعيد المعلمين المشترك معهم</p>
                </div>
            </div>

            {schedules.length === 0 ? (
                <Card className="p-20 text-center bg-[#252526] border-2 border-dashed border-[#3e3e42]">
                    <CalendarIcon className="w-16 h-16 text-gray-700 mx-auto mb-4" />
                    <p className="text-gray-500 font-bold text-lg">لا توجد مواعيد مجدولة حالياً</p>
                    <p className="text-gray-600">اشترك مع معلمين لتصلك مواعيدهم هنا</p>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {schedules.map(schedule => (
                        <Card key={schedule.id} className="p-6 bg-[#252526] border-[#3e3e42] hover:border-[#007acc]/30 transition-all group">
                            <div className="flex flex-col h-full">
                                <div className="flex items-center justify-between mb-4">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${schedule.type === 'live' ? 'bg-red-500/10 text-red-500' :
                                            schedule.type === 'lesson' ? 'bg-green-500/10 text-green-500' :
                                                'bg-[#007acc]/10 text-[#007acc]'
                                        }`}>
                                        {schedule.type === 'live' ? <Clock className="w-5 h-5" /> :
                                            schedule.type === 'lesson' ? <Bell className="w-5 h-5" /> :
                                                <CalendarIcon className="w-5 h-5" />}
                                    </div>
                                    <span className="text-[10px] font-black uppercase text-gray-500 px-2 py-1 bg-[#252526] border border-[#3e3e42] rounded-lg">
                                        {schedule.type === 'live' ? 'بث مباشر' :
                                            schedule.type === 'lesson' ? 'درس جديد' : 'إعلان'}
                                    </span>
                                </div>

                                <h3 className="text-lg font-black text-white mb-2 group-hover:text-[#007acc] transition-colors">
                                    {schedule.title}
                                </h3>

                                <div className="space-y-2 mb-4">
                                    <div className="flex items-center gap-2 text-sm text-gray-400">
                                        <CalendarIcon className="w-4 h-4 text-[#007acc]" />
                                        {new Date(schedule.scheduledAt).toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' })}
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-400">
                                        <Clock className="w-4 h-4 text-[#007acc]" />
                                        {new Date(schedule.scheduledAt).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                </div>

                                {schedule.description && (
                                    <p className="text-gray-500 text-sm line-clamp-2 mt-auto">
                                        {schedule.description}
                                    </p>
                                )}
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
