"use client";

import React, { useState } from 'react';
import { Plus, FolderPlus, FilePlus, Video, Upload, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Props {
  onCreateFolder: () => void;
  onCreateLesson: () => void;
  onUploadVideo: () => void;
  onBatchUpload: () => void;
  onCreateLive: () => void;
  onViewReports: () => void;
}

export function QuickActionsMenu({
  onCreateFolder,
  onCreateLesson,
  onUploadVideo,
  onBatchUpload,
  onCreateLive,
  onViewReports,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);

    const actions = [
      { icon: FolderPlus, label: 'مادة جديدة', color: 'bg-blue-500', onClick: onCreateFolder },
      { icon: FilePlus, label: 'درس جديد', color: 'bg-green-500', onClick: onCreateLesson },
      { icon: Upload, label: 'رفع متعدد', color: 'bg-orange-500', onClick: onBatchUpload },
      { icon: FileText, label: 'التقارير', color: 'bg-cyan-500', onClick: onViewReports },
    ];

  return (
    <div className="hidden sm:block fixed bottom-6 left-6 z-50">
      <div className="relative">
        {isOpen && (
          <div className="absolute bottom-16 left-0 space-y-3 animate-in slide-in-from-bottom">
            {actions.map((action, index) => (
              <Button
                key={index}
                onClick={() => {
                  action.onClick();
                  setIsOpen(false);
                }}
                className={`${action.color} hover:opacity-90 shadow-lg flex items-center gap-2 whitespace-nowrap`}
                size="lg"
              >
                <action.icon className="w-5 h-5" />
                <span className="text-sm font-medium">{action.label}</span>
              </Button>
            ))}
          </div>
        )}

        <Button
          onClick={() => setIsOpen(!isOpen)}
          className={`w-14 h-14 rounded-full shadow-2xl ${
            isOpen ? 'bg-red-500 hover:bg-red-600' : 'bg-primary hover:bg-primary/90'
          } transition-all transform ${isOpen ? 'rotate-45' : ''}`}
          size="icon"
        >
          <Plus className="w-6 h-6" />
        </Button>
      </div>
    </div>
  );
}
