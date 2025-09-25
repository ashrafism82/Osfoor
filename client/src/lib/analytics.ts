// Define the gtag function globally
declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
  }
}

// Initialize Google Analytics
export const initGA = () => {
  // Support multiple measurement IDs based on environment
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID || 
                       import.meta.env.VITE_GA_ID ||
                       import.meta.env.VITE_GTAG_ID;

  if (!measurementId) {
    console.warn('Missing required Google Analytics key: VITE_GA_MEASUREMENT_ID, VITE_GA_ID, or VITE_GTAG_ID');
    return;
  }
  
  console.log('Initializing Google Analytics for this deployment');

  try {
    // Add Google Analytics script to the head
    const script1 = document.createElement('script');
    script1.async = true;
    script1.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    
    script1.onerror = (error) => {
      console.warn('Failed to load Google Analytics script:', error);
    };
    
    document.head.appendChild(script1);

    // Initialize gtag safely
    const script2 = document.createElement('script');
    script2.textContent = `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
    `;
    
    script2.onerror = (error) => {
      console.warn('Failed to initialize gtag:', error);
    };
    
    document.head.appendChild(script2);
  } catch (error) {
    console.warn('Error setting up Google Analytics:', error);
  }

  // Configure GA with the measurement ID safely
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', measurementId);
  }
};

// Track page views - useful for single-page applications
export const trackPageView = (url: string) => {
  if (typeof window === 'undefined' || !window.gtag) return;
  
  // Support multiple measurement IDs based on environment
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID || 
                       import.meta.env.VITE_GA_ID ||
                       import.meta.env.VITE_GTAG_ID;
  if (!measurementId) return;
  
  window.gtag('config', measurementId, {
    page_path: url
  });
};

// Track events
export const trackEvent = (
  action: string, 
  category?: string, 
  label?: string, 
  value?: number
) => {
  if (typeof window === 'undefined' || !window.gtag) return;
  
  window.gtag('event', action, {
    event_category: category,
    event_label: label,
    value: value,
  });
};