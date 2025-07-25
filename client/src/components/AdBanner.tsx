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
  // Fetch active ads by type
  const { data: ads = [], isLoading } = useQuery({
    queryKey: ["/api/ads/active", adType, categoryId, countryId],
    queryFn: () => fetch(`/api/ads/active/${adType}`).then(res => res.json()),
    refetchInterval: 5 * 60 * 1000 // Refetch every 5 minutes
  });

  // Filter ads by category/country if provided
  const filteredAds = Array.isArray(ads) ? ads.filter((ad: AdBanner) => {
    if (categoryId && ad.categoryId && ad.categoryId !== categoryId) return false;
    if (countryId && ad.countryId && ad.countryId !== countryId) return false;
    return true;
  }) : [];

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

  if (isLoading || !selectedAd) {
    return null;
  }

  // Render different ad types
  switch (adType) {
    case 'top':
    case 'bottom':
      return (
        <div className={`w-full ${className}`}>
          <div 
            className="relative overflow-hidden rounded-lg cursor-pointer group transition-all duration-300 hover:shadow-lg"
            style={{
              backgroundColor: selectedAd.backgroundColor || '#EC4E20',
              background: selectedAd.gradientStart && selectedAd.gradientEnd 
                ? `linear-gradient(135deg, ${selectedAd.gradientStart}, ${selectedAd.gradientEnd})`
                : selectedAd.backgroundColor || '#EC4E20'
            }}
            onClick={handleAdClick}
          >
            <div className="flex items-center justify-between p-4 md:p-6">
              <div className="flex-1">
                <h3 
                  className="text-lg md:text-xl font-bold mb-2 transition-all duration-300 group-hover:scale-105"
                  style={{ color: selectedAd.textColor || '#FFFFFF' }}
                >
                  {selectedAd.title}
                </h3>
                {selectedAd.description && (
                  <p 
                    className="text-sm md:text-base opacity-90 mb-3"
                    style={{ color: selectedAd.textColor || '#FFFFFF' }}
                  >
                    {selectedAd.description}
                  </p>
                )}
                {selectedAd.buttonText && (
                  <button 
                    className="inline-flex items-center px-4 py-2 rounded-lg font-semibold text-sm transition-all duration-300 hover:shadow-md hover:scale-105"
                    style={{ 
                      backgroundColor: selectedAd.buttonColor || '#FFFFFF',
                      color: selectedAd.backgroundColor || '#EC4E20'
                    }}
                  >
                    {selectedAd.buttonText}
                    <ExternalLink className="h-4 w-4 mr-2" />
                  </button>
                )}
              </div>
              {selectedAd.imageUrl && (
                <div className="flex-shrink-0 ml-4">
                  <img 
                    src={selectedAd.imageUrl} 
                    alt={selectedAd.title}
                    className="w-20 h-20 md:w-24 md:h-24 object-cover rounded-lg transition-transform duration-300 group-hover:scale-110"
                  />
                </div>
              )}
            </div>
            
            {/* Subtle animation effect */}
            <div className="absolute top-0 left-0 w-full h-1 bg-white opacity-20 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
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

    case 'background':
      return (
        <div 
          className={`fixed inset-0 z-0 ${className}`}
          style={{
            background: selectedAd.gradientStart && selectedAd.gradientEnd 
              ? `linear-gradient(135deg, ${selectedAd.gradientStart}, ${selectedAd.gradientEnd})`
              : selectedAd.backgroundColor || '#EC4E20',
            opacity: 0.05
          }}
        >
          {selectedAd.imageUrl && (
            <img 
              src={selectedAd.imageUrl} 
              alt=""
              className="w-full h-full object-cover opacity-10"
            />
          )}
          
          {/* Floating ad card */}
          <div 
            className="fixed bottom-4 left-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 max-w-sm cursor-pointer group transition-all duration-300 hover:shadow-xl z-50"
            onClick={handleAdClick}
          >
            <div className="flex items-center space-x-3 space-x-reverse">
              {selectedAd.imageUrl && (
                <img 
                  src={selectedAd.imageUrl} 
                  alt={selectedAd.title}
                  className="w-12 h-12 object-cover rounded-lg"
                />
              )}
              <div className="flex-1">
                <h4 className="font-bold text-gray-900 dark:text-white text-sm mb-1">
                  {selectedAd.title}
                </h4>
                <p className="text-xs text-gray-600 dark:text-gray-300 mb-2">
                  إعلان
                </p>
                {selectedAd.buttonText && (
                  <button 
                    className="text-xs px-2 py-1 rounded font-semibold transition-colors duration-300"
                    style={{ 
                      backgroundColor: selectedAd.backgroundColor || '#EC4E20',
                      color: selectedAd.textColor || '#FFFFFF'
                    }}
                  >
                    {selectedAd.buttonText}
                  </button>
                )}
              </div>
            </div>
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