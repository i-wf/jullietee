"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    ShoppingBag, Package, Search,
    Filter, FileText, Download,
    ShoppingCart, Star, Clock,
    ChevronRight,
    Wallet,
    Loader2
} from 'lucide-react';
import { toast } from 'sonner';

interface MarketplaceItem {
    id: number;
    title: string;
    description: string;
    type: string;
    price: number;
    fileUrl: string;
    teacherId: number;
    createdAt: string;
}

export function StudentShop({ teacherId }: { teacherId?: number }) {
    const [items, setItems] = useState<MarketplaceItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [purchasing, setPurchasing] = useState<number | null>(null);

    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        try {
            const res = await fetch('/api/marketplace-items?isPublic=true');
            if (res.ok) {
                const data = await res.json();
                setItems(data);
            }
        } catch (error) {
            console.error('Fetch shop items error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePurchase = async (item: MarketplaceItem) => {
        setPurchasing(item.id);
        try {
            const res = await fetch('/api/marketplace-items/purchase', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ itemId: item.id }),
            });

            const data = await res.json();
            if (res.ok) {
                toast.success(`تم شراء ${item.title} بنجاح! يمكنك تحميله الآن.`);
                // Optional: Refresh balance or items
                window.location.reload(); // Simple way to refresh UI state
            } else {
                toast.error(data.error || 'فشل عملية الشراء');
            }
        } catch (error) {
            toast.error('حدث خطأ أثناء الشراء');
        } finally {
            setPurchasing(null);
        }
    };

    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array(6).fill(0).map((_, i) => (
                    <Card key={i} className="h-64 bg-[#252526] animate-pulse border-[#3e3e42] rounded-[2rem]" />
                ))}
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <Card className="p-12 text-center bg-[#252526] border-2 border-dashed border-[#3e3e42] rounded-[2rem]">
                <Package className="w-16 h-16 text-gray-700 mx-auto mb-4" />
                <h3 className="text-xl font-black text-white mb-2">المتجر فارغ حالياً</h3>
                <p className="text-gray-500 max-w-xs mx-auto">لم يتم إضافة كتب أو ملازم للبيع بعد</p>
            </Card>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-black text-white mb-2">متجر الملازم والكتب</h2>
                    <p className="text-gray-400 font-bold">احصل على أفضل المصادر التعليمية بضغطة واحدة</p>
                </div>
                <div className="flex items-center gap-3">
                    {/* Filter tags could go here */}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map((item) => (
                    <Card key={item.id} className="group relative overflow-hidden bg-[#252526] border-[#3e3e42] hover:border-[#007acc]/50 transition-all duration-300 rounded-[2rem] flex flex-col">
                        {/* Top Section / Image Placeholder */}
                        <div className="h-48 bg-gradient-to-br from-[#007acc]/20 to-purple-500/10 flex items-center justify-center relative overflow-hidden">
                            <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                            <FileText className="w-20 h-20 text-[#007acc] opacity-50 group-hover:scale-110 transition-transform duration-500" />
                            <div className="absolute top-4 right-4">
                                <div className="bg-[#1e1e1e]/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 flex items-center gap-2">
                                    <Wallet className="w-3.5 h-3.5 text-yellow-500" />
                                    <span className="text-sm font-black text-white">{item.price} ج.م</span>
                                </div>
                            </div>
                        </div>

                        {/* Content Section */}
                        <div className="p-6 flex-1 flex flex-col">
                            <div className="flex items-center gap-2 mb-3">
                                <span className="px-2 py-1 bg-[#007acc]/10 text-[#007acc] text-[10px] font-black rounded-lg uppercase tracking-wider">
                                    {item.type === 'book' ? 'كتاب' : 'مذكرة'}
                                </span>
                                <span className="w-1 h-1 rounded-full bg-gray-600" />
                                <span className="text-[10px] text-gray-500 font-bold">
                                    {new Date(item.createdAt).toLocaleDateString('ar-EG')}
                                </span>
                            </div>

                            <h3 className="text-xl font-black text-white mb-2 group-hover:text-[#007acc] transition-colors">
                                {item.title}
                            </h3>

                            <p className="text-gray-400 text-sm font-medium line-clamp-2 mb-6 flex-1">
                                {item.description || 'لا يوجد وصف متاح لهذا المنتج.'}
                            </p>

                            <div className="mt-auto">
                                <Button
                                    onClick={() => handlePurchase(item)}
                                    disabled={purchasing === item.id}
                                    className="w-full h-12 bg-[#007acc] hover:bg-[#007acc]/90 text-white font-black rounded-2xl shadow-lg shadow-[#007acc]/20 flex items-center justify-center gap-2 transition-all active:scale-95"
                                >
                                    {purchasing === item.id ? (
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <>
                                            <span>شراء الآن</span>
                                            <ShoppingCart className="w-4 h-4" />
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
}
