import { useState, useRef } from 'react';
import { Upload, X, Image } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface FileUploadProps {
  onFileUpload: (url: string) => void;
  onFileRemove: () => void;
  currentFile?: string;
  className?: string;
}

export function FileUpload({ onFileUpload, onFileRemove, currentFile, className }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      uploadFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      uploadFile(files[0]);
    }
  };

  const uploadFile = async (file: File) => {
    const allowedTypes = ['image/', 'video/'];
    const isValidType = allowedTypes.some(type => file.type.startsWith(type));
    
    if (!isValidType) {
      alert('يرجى اختيار ملف صورة أو فيديو صالح');
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch('/api/admin/upload-ad-image', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('فشل في رفع الملف');
      }

      const data = await response.json();
      onFileUpload(data.imageUrl || data.fileUrl);
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('فشل في رفع الملف');
    } finally {
      setIsUploading(false);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={className}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*,.mp4,.webm,.avi,.mov"
        onChange={handleFileSelect}
        className="hidden"
      />

      {currentFile ? (
        <div className="relative">
          {currentFile.match(/\.(mp4|webm|avi|mov)$/i) ? (
            <video
              src={currentFile}
              className="w-full h-32 object-cover rounded-lg border border-gray-200 dark:border-gray-700"
              controls
            />
          ) : (
            <img
              src={currentFile}
              alt="Preview"
              className="w-full h-32 object-cover rounded-lg border border-gray-200 dark:border-gray-700"
            />
          )}
          <Button
            type="button"
            variant="destructive"
            size="sm"
            className="absolute top-2 right-2"
            onClick={onFileRemove}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <div
          onClick={handleClick}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`
            border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
            ${isDragging 
              ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/10' 
              : 'border-gray-300 dark:border-gray-600 hover:border-orange-400 dark:hover:border-orange-500'
            }
            ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          <div className="flex flex-col items-center gap-2">
            {isUploading ? (
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
            ) : (
              <Upload className="h-8 w-8 text-gray-400" />
            )}
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {isUploading 
                ? 'جاري الرفع...' 
                : isDragging 
                  ? 'اتركها هنا...' 
                  : 'اسحب صورة أو فيديو هنا أو انقر للاختيار'
              }
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500">
              PNG, JPG, GIF, MP4, WebM, AVI حتى 50MB
            </p>
          </div>
        </div>
      )}
    </div>
  );
}