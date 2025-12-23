"use client";

import { useAuth } from "@/contexts/AuthContext";
import { BulkCodeGenerator } from "@/components/BulkCodeGenerator";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function BulkCodesPage() {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && (!user || user.role !== 'teacher')) {
            router.push('/dashboard');
        }
    }, [user, loading, router]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-[#1e1e1e]">
                <Loader2 className="w-8 h-8 animate-spin text-[#007acc]" />
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="min-h-screen bg-[#1e1e1e] p-6 lg:p-8 pt-24">
            <div className="max-w-6xl mx-auto space-y-8">
                <div>
                    <h1 className="text-3xl font-black text-white mb-2">إدارة الأكواد</h1>
                    <p className="text-gray-400">توليد وإدارة أكواد الدعوة للطلاب</p>
                </div>

                <BulkCodeGenerator teacherId={user.id} />
            </div>
        </div>
    );
}
