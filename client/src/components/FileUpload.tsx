import { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { Button } from './ui/button';

interface FileUploadProps {
  onFileUpload: (url: string) => void;
  onFileRemove: () => void;
  currentFile?: string;
  accept?: string;
  maxSize?: number; // in MB
  className?: string;
}

export function FileUpload({ 
  onFileUpload, 
  onFileRemove, 
  currentFile, 
  accept = "image/*", 
  maxSize = 5, 
  className = "" 
}: FileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (file: File) => {
    if (file.size > maxSize * 1024 * 1024) {
      alert(`File size must be less than ${maxSize}MB`);
      return;
    }

    setUploading(true);
    
    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch('/api/admin/upload-ad-image', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const result = await response.json();
      onFileUpload(result.imageUrl);
    } catch (error) {
      console.error('Upload error:', error);
      alert('فشل في رفع الملف. يرجى المحاولة مرة أخرى.');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  if (currentFile) {
    return (
      <div className={`relative ${className}`}>
        <div className="border-2 border-dashed border-[#EC4E20] rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-[#EC4E20] bg-opacity-10 rounded-lg flex items-center justify-center">
                <ImageIcon className="w-6 h-6 text-[#EC4E20]" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  تم رفع الصورة بنجاح
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  انقر لعرض الصورة أو استبدالها
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onFileRemove}
              className="text-red-500 hover:text-red-700 hover:bg-red-50"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          {currentFile && (
            <div className="mt-3">
              <img 
                src={currentFile} 
                alt="Preview" 
                className="w-full h-32 object-cover rounded-lg cursor-pointer"
                onClick={() => window.open(currentFile, '_blank')}
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center transition-all duration-200 ${
          dragOver
            ? 'border-[#EC4E20] bg-[#EC4E20] bg-opacity-5'
            : 'border-gray-300 dark:border-gray-600 hover:border-[#EC4E20]'
        }`}
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleFileInput}
          className="hidden"
        />
        
        <div className="space-y-4">
          <div className="w-12 h-12 bg-[#EC4E20] bg-opacity-10 rounded-lg flex items-center justify-center mx-auto">
            <Upload className="w-6 h-6 text-[#EC4E20]" />
          </div>
          
          <div>
            <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">
              اختر صورة أو اسحبها هنا
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              PNG, JPG, GIF حتى {maxSize}MB
            </p>
          </div>
          
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="border-[#EC4E20] text-[#EC4E20] hover:bg-[#EC4E20] hover:text-white"
          >
            {uploading ? 'جاري الرفع...' : 'اختر صورة'}
          </Button>
        </div>
      </div>
    </div>
  );
}