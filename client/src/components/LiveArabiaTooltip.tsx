import { useState, useEffect } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Target, Sparkles, DollarSign } from "lucide-react";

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
  onMobileTooltipToggle?: (toggle: () => void) => void;
}

export function LiveArabiaTooltip({ children, article, onMobileTooltipToggle }: LiveArabiaTooltipProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileTooltipOpen, setMobileTooltipOpen] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768 || 'ontouchstart' in window);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    // Provide the toggle function to parent component
    if (onMobileTooltipToggle && isMobile) {
      onMobileTooltipToggle(() => setMobileTooltipOpen(!mobileTooltipOpen));
    }
  }, [onMobileTooltipToggle, isMobile, mobileTooltipOpen]);

  // Only show LiveArabia features for translated English content
  if (!article.isTranslated || article.originalLanguage !== 'en') {
    return <>{children}</>;
  }

  const summary = article.osfoorAISummary || "ملخص غير متوفر";
  const confidence = article.translationConfidence || 0;

  // Check if source is behind paywall
  const isPaywalled = article.source?.includes('Times') || 
                     article.source?.includes('WSJ') || 
                     article.source?.includes('Bloomberg') ||
                     article.source?.includes('Financial Times') ||
                     article.source?.includes('Wall Street');

  // Mobile-specific click handler
  const handleMobileClick = (e: React.MouseEvent) => {
    if (isMobile) {
      e.preventDefault();
      e.stopPropagation();
      setMobileTooltipOpen(!mobileTooltipOpen);
    }
  };

  return (
    <TooltipProvider delayDuration={isMobile ? 0 : 300}>
      <Tooltip open={isMobile ? mobileTooltipOpen : undefined}>
        <TooltipTrigger asChild>
          <div 
            className="relative cursor-pointer transition-all duration-200 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg p-2"
            onMouseEnter={() => !isMobile && setIsHovered(true)}
            onMouseLeave={() => !isMobile && setIsHovered(false)}
            onClick={handleMobileClick}
          >
            {children}

            {/* Mobile hint - show tap instruction instead of hover */}
            {isMobile && !mobileTooltipOpen && (
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1 bg-gray-800 text-white text-xs rounded-lg whitespace-nowrap z-50 opacity-75">
                اضغط على "إنجليزي" للملخص
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800"></div>
              </div>
            )}

            {/* Desktop hover hint */}
            {!isMobile && isHovered && (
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
          onPointerDownOutside={() => isMobile && setMobileTooltipOpen(false)}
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

            {/* PayWall bypass indicator - only show if behind paywall */}
            {isPaywalled && (
              <div className="flex items-center justify-center text-xs text-green-600 dark:text-green-400 font-medium">
                <DollarSign className="w-3 h-3 ml-1" />
                Paywall
              </div>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}