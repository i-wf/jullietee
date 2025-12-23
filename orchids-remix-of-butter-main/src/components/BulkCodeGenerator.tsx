"use client";

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, Copy, Download, RefreshCw, Users, CheckCircle, XCircle } from "lucide-react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface Folder {
    id: number;
    name: string;
}

interface Code {
    id: number;
    code: string;
    isRedeemed: boolean;
    studentName?: string;
    studentPhone?: string;
    redeemedAt?: string;
    createdAt: string;
}

export function BulkCodeGenerator({ teacherId }: { teacherId: number }) {
    const [folders, setFolders] = useState<Folder[]>([]);
    const [selectedFolder, setSelectedFolder] = useState<string>("");
    const [quantity, setQuantity] = useState<number>(10);
    const [generating, setGenerating] = useState(false);
    const [codes, setCodes] = useState<Code[]>([]);
    const [loadingCodes, setLoadingCodes] = useState(false);

    useEffect(() => {
        fetchFolders();
    }, []);

    useEffect(() => {
        if (selectedFolder) {
            fetchCodes(parseInt(selectedFolder));
        }
    }, [selectedFolder]);

    const fetchFolders = async () => {
        try {
            const response = await fetch('/api/teacher/folders');
            if (response.ok) {
                const data = await response.json();
                setFolders(data);
            }
        } catch (error) {
            console.error('Error fetching folders:', error);
        }
    };

    const fetchCodes = async (folderId: number) => {
        setLoadingCodes(true);
        try {
            const response = await fetch(`/api/codes/bulk?folderId=${folderId}`);
            if (response.ok) {
                const data = await response.json();
                setCodes(data);
            }
        } catch (error) {
            toast.error('فشل تحميل الأكواد');
        } finally {
            setLoadingCodes(false);
        }
    };

    const generateCodes = async () => {
        if (!selectedFolder) {
            toast.error('يرجى اختيار المادة أولاً');
            return;
        }

        setGenerating(true);
        try {
            const response = await fetch('/api/codes/bulk', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    folderId: parseInt(selectedFolder),
                    quantity,
                    teacherId
                })
            });

            if (response.ok) {
                const data = await response.json();
                setCodes([...data.newCodes, ...codes]);
                toast.success(`تم إنشاء ${data.count} كود بنجاح`);
            } else {
                toast.error('فشل إنشاء الأكواد');
            }
        } catch (error) {
            toast.error('حدث خطأ أثناء إنشاء الأكواد');
        } finally {
            setGenerating(false);
        }
    };

    const copyCode = (code: string) => {
        navigator.clipboard.writeText(code);
        toast.success('تم نسخ الكود');
    };

    const exportToCSV = () => {
        if (codes.length === 0) return;

        const headers = ['الكود', 'الحالة', 'الطالب', 'رقم الهاتف', 'تاريخ الاستخدام', 'تاريخ الإنشاء'];
        const csvContent = [
            headers.join(','),
            ...codes.map(code => [
                code.code,
                code.isRedeemed ? 'مستخدم' : 'غير مستخدم',
                code.studentName || '-',
                code.studentPhone || '-',
                code.redeemedAt ? new Date(code.redeemedAt).toLocaleDateString('ar-EG') : '-',
                new Date(code.createdAt).toLocaleDateString('ar-EG')
            ].join(','))
        ].join('\n');

        const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `codes_${folders.find(f => f.id.toString() === selectedFolder)?.name || 'export'}.csv`;
        link.click();
    };

    return (
        <div className="space-y-8">
            <Card className="p-6 bg-[#1e1e1e] border-[#3e3e42]">
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                    <RefreshCw className="w-5 h-5 text-[#007acc]" />
                    توليد أكواد جماعية
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                    <div className="space-y-2">
                        <Label className="text-gray-300">المادة الدراسية</Label>
                        <Select value={selectedFolder} onValueChange={setSelectedFolder}>
                            <SelectTrigger className="bg-[#252526] border-[#3e3e42] text-white">
                                <SelectValue placeholder="اختر المادة" />
                            </SelectTrigger>
                            <SelectContent className="bg-[#252526] border-[#3e3e42]">
                                {folders.map(folder => (
                                    <SelectItem key={folder.id} value={folder.id.toString()}>{folder.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label className="text-gray-300">عدد الأكواد</Label>
                        <Input
                            type="number"
                            min="1"
                            max="100"
                            value={quantity}
                            onChange={(e) => setQuantity(parseInt(e.target.value))}
                            className="bg-[#252526] border-[#3e3e42] text-white"
                        />
                    </div>

                    <Button
                        onClick={generateCodes}
                        disabled={generating || !selectedFolder}
                        className="bg-[#007acc] hover:bg-[#005a9e] text-white font-bold"
                    >
                        {generating ? <Loader2 className="w-4 h-4 animate-spin ml-2" /> : null}
                        توليد الأكواد
                    </Button>
                </div>
            </Card>

            {selectedFolder && (
                <Card className="p-6 bg-[#1e1e1e] border-[#3e3e42]">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <Users className="w-5 h-5 text-green-400" />
                            سجل الأكواد
                            <Badge variant="secondary" className="mr-2 bg-[#252526] text-gray-300">
                                {codes.length}
                            </Badge>
                        </h3>
                        <Button
                            variant="outline"
                            onClick={exportToCSV}
                            disabled={codes.length === 0}
                            className="border-[#3e3e42] text-gray-300 hover:text-white hover:bg-[#252526]"
                        >
                            <Download className="w-4 h-4 ml-2" />
                            تصدير Excel
                        </Button>
                    </div>

                    {loadingCodes ? (
                        <div className="flex justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-[#007acc]" />
                        </div>
                    ) : codes.length > 0 ? (
                        <div className="rounded-xl border border-[#3e3e42] overflow-hidden">
                            <Table>
                                <TableHeader className="bg-[#252526]">
                                    <TableRow className="border-[#3e3e42] hover:bg-[#252526]">
                                        <TableHead className="text-right text-gray-400">الكود</TableHead>
                                        <TableHead className="text-right text-gray-400">الحالة</TableHead>
                                        <TableHead className="text-right text-gray-400">الطالب</TableHead>
                                        <TableHead className="text-right text-gray-400">تاريخ الإنشاء</TableHead>
                                        <TableHead className="text-right text-gray-400">إجراءات</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {codes.map((code) => (
                                        <TableRow key={code.id} className="border-[#3e3e42] hover:bg-[#252526]/50">
                                            <TableCell className="font-mono text-white font-bold">{code.code}</TableCell>
                                            <TableCell>
                                                {code.isRedeemed ? (
                                                    <Badge className="bg-green-500/20 text-green-400 border-green-500/30">مستخدم</Badge>
                                                ) : (
                                                    <Badge className="bg-gray-500/20 text-gray-400 border-gray-500/30">متاح</Badge>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-gray-300">
                                                {code.isRedeemed ? (
                                                    <div className="flex flex-col">
                                                        <span className="font-bold text-white">{code.studentName}</span>
                                                        <span className="text-xs text-gray-500">{code.studentPhone}</span>
                                                    </div>
                                                ) : '-'}
                                            </TableCell>
                                            <TableCell className="text-gray-500 text-sm">
                                                {new Date(code.createdAt).toLocaleDateString('ar-EG')}
                                            </TableCell>
                                            <TableCell>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => copyCode(code.code)}
                                                    className="text-gray-400 hover:text-white hover:bg-[#3e3e42]"
                                                >
                                                    <Copy className="w-3.5 h-3.5" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    ) : (
                        <div className="text-center py-12 text-gray-500">
                            لا توجد أكواد لهذا المجلد
                        </div>
                    )}
                </Card>
            )}
        </div>
    );
}
