// Google Tag Manager implementation

declare global {
  interface Window {
    dataLayer: any[];
  }
}

// Initialize Google Tag Manager
export const initGTM = () => {
  const gtmId = import.meta.env.VITE_GTM_ID;
  
  if (!gtmId) {
    console.warn('Google Tag Manager ID not found. Please set VITE_GTM_ID in your environment variables.');
    return;
  }

  // GTM script
  const script = document.createElement('script');
  script.innerHTML = `
    (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
    new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
    j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
    'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
    })(window,document,'script','dataLayer','${gtmId}');
  `;
  document.head.appendChild(script);

  // GTM noscript iframe (for users without JavaScript)
  const noscript = document.createElement('noscript');
  const iframe = document.createElement('iframe');
  iframe.src = `https://www.googletagmanager.com/ns.html?id=${gtmId}`;
  iframe.height = '0';
  iframe.width = '0';
  iframe.style.display = 'none';
  iframe.style.visibility = 'hidden';
  noscript.appendChild(iframe);
  
  // Add noscript to body when DOM is ready
  if (document.body) {
    document.body.insertBefore(noscript, document.body.firstChild);
  } else {
    document.addEventListener('DOMContentLoaded', () => {
      document.body.insertBefore(noscript, document.body.firstChild);
    });
  }

  console.log('Google Tag Manager initialized with ID:', gtmId);
};

// Push events to GTM dataLayer
export const pushToDataLayer = (data: Record<string, any>) => {
  if (typeof window !== 'undefined') {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(data);
  }
};

// Track page views through GTM
export const trackGTMPageView = (pagePath: string, pageTitle?: string) => {
  pushToDataLayer({
    event: 'page_view',
    page_path: pagePath,
    page_title: pageTitle || document.title
  });
};

// Track custom events through GTM
export const trackGTMEvent = (
  eventName: string,
  category?: string,
  action?: string,
  label?: string,
  value?: number
) => {
  pushToDataLayer({
    event: eventName,
    event_category: category,
    event_action: action,
    event_label: label,
    event_value: value
  });
};