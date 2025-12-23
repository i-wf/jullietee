"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Plus, FileText, Download, Trash2,
    BookOpen, Package, Loader2, Sparkles,
    Upload, Edit
} from 'lucide-react';
import { toast } from 'sonner';

interface Item {
    id: number;
    title: string;
    description: string;
    type: string;
    fileUrl: string;
    coverImage?: string;
    price: number;
    createdAt: string;
}

export function MarketplaceItemsManager({ teacherId }: { teacherId: number }) {
    const [items, setItems] = useState<Item[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [showAdd, setShowAdd] = useState(false);

    // Form state
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [type, setType] = useState('book');
    const [price, setPrice] = useState('50');
    const [file, setFile] = useState<File | null>(null);
    const [coverFile, setCoverFile] = useState<File | null>(null);
    const [coverPreview, setCoverPreview] = useState<string>('');

    const [editingItem, setEditingItem] = useState<Item | null>(null);

    useEffect(() => {
        fetchItems();
    }, [teacherId]);

    const fetchItems = async () => {
        try {
            const res = await fetch(`/api/marketplace-items?teacherId=${teacherId}`);
            if (res.ok) {
                const data = await res.json();
                setItems(data);
            }
        } catch (error) {
            console.error('Fetch items error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (item: Item) => {
        setEditingItem(item);
        setTitle(item.title);
        setDescription(item.description);
        setPrice(item.price.toString());
        setCoverPreview(item.coverImage || '');
        setShowAdd(true);
    };

    const handleDelete = async (id: number) => {
        if (!confirm('هل أنت متأكد من حذف هذا المنتج؟')) return;

        try {
            const res = await fetch(`/api/marketplace-items?id=${id}`, { method: 'DELETE' });
            if (res.ok) {
                toast.success('تم حذف المنتج بنجاح');
                fetchItems();
            }
        } catch (error) {
            toast.error('فشل في حذف المنتج');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file && !editingItem) {
            toast.error('يرجى اختيار الملف');
            return;
        }

        setSubmitting(true);
        try {
            // 1. Upload files
            let coverImageUrl = editingItem?.coverImage || null;
            if (coverFile) {
                const coverFormData = new FormData();
                coverFormData.append('file', coverFile);
                coverFormData.append('type', 'image');
                const coverRes = await fetch('/api/upload', { method: 'POST', body: coverFormData });
                const coverData = await coverRes.json();
                if (coverData.success) coverImageUrl = coverData.url;
            }

            let fileUrl = editingItem?.fileUrl || '';
            if (file) {
                const formData = new FormData();
                formData.append('file', file);
                formData.append('type', 'pdf');

                const uploadRes = await fetch('/api/upload', {
                    method: 'POST',
                    body: formData,
                });
                const uploadData = await uploadRes.json();
                if (!uploadData.success) throw new Error('Upload failed');
                fileUrl = uploadData.url;
            }

            // 2. Create or Update item
            const url = editingItem ? `/api/marketplace-items?id=${editingItem.id}` : '/api/marketplace-items';
            const method = editingItem ? 'PATCH' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title,
                    description,
                    type,
                    price: parseInt(price),
                    fileUrl,
                    coverImage: coverImageUrl
                }),
            });

            if (res.ok) {
                toast.success(editingItem ? 'تم تحديث المنتج بنجاح' : 'تم إضافة المنتج بنجاح');
                setShowAdd(false);
                setEditingItem(null);
                fetchItems();
                // Reset form
                setTitle('');
                setDescription('');
                setFile(null);
                setCoverFile(null);
                setCoverPreview('');
            }
        } catch (error) {
            toast.error('حدث خطأ أثناء حفظ المنتج');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                        <Package className="w-6 h-6 text-emerald-500" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-white">إدارة المتجر الرقمي</h2>
                        <p className="text-gray-400 font-bold">بيع الكتب والمذكرات والملفات</p>
                    </div>
                </div>
                <Button
                    onClick={() => {
                        setShowAdd(!showAdd);
                        if (showAdd) setEditingItem(null);
                    }}
                    className="bg-[#007acc] hover:bg-[#007acc]/90 text-white font-black rounded-xl"
                >
                    {showAdd ? 'إلغاء' : <><Plus className="w-4 h-4 ml-2" /> إضافة منتج</>}
                </Button>
            </div>

            {showAdd && (
                <Card className="p-6 bg-[#252526] border-[#3e3e42] animate-in fade-in slide-in-from-top-4">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <h3 className="text-lg font-bold text-white mb-2">
                            {editingItem ? 'تعديل منتج' : 'إضافة منتج جديد'}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>عنوان الكتاب أو المذكرة</Label>
                                <Input
                                    value={title}
                                    onChange={e => setTitle(e.target.value)}
                                    placeholder="مثال: كتاب الفيزياء للفصل الأول"
                                    className="bg-[#1e1e1e] border-[#3e3e42]"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>السعر (ج.م)</Label>
                                <Input
                                    type="number"
                                    value={price}
                                    onChange={e => setPrice(e.target.value)}
                                    className="bg-[#1e1e1e] border-[#3e3e42]"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>الوصف</Label>
                            <Textarea
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                placeholder="صف محتوى هذا الملف للطلاب..."
                                className="bg-[#1e1e1e] border-[#3e3e42] h-24"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>غلاف الكتاب (اختياري)</Label>
                                <div className="border-2 border-dashed border-[#3e3e42] rounded-xl p-4 text-center hover:border-[#007acc]/50 transition-all cursor-pointer relative group min-h-[100px] flex items-center justify-center">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={e => {
                                            const f = e.target.files?.[0];
                                            if (f) {
                                                setCoverFile(f);
                                                setCoverPreview(URL.createObjectURL(f));
                                            }
                                        }}
                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                    />
                                    {coverPreview ? (
                                        <img src={coverPreview} alt="Preview" className="h-20 object-contain rounded" />
                                    ) : (
                                        <div className="flex flex-col items-center gap-1">
                                            <Upload className="w-6 h-6 text-gray-500" />
                                            <p className="text-xs text-gray-400">صورة الغلاف</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>الملف (PDF) {editingItem ? '(اتركه فارغاً للحفاظ على الحالي)' : '*'}</Label>
                                <div className="border-2 border-dashed border-[#3e3e42] rounded-xl p-4 text-center hover:border-[#007acc]/50 transition-all cursor-pointer relative group min-h-[100px] flex items-center justify-center">
                                    <input
                                        type="file"
                                        accept=".pdf"
                                        onChange={e => setFile(e.target.files?.[0] || null)}
                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                    />
                                    <div className="flex flex-col items-center gap-1">
                                        <FileText className="w-6 h-6 text-gray-500 group-hover:text-[#007acc]" />
                                        <p className="text-xs font-bold text-gray-400">
                                            {file ? file.name : (editingItem ? 'تغيير ملف PDF' : 'ملف PDF')}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            disabled={submitting}
                            className="w-full bg-[#007acc] hover:bg-[#007acc]/90 text-white font-black h-12"
                        >
                            {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : (editingItem ? 'تحديث المنتج' : 'نشر المنتج في المتجر')}
                        </Button>
                    </form>
                </Card>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {loading ? (
                    Array(3).fill(0).map((_, i) => <Card key={i} className="h-48 bg-[#252526] animate-pulse" />)
                ) : items.length === 0 ? (
                    <div className="col-span-full py-20 text-center">
                        <Package className="w-16 h-16 text-gray-700 mx-auto mb-4" />
                        <p className="text-gray-500 font-bold">لا توجد منتجات معروضة حالياً</p>
                    </div>
                ) : (
                    items.map(item => (
                        <Card key={item.id} className="overflow-hidden bg-[#252526] border-[#3e3e42] group hover:border-[#007acc]/50 transition-all flex flex-row">
                            <div className="w-24 bg-[#1e1e1e] flex-shrink-0 relative overflow-hidden">
                                {item.coverImage ? (
                                    <img src={item.coverImage} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <BookOpen className="w-8 h-8 text-[#3e3e42]" />
                                    </div>
                                )}
                            </div>
                            <div className="p-4 flex-1 flex flex-col min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                    <h3 className="font-black text-white text-sm truncate">{item.title}</h3>
                                    <Badge className="bg-[#007acc]/10 text-[#007acc] border-[#007acc]/20 shrink-0">
                                        {item.price} ج
                                    </Badge>
                                </div>
                                <p className="text-[10px] text-gray-400 line-clamp-2 mt-1 mb-2">{item.description}</p>

                                <div className="mt-auto flex items-center justify-between pt-2 border-t border-[#3e3e42]">
                                    <span className="text-[8px] text-gray-500 font-bold">
                                        {new Date(item.createdAt).toLocaleDateString('ar-EG')}
                                    </span>
                                    <div className="flex gap-1">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => handleEdit(item)}
                                            className="h-6 w-6 text-gray-400 hover:text-[#007acc]"
                                        >
                                            <Edit className="w-3 h-3" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => handleDelete(item.id)}
                                            className="h-6 w-6 text-red-400 hover:text-red-500 hover:bg-red-500/10"
                                        >
                                            <Trash2 className="w-3 h-3" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}

function Badge({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <span className={`px-2 py-1 rounded-md text-[10px] font-black border ${className}`}>
            {children}
        </span>
    );
}
