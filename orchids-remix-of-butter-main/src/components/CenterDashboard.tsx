// Center Dashboard Component - Center-specific teacher management
"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Users, Building2, Plus, X, Check, Search, Settings } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface Teacher {
    id: number;
    name: string;
    phone: string;
    subjects: string | null;
}

interface CenterTeacher {
    id: number;
    teacherId: number;
    status: string;
    joinedAt: string;
    teacher: Teacher;
}

export function CenterDashboard() {
    const { user, logout } = useAuth();
    const [centerTeachers, setCenterTeachers] = useState<CenterTeacher[]>([]);
    const [allTeachers, setAllTeachers] = useState<Teacher[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddDialog, setShowAddDialog] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [addingTeacher, setAddingTeacher] = useState(false);

    useEffect(() => {
        loadCenterTeachers();
        loadAvailableTeachers();
    }, []);

    const loadCenterTeachers = async () => {
        try {
            const response = await fetch('/api/center/teachers');
            if (response.ok) {
                const data = await response.json();
                setCenterTeachers(data.teachers || []);
            }
        } catch (error) {
            console.error('Error loading center teachers:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadAvailableTeachers = async () => {
        try {
            const response = await fetch('/api/teachers');
            if (response.ok) {
                const data = await response.json();
                setAllTeachers(data.teachers || []);
            }
        } catch (error) {
            console.error('Error loading teachers:', error);
        }
    };

    const addTeacherToCenter = async (teacherId: number) => {
        setAddingTeacher(true);
        try {
            const response = await fetch('/api/center/teachers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ teacherId })
            });

            if (response.ok) {
                await loadCenterTeachers();
                setShowAddDialog(false);
                setSearchQuery('');
                toast.success('تم إضافة المعلم بنجاح');
            } else {
                const error = await response.json();
                toast.error(error.error || 'حدث خطأ');
            }
        } catch (error) {
            toast.error('حدث خطأ في الاتصال');
        } finally {
            setAddingTeacher(false);
        }
    };

    const removeTeacherFromCenter = async (relationshipId: number) => {
        if (!confirm('هل أنت متأكد من إزالة هذا المعلم من السنتر؟')) return;

        try {
            const response = await fetch(`/api/center/teachers/${relationshipId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                await loadCenterTeachers();
                toast.success('تم إزالة المعلم بنجاح');
            }
        } catch (error) {
            toast.error('حدث خطأ');
        }
    };

    const filteredTeachers = allTeachers.filter(t =>
        !centerTeachers.find(ct => ct.teacherId === t.id) &&
        (t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            t.phone.includes(searchQuery))
    );

    const activeTeachers = centerTeachers.filter(ct => ct.status === 'active');

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#1e1e1e]">
                <Loader2 className="w-10 h-10 animate-spin text-[#007acc]" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#1e1e1e] text-white">
            {/* Header */}
            <header className="bg-[#252526] border-b border-[#3e3e42] px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-black text-white">لوحة تحكم السنتر</h1>
                        <p className="text-sm text-gray-400 mt-1">{user?.centerName || 'مركز تعليمي'}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" className="text-gray-400 hover:text-white" onClick={() => window.location.href = `/profile/${user?.id}`}>
                            <Settings className="w-5 h-5 ml-2" />
                            الإعدادات
                        </Button>
                        <Button onClick={logout} variant="ghost" className="text-gray-400 hover:text-red-400">
                            تسجيل الخروج
                        </Button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto p-6">
                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <Card className="bg-[#252526] border-[#3e3e42] p-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-[#007acc]/10 flex items-center justify-center">
                                <Users className="w-6 h-6 text-[#007acc]" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-400">المعلمين المنضمين</p>
                                <p className="text-2xl font-black text-white">{activeTeachers.length}</p>
                            </div>
                        </div>
                    </Card>

                    <Card className="bg-[#252526] border-[#3e3e42] p-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center">
                                <Building2 className="w-6 h-6 text-green-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-400">اسم السنتر</p>
                                <p className="text-lg font-black text-white">{user?.centerName || '---'}</p>
                            </div>
                        </div>
                    </Card>

                    <Card className="bg-[#252526] border-[#3e3e42] p-6">
                        <Button
                            onClick={() => setShowAddDialog(true)}
                            className="w-full bg-[#007acc] hover:bg-[#007acc]/90 h-full"
                        >
                            <Plus className="w-5 h-5 ml-2" />
                            إضافة معلم جديد
                        </Button>
                    </Card>
                </div>

                {/* Teachers List */}
                <Card className="bg-[#252526] border-[#3e3e42] p-6">
                    <h2 className="text-xl font-black text-white mb-6">المعلمين التابعين للسنتر</h2>

                    {activeTeachers.length === 0 ? (
                        <div className="text-center py-12">
                            <Building2 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                            <p className="text-gray-400">لا يوجد معلمين منضمين بعد</p>
                            <Button
                                onClick={() => setShowAddDialog(true)}
                                className="mt-4 bg-[#007acc] hover:bg-[#007acc]/90"
                            >
                                <Plus className="w-4 h-4 ml-2" />
                                إضافة معلم
                            </Button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {activeTeachers.map((ct) => (
                                <div
                                    key={ct.id}
                                    className="bg-[#1e1e1e] border border-[#3e3e42] rounded-xl p-4 flex items-center justify-between hover:border-[#007acc]/50 transition-colors"
                                >
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-bold text-white">{ct.teacher.name}</h3>
                                            <span className="px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 text-[10px] font-bold">
                                                نشط
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-400 mt-1">{ct.teacher.phone}</p>
                                        {ct.teacher.subjects && (
                                            <p className="text-xs text-gray-500 mt-1">
                                                {ct.teacher.subjects}
                                            </p>
                                        )}
                                        <p className="text-xs text-gray-600 mt-2">
                                            انضم: {new Date(ct.joinedAt).toLocaleDateString('ar-EG')}
                                        </p>
                                    </div>

                                    <Button
                                        onClick={() => removeTeacherFromCenter(ct.id)}
                                        variant="ghost"
                                        size="sm"
                                        className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                                    >
                                        <X className="w-4 h-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>
            </main>

            {/* Add Teacher Dialog */}
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                <DialogContent className="bg-[#252526] border-[#3e3e42] text-white max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>إضافة معلم للسنتر</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="relative">
                            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <Input
                                placeholder="ابحث بالاسم أو رقم الهاتف..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="bg-[#1e1e1e] border-[#3e3e42] text-white pr-10"
                            />
                        </div>

                        <div className="max-h-[400px] overflow-y-auto space-y-2">
                            {filteredTeachers.length === 0 ? (
                                <p className="text-center text-gray-400 py-8">لا توجد نتائج</p>
                            ) : (
                                filteredTeachers.map((teacher) => (
                                    <div
                                        key={teacher.id}
                                        className="bg-[#1e1e1e] border border-[#3e3e42] rounded-xl p-4 flex items-center justify-between hover:border-[#007acc]/50 transition-colors"
                                    >
                                        <div>
                                            <h4 className="font-bold text-white">{teacher.name}</h4>
                                            <p className="text-sm text-gray-400">{teacher.phone}</p>
                                            {teacher.subjects && (
                                                <p className="text-xs text-gray-500 mt-1">{teacher.subjects}</p>
                                            )}
                                        </div>

                                        <Button
                                            onClick={() => addTeacherToCenter(teacher.id)}
                                            disabled={addingTeacher}
                                            className="bg-[#007acc] hover:bg-[#007acc]/90"
                                            size="sm"
                                        >
                                            {addingTeacher ? (
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : (
                                                <>
                                                    <Check className="w-4 h-4 ml-1" />
                                                    إضافة
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
