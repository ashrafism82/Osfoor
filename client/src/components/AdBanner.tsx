import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Eye, ExternalLink } from "lucide-react";
import type { AdBanner } from "@shared/schema";

interface AdBannerProps {
  adType: string;
  categoryId?: number;
  countryId?: number;
  targetPage?: string;
  className?: string;
}

export function AdBannerComponent({ adType, categoryId, countryId, targetPage, className = "" }: AdBannerProps) {
  // Build query parameters for filtering
  const queryParams = new URLSearchParams();
  if (categoryId) queryParams.append('categoryId', categoryId.toString());
  if (countryId) queryParams.append('countryId', countryId.toString());
  if (targetPage) queryParams.append('targetPage', targetPage);
  const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';
  
  // Fetch active ads by type with filtering
  const { data: ads = [], isLoading } = useQuery({
    queryKey: ["/api/ads/active", adType, categoryId, countryId, targetPage],
    queryFn: () => fetch(`/api/ads/active/${adType}${queryString}`).then(res => res.json()),
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
    staleTime: 0, // Force fresh data
    gcTime: 0 // Don't cache (was cacheTime in v4)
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

  // Track click when ad is clicked (for top/bottom banners only)
  const handleAdClick = () => {
    if (selectedAd) {
      fetch(`/api/ads/${selectedAd.id}/click`, { method: 'POST' })
        .catch(console.error);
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

  // Background ads no longer have clickable background functionality
  // Only sponsor card is clickable

  // Handle sponsored ads differently - they appear as yellow news cards, not banner ads
  if (isLoading) {
    return null;
  }
  
  // Show debug info if no ad found
  if (!selectedAd) {
    console.log(`No ad found for type: ${adType}, categoryId: ${categoryId}, countryId: ${countryId}`);
    return null;
  }
  
  // Native/Sponsored ads are handled elsewhere in the news feed display
  if (selectedAd.adType === 'sponsored' || selectedAd.adType === 'native') {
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
                  className="fixed inset-0 w-full h-full object-cover pointer-events-none"
                  style={{
                    zIndex: -1,
                    position: 'fixed',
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
                  preload="metadata"
                  onLoadedData={() => {
                    console.log('Background video loaded successfully');
                  }}
                  onError={(e) => {
                    console.error('Video background failed to load:', selectedAd.imageUrl);
                    // Hide video and show fallback
                    const video = e.target as HTMLVideoElement;
                    video.style.display = 'none';
                  }}
                >
                  <source src={selectedAd.imageUrl} type={`video/${selectedAd.imageUrl.split('.').pop()}`} />
                  Your browser does not support video backgrounds.
                </video>
              ) : (
                <div 
                  className="fixed inset-0 pointer-events-none"
                  style={{
                    zIndex: -1,
                    backgroundImage: `url(${selectedAd.imageUrl})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                    backgroundAttachment: 'fixed'
                  }}
                />
              )}
              
              {/* Overlay for contrast */}
              <div 
                className="fixed inset-0 pointer-events-none"
                style={{
                  zIndex: -1,
                  backgroundColor: 'rgba(255, 255, 255, ' + (contrastValue / 100) + ')'
                }}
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
            className="relative overflow-hidden rounded-lg cursor-pointer group transition-all duration-300 hover:shadow-lg bg-gray-100 dark:bg-gray-800"
            style={{ height: '160px', minHeight: '160px' }}
            onClick={handleAdClick}
          >
            {selectedAd.imageUrl && (
              <>
                {isBannerVideo ? (
                  <video
                    src={selectedAd.imageUrl}
                    className="absolute inset-0 w-full h-full object-cover"
                    autoPlay
                    muted
                    loop
                    playsInline
                    controls={false}
                    onLoadedData={(e) => {
                      console.log('Banner video loaded successfully');
                      const video = e.target as HTMLVideoElement;
                      video.play().catch(err => console.log('Video autoplay blocked:', err));
                    }}
                    onError={(e) => {
                      console.error('Banner video failed to load:', selectedAd.imageUrl);
                      // Fallback to a placeholder image if video fails
                      const videoElement = e.target as HTMLVideoElement;
                      videoElement.style.display = 'none';
                      const parent = videoElement.parentElement;
                      if (parent && !parent.querySelector('.fallback-ad')) {
                        const fallbackDiv = document.createElement('div');
                        fallbackDiv.className = 'fallback-ad absolute inset-0 bg-gradient-to-r from-orange-500 to-orange-600 flex items-center justify-center';
                        fallbackDiv.innerHTML = '<span class="text-white text-xl font-bold">إعلان</span>';
                        parent.appendChild(fallbackDiv);
                      }
                    }}
                  />
                ) : (
                  <img 
                    src={selectedAd.imageUrl}
                    alt="Advertisement"
                    className="w-full h-full object-cover"
                    style={{ position: 'absolute', top: 0, left: 0 }}
                    onError={(e) => {
                      console.error('Banner image failed to load:', selectedAd.imageUrl);
                      (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHRleHQtYW5jaG9yPSJtaWRkbGUiIHg9IjIwMCIgeT0iMTAwIiBzdHlsZT0iZmlsbDojYWFhO2ZvbnQtd2VpZ2h0OmJvbGQ7Zm9udC1zaXplOjE5cHg7Zm9udC1mYW1pbHk6QXJpYWwsSGVsdmV0aWNhLHNhbnMtc2VyaWY7ZG9taW5hbnQtYmFzZWxpbmU6Y2VudHJhbCI+2KXYudmE2KfZhg==</text></svg>';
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

// Generic AdBanner export that takes adType directly
export const AdBanner = ({ type, ...props }: { type: string } & Omit<AdBannerProps, 'adType'>) => (
  <AdBannerComponent {...props} adType={type} />
);