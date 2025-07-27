import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Eye, ExternalLink } from "lucide-react";
import type { AdBanner } from "@shared/schema";

interface AdBannerProps {
  adType: string;
  categoryId?: number;
  countryId?: number;
  className?: string;
}

export function AdBannerComponent({ adType, categoryId, countryId, className = "" }: AdBannerProps) {
  // Build query parameters for filtering
  const queryParams = new URLSearchParams();
  if (categoryId) queryParams.append('categoryId', categoryId.toString());
  if (countryId) queryParams.append('countryId', countryId.toString());
  const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';
  
  // Fetch active ads by type with filtering
  const { data: ads = [], isLoading } = useQuery({
    queryKey: ["/api/ads/active", adType, categoryId, countryId],
    queryFn: () => fetch(`/api/ads/active/${adType}${queryString}`).then(res => res.json()),
    refetchInterval: 5 * 60 * 1000 // Refetch every 5 minutes
  });

  // Since we're filtering on the server side, use ads directly
  const filteredAds = Array.isArray(ads) ? ads : [];

  // Select random ad from filtered results
  const selectedAd = filteredAds.length > 0 ? filteredAds[Math.floor(Math.random() * filteredAds.length)] : null;

  // Track impression when ad is displayed
  useEffect(() => {
    if (selectedAd) {
      fetch(`/api/ads/${selectedAd.id}/impression`, { method: 'POST' })
        .catch(console.error);
    }
  }, [selectedAd]);

  // Track click when ad is clicked
  const handleAdClick = () => {
    if (selectedAd) {
      fetch(`/api/ads/${selectedAd.id}/click`, { method: 'POST' })
        .catch(console.error);
      
      if (selectedAd.linkUrl) {
        window.open(selectedAd.linkUrl, '_blank');
      }
    }
  };

  // Handle sponsor card click (for background ads only)
  const handleSponsorClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent background click from firing
    console.log('Sponsor click handler called!');
    if (selectedAd && selectedAd.sponsorLinkUrl) {
      console.log('Sponsor clicked! Ad ID:', selectedAd.id, 'Opening URL:', selectedAd.sponsorLinkUrl);
      
      // Track click
      fetch(`/api/ads/${selectedAd.id}/click`, { method: 'POST' })
        .then(response => console.log('Sponsor click tracked:', response.status))
        .catch(console.error);
      
      // Open URL with better browser compatibility
      try {
        // Create a temporary link element to avoid sandbox restrictions
        const link = document.createElement('a');
        link.href = selectedAd.sponsorLinkUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        console.log('Successfully opened sponsor URL via link:', selectedAd.sponsorLinkUrl);
      } catch (error) {
        console.error('Error opening sponsor URL:', error, selectedAd.sponsorLinkUrl);
        // Final fallback
        try {
          window.open(selectedAd.sponsorLinkUrl, '_blank', 'noopener,noreferrer');
        } catch (fallbackError) {
          console.error('Fallback also failed:', fallbackError);
        }
      }
    } else {
      console.log('Sponsor clicked but no sponsorLinkUrl. Ad data:', selectedAd);
    }
  };

  // Handle background click (for background ads only)
  const handleBackgroundClick = () => {
    console.log('Background click handler called!');
    if (selectedAd && selectedAd.linkUrl) {
      console.log('Background clicked! Ad ID:', selectedAd.id, 'Opening URL:', selectedAd.linkUrl);
      
      // Track click
      fetch(`/api/ads/${selectedAd.id}/click`, { method: 'POST' })
        .then(response => console.log('Click tracked:', response.status))
        .catch(console.error);
      
      // Use user-initiated navigation to bypass sandbox restrictions
      try {
        console.log('Attempting background URL navigation to:', selectedAd.linkUrl);
        
        // Simplified approach - direct window.open
        console.log('Opening URL directly:', selectedAd.linkUrl);
        window.open(selectedAd.linkUrl, '_blank');
      } catch (error) {
        console.error('Error with background URL navigation:', error, selectedAd.linkUrl);
        // Fallback: Try creating a visible link user can click
        try {
          console.log('Creating visible link fallback');
          const link = document.createElement('a');
          link.href = selectedAd.linkUrl;
          link.textContent = 'Click here to visit advertiser';
          link.style.position = 'fixed';
          link.style.top = '50%';
          link.style.left = '50%';
          link.style.transform = 'translate(-50%, -50%)';
          link.style.zIndex = '9999';
          link.style.background = 'white';
          link.style.padding = '10px';
          link.style.border = '2px solid #000';
          document.body.appendChild(link);
          
          // Auto-remove after 5 seconds
          setTimeout(() => {
            if (document.body.contains(link)) {
              document.body.removeChild(link);
            }
          }, 5000);
        } catch (fallbackError) {
          console.error('All background URL methods failed:', fallbackError);
        }
      }
    } else {
      console.log('Background clicked but no linkUrl. Ad data:', selectedAd);
    }
  };

  if (isLoading || !selectedAd) {
    return null;
  }

  // Render different ad types  
  switch (adType) {
    case 'background':
      // Background ad with floating sponsor card
      const isVideo = selectedAd.imageUrl && (
        selectedAd.imageUrl.includes('.mp4') || 
        selectedAd.imageUrl.includes('.webm') || 
        selectedAd.imageUrl.includes('.mov') ||
        selectedAd.imageUrl.includes('.avi')
      );
      

      
      const contrastValue = selectedAd.backgroundContrast || 85;
      
      return (
        <>
          {selectedAd.imageUrl && (
            <>
              {/* Background image/video - behind content */}
              {isVideo ? (
                <video
                  className="fixed inset-0 w-full h-full object-cover"
                  style={{
                    zIndex: -1,
                    top: 0,
                    left: 0,
                    width: '100vw',
                    height: '100vh',
                    objectFit: 'cover'
                  }}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                  onError={(e) => {
                    console.error('Video background failed to load:', selectedAd.imageUrl);
                  }}
                >
                  <source src={selectedAd.imageUrl} type="video/mp4" />
                  Your browser does not support video backgrounds.
                </video>
              ) : (
                <div 
                  className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat"
                  style={{
                    backgroundImage: `url(${selectedAd.imageUrl})`,
                    backgroundAttachment: 'fixed'
                  }}
                />
              )}
              
              {/* Clickable overlay - debug version */}
              <div 
                className="fixed inset-0 cursor-pointer"
                style={{ 
                  zIndex: 10, // Higher z-index to ensure it's above content
                  pointerEvents: 'auto',
                  background: 'rgba(255,0,0,0.1)' // Slight red tint to see overlay boundaries
                }}
                onClick={(e) => {
                  console.log('=== BACKGROUND CLICK EVENT ===');
                  console.log('Target:', e.target);
                  console.log('Current Target:', e.currentTarget);
                  console.log('Ad Data:', selectedAd);
                  handleBackgroundClick();
                }}
                onMouseDown={() => console.log('Background overlay mouse down')}
                onMouseUp={() => console.log('Background overlay mouse up')}
                onMouseEnter={() => console.log('Background overlay hovered - ready to click')}
                title="Click to visit advertiser website"
              />
            </>
          )}
          
          {/* Store contrast value in CSS custom property for page overlays */}
          <style>{`
            :root {
              --background-ad-contrast: ${contrastValue / 100};
            }
          `}</style>
          
          {selectedAd.sponsorLogo && (
            <div 
              className="fixed bottom-4 left-4 z-50 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-3 border border-gray-200 dark:border-gray-700 cursor-pointer hover:shadow-xl transition-shadow sponsor-card"
              onClick={(e) => {
                console.log('Sponsor card clicked!', e.target, e.currentTarget);
                e.preventDefault();
                e.stopPropagation();
                handleSponsorClick(e);
              }}
              onMouseEnter={() => console.log('Sponsor card hovered - ready to click')}
              title={selectedAd.sponsorLinkUrl ? `Click to visit: ${selectedAd.sponsorLinkUrl}` : 'Sponsor'}
              style={{ pointerEvents: 'auto' }}
            >
              <div className="flex items-center gap-2">
                <img 
                  src={selectedAd.sponsorLogo} 
                  alt="Sponsor Logo" 
                  className="w-8 h-8 object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
                <span className="text-sm text-gray-600 dark:text-gray-300">
                  الصفحة برعاية
                </span>
              </div>
            </div>
          )}
        </>
      );
      
    case 'top':
    case 'bottom':
      const isBannerVideo = selectedAd.imageUrl && (
        selectedAd.imageUrl.includes('.mp4') || 
        selectedAd.imageUrl.includes('.webm') || 
        selectedAd.imageUrl.includes('.mov') ||
        selectedAd.imageUrl.includes('.avi')
      );

      return (
        <div className={`w-full ${className}`}>
          <div 
            className="relative overflow-hidden rounded-lg cursor-pointer group transition-all duration-300 hover:shadow-lg h-32 md:h-40"
            onClick={handleAdClick}
          >
            {selectedAd.imageUrl && (
              <>
                {isBannerVideo ? (
                  <video
                    className="absolute inset-0 w-full h-full object-cover"
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                    onError={(e) => {
                      console.error('Banner video failed to load:', selectedAd.imageUrl);
                    }}
                  >
                    <source src={selectedAd.imageUrl} type="video/mp4" />
                    Your browser does not support video.
                  </video>
                ) : (
                  <div 
                    className="absolute inset-0 w-full h-full bg-cover bg-center bg-no-repeat"
                    style={{
                      backgroundImage: `url(${selectedAd.imageUrl})`
                    }}
                  />
                )}
              </>
            )}
            
            {/* Optional overlay for better text readability */}
            <div className="absolute inset-0 bg-black bg-opacity-20 group-hover:bg-opacity-10 transition-all duration-300" />
            
            {/* Optional "إعلان" label */}
            <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
              إعلان
            </div>
            
            {/* Hover effect */}
            <div className="absolute inset-0 bg-white bg-opacity-0 group-hover:bg-opacity-5 transition-all duration-300" />
          </div>
        </div>
      );

    case 'card':
      return (
        <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden cursor-pointer group transition-all duration-300 hover:shadow-lg hover:scale-105 ${className}`}>
          {selectedAd.imageUrl && (
            <div className="relative overflow-hidden">
              <img 
                src={selectedAd.imageUrl} 
                alt={selectedAd.title}
                className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-110"
              />
              <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                إعلان
              </div>
            </div>
          )}
          <div className="p-4" onClick={handleAdClick}>
            <h3 className="font-bold text-gray-900 dark:text-white mb-2 line-clamp-2">
              {selectedAd.title}
            </h3>
            {selectedAd.description && (
              <p className="text-gray-600 dark:text-gray-300 text-sm mb-3 line-clamp-3">
                {selectedAd.description}
              </p>
            )}
            {selectedAd.buttonText && (
              <button 
                className="inline-flex items-center text-sm font-semibold transition-colors duration-300"
                style={{ color: selectedAd.backgroundColor || '#EC4E20' }}
              >
                {selectedAd.buttonText}
                <ExternalLink className="h-4 w-4 mr-2" />
              </button>
            )}
          </div>
        </div>
      );

    default:
      return null;
  }
}

// Export with different names for different ad types
export const TopAdBanner = (props: Omit<AdBannerProps, 'adType'>) => (
  <AdBannerComponent {...props} adType="top" />
);

export const BottomAdBanner = (props: Omit<AdBannerProps, 'adType'>) => (
  <AdBannerComponent {...props} adType="bottom" />
);

export const AdCard = (props: Omit<AdBannerProps, 'adType'>) => (
  <AdBannerComponent {...props} adType="card" />
);

export const BackgroundAd = (props: Omit<AdBannerProps, 'adType'>) => (
  <AdBannerComponent {...props} adType="background" />
);