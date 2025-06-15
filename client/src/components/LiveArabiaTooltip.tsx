import { useState } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Globe, Sparkles } from "lucide-react";

interface LiveArabiaTooltipProps {
  children: React.ReactNode;
  article: {
    title: string;
    source: string;
    osfoorAISummary?: string;
    isTranslated?: boolean;
    translationConfidence?: number;
    originalLanguage?: string;
  };
}

export function LiveArabiaTooltip({ children, article }: LiveArabiaTooltipProps) {
  const [isHovered, setIsHovered] = useState(false);

  // Only show LiveArabia features for translated English content
  if (!article.isTranslated || article.originalLanguage !== 'en') {
    return <>{children}</>;
  }

  const summary = article.osfoorAISummary || "ملخص غير متوفر";
  const confidence = Math.round((article.translationConfidence || 0) * 100);

  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <div 
            className="relative cursor-pointer transition-all duration-200 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg p-2"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {children}
            
            {/* LiveArabia indicator badges */}
            <div className="absolute top-1 right-1 flex items-center gap-1">
              {/* Translation indicator */}
              <div className="flex items-center bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-full text-xs font-medium">
                <Globe className="w-3 h-3 mr-1" />
                مترجم
              </div>
              
              {/* OsfoorAI indicator */}
              <div className="flex items-center bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900 dark:to-blue-900 text-purple-700 dark:text-purple-300 px-2 py-1 rounded-full text-xs font-medium">
                <Sparkles className="w-3 h-3 mr-1" />
                OsfoorAI
              </div>
            </div>

            {/* Hover hint for users */}
            {isHovered && (
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1 bg-gray-800 text-white text-xs rounded-lg whitespace-nowrap z-50">
                مرر الماوس لرؤية الملخص
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800"></div>
              </div>
            )}
          </div>
        </TooltipTrigger>
        
        <TooltipContent 
          side="bottom" 
          className="max-w-md p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg"
          sideOffset={8}
        >
          <div className="space-y-3">
            {/* OsfoorAI branding header */}
            <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-600 pb-2">
              <div className="flex items-center">
                <div className="flex items-center bg-gradient-to-r from-purple-500 to-blue-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                  <Sparkles className="w-3 h-3 mr-1" />
                  OsfoorAI
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400 mr-2">ملخص ذكي</span>
              </div>
              
              <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                <Globe className="w-3 h-3 ml-1" />
                {confidence}% دقة الترجمة
              </div>
            </div>

            {/* AI Summary */}
            <div className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
              {summary}
            </div>

            {/* Source information */}
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pt-2 border-t border-gray-100 dark:border-gray-700">
              <span>المصدر: {article.source}</span>
              <span className="flex items-center">
                <Globe className="w-3 h-3 ml-1" />
                مترجم من الإنجليزية
              </span>
            </div>

            {/* PayWall bypass indicator */}
            <div className="text-xs text-green-600 dark:text-green-400 font-medium text-center">
              ✓ تم تجاوز حاجز الدفع • محتوى كامل متاح
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}