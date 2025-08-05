import { useState, useEffect } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Target, Sparkles, DollarSign, ChevronDown, ChevronUp, Info } from "lucide-react";

interface LiveArabiaTooltipProps {
  children: React.ReactNode;
  article?: {
    title: string;
    source: string;
    osfoorAISummary?: string;
    isTranslated?: boolean;
    translationConfidence?: number;
    originalLanguage?: string;
  } | null;
}

export function LiveArabiaTooltip({ children, article }: LiveArabiaTooltipProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile device
  useEffect(() => {
    const checkIsMobile = () => {
      if (typeof window !== 'undefined') {
        setIsMobile(window.innerWidth < 768 || 'ontouchstart' in window);
      }
    };
    
    checkIsMobile();
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', checkIsMobile);
      return () => window.removeEventListener('resize', checkIsMobile);
    }
  }, []);

  // Add null check for article
  if (!article) {
    return <>{children}</>;
  }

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

  // Mobile implementation with simplified expandable section
  if (isMobile) {
    return (
      <div>
        {children}
        
        {/* Mobile: Simple translated label with expand arrow */}
        <div className="mt-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500 dark:text-gray-400">مترجم من الإنجليزية</span>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors p-1"
            >
              {isExpanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          </div>
          
          {isExpanded && (
            <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
              {/* OsfoorAI header */}
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-200 dark:border-gray-600">
                <div className="flex items-center">
                  <div className="flex items-center bg-gradient-to-r from-purple-500 to-blue-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                    <Sparkles className="w-3 h-3 ml-1" />
                    OsfoorAI
                  </div>
                  <span className="text-xs text-gray-600 dark:text-gray-400 mr-2">ملخص ذكي</span>
                </div>
                
                <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                  <Target className="w-3 h-3 ml-1" />
                  {confidence}% دقة
                </div>
              </div>

              {/* AI Summary */}
              <div className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed mb-3">
                {summary}
              </div>

              {/* Source and paywall info */}
              <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
                <div>المصدر: {article.source}</div>
                {hasPaywall && (
                  <div className="text-red-600 dark:text-red-400 font-medium">
                    🔒 محتوى مدفوع - يتطلب اشتراك
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Desktop implementation with clean hover tooltips (no visible badges)
  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="relative cursor-pointer transition-all duration-200 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg p-2">
            {children}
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