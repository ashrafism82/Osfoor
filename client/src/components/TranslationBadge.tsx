import { useState, useEffect } from "react";

interface TranslationBadgeProps {
  onMobileClick?: () => void;
  className?: string;
  title?: string;
  children: React.ReactNode;
}

export function TranslationBadge({ onMobileClick, className, title, children }: TranslationBadgeProps) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768 || 'ontouchstart' in window);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleClick = (e: React.MouseEvent) => {
    if (isMobile && onMobileClick) {
      e.preventDefault();
      e.stopPropagation();
      onMobileClick();
    }
  };

  return (
    <span 
      className={`${className} ${isMobile ? 'cursor-pointer active:scale-95 transition-transform' : ''}`}
      title={isMobile ? "اضغط للملخص" : title}
      onClick={handleClick}
    >
      {children}
    </span>
  );
}