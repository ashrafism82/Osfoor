import { useState, useEffect } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Target, Sparkles, DollarSign, ChevronDown, ChevronUp, Info } from "lucide-react";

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
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile device
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768 || 'ontouchstart' in window);
    };
    
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  // Only show LiveArabia features for translated English content
  if (!article.isTranslated || article.originalLanguage !== 'en') {
    return <>{children}</>;
  }

  const summary = article.osfoorAISummary || "ملخص غير متوفر";
  const confidence = article.translationConfidence || 0;

  // Check if content has paywall indicator
  const hasPaywall = summary.includes('🔒') || 
                    article.source?.includes('Times') || 
                    article.source?.includes('WSJ') || 
                    article.source?.includes('Bloomberg') ||
                    article.source?.includes('Financial Times') ||
                    article.source?.includes('Wall Street');

  // Mobile implementation with expandable sections
  if (isMobile) {
    return (
      <div className="space-y-2">
        {children}
        
        {/* Mobile: Expandable summary section */}
        <div className="border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800/50">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-full flex items-center justify-between p-3 text-right hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors"
          >
            <div className="flex items-center space-x-2 space-x-reverse">
              <div className="flex items-center bg-gradient-to-r from-purple-500 to-blue-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                <Sparkles className="w-3 h-3 ml-1" />
                OsfoorAI
              </div>
              <span className="text-xs text-gray-600 dark:text-gray-400">ملخص ذكي</span>
              {hasPaywall && (
                <span className="text-xs bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-2 py-1 rounded">
                  🔒 محتوى مدفوع
                </span>
              )}
            </div>
            
            <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
              <span className="ml-2">{confidence}% دقة</span>
              {isExpanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </div>
          </button>
          
          {isExpanded && (
            <div className="px-3 pb-3 space-y-3 border-t border-gray-200 dark:border-gray-600">
              {/* AI Summary */}
              <div className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed pt-3">
                {summary}
              </div>

              {/* Source information */}
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pt-2 border-t border-gray-100 dark:border-gray-700">
                <span>المصدر: {article.source}</span>
                <span>مترجم من الإنجليزية</span>
              </div>

              {/* Translation confidence indicator */}
              <div className="flex items-center justify-center text-xs text-blue-600 dark:text-blue-400">
                <Target className="w-3 h-3 ml-1" />
                {confidence}% دقة الترجمة
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Desktop implementation with hover tooltips
  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="relative cursor-pointer transition-all duration-200 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg p-2">
            {children}
            
            {/* Translation confidence badge - always visible on desktop */}
            <div className="absolute top-2 left-2 flex items-center space-x-1 space-x-reverse">
              <div className="flex items-center bg-gradient-to-r from-purple-500 to-blue-500 text-white px-2 py-1 rounded-full text-xs font-bold opacity-90">
                <Sparkles className="w-3 h-3 ml-1" />
                OsfoorAI
              </div>
              {hasPaywall && (
                <span className="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-2 py-1 rounded text-xs">
                  🔒
                </span>
              )}
            </div>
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
                <Target className="w-3 h-3 ml-1" />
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
              <span>مترجم من الإنجليزية</span>
            </div>

            {/* Paywall indicator */}
            {hasPaywall && (
              <div className="flex items-center justify-center text-xs text-red-600 dark:text-red-400 font-medium">
                <DollarSign className="w-3 h-3 ml-1" />
                محتوى مدفوع
              </div>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}