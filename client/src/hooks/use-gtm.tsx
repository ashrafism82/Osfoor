import { useEffect, useRef } from 'react';
import { useLocation } from 'wouter';
import { trackGTMPageView } from '@/lib/gtm';

export const useGTM = () => {
  const [location] = useLocation();
  const prevLocationRef = useRef<string>(location);
  
  useEffect(() => {
    if (location !== prevLocationRef.current) {
      // Track page view in GTM
      trackGTMPageView(location);
      prevLocationRef.current = location;
    }
  }, [location]);
};