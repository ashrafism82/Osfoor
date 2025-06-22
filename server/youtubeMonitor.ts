/**
 * YouTube API Monitor - Health Check and Diagnostics
 * Use this to test YouTube API functionality and cache behavior
 */

import { youtubeService } from './youtubeService';

interface YouTubeHealthCheck {
  timestamp: string;
  apiKeyConfigured: boolean;
  cacheStatus: {
    hasCache: boolean;
    cacheSize: number;
    lastCacheTime?: string;
  };
  apiTest: {
    success: boolean;
    videosReturned: number;
    channelsReturned: number;
    error?: string;
    quotaExceeded?: boolean;
  };
  homepageIntegration: {
    endpointWorking: boolean;
    dataAvailable: boolean;
  };
}

class YouTubeMonitor {
  
  /**
   * Comprehensive health check for YouTube functionality
   */
  async performHealthCheck(): Promise<YouTubeHealthCheck> {
    const timestamp = new Date().toISOString();
    
    // Check API key configuration
    const apiKeyConfigured = !!process.env.YOUTUBE_API_KEY;
    
    // Check cache status
    const cacheStatus = this.getCacheStatus();
    
    // Test API functionality
    const apiTest = await this.testAPI();
    
    // Test homepage integration
    const homepageIntegration = await this.testHomepageIntegration();
    
    return {
      timestamp,
      apiKeyConfigured,
      cacheStatus,
      apiTest,
      homepageIntegration
    };
  }
  
  /**
   * Get current cache status
   */
  private getCacheStatus() {
    // Access private cache through reflection (for monitoring purposes)
    const cache = (youtubeService as any).cache;
    
    return {
      hasCache: cache.size > 0,
      cacheSize: cache.size,
      lastCacheTime: cache.size > 0 ? 'Cache contains data' : undefined
    };
  }
  
  /**
   * Test YouTube API functionality
   */
  private async testAPI() {
    try {
      console.log('Testing YouTube API functionality...');
      
      // Test trending videos
      const videos = await youtubeService.getTrendingVideos(5);
      const channels = await youtubeService.getTrendingChannels(3);
      
      return {
        success: true,
        videosReturned: videos.length,
        channelsReturned: channels.length,
        quotaExceeded: false
      };
      
    } catch (error: any) {
      const isQuotaError = error.message?.includes('quota') || 
                          error.message?.includes('403');
      
      return {
        success: false,
        videosReturned: 0,
        channelsReturned: 0,
        error: error.message,
        quotaExceeded: isQuotaError
      };
    }
  }
  
  /**
   * Test homepage integration endpoint
   */
  private async testHomepageIntegration() {
    try {
      // Simulate the homepage API call
      const videos = await youtubeService.getTrendingVideos(12);
      
      return {
        endpointWorking: true,
        dataAvailable: videos.length > 0
      };
      
    } catch (error) {
      return {
        endpointWorking: false,
        dataAvailable: false
      };
    }
  }
  
  /**
   * Generate a detailed report
   */
  async generateReport(): Promise<string> {
    const healthCheck = await this.performHealthCheck();
    
    let report = `YouTube API Health Check Report\n`;
    report += `Generated: ${healthCheck.timestamp}\n\n`;
    
    // API Configuration
    report += `API Configuration:\n`;
    report += `- API Key Configured: ${healthCheck.apiKeyConfigured ? 'Yes' : 'No'}\n\n`;
    
    // Cache Status
    report += `Cache Status:\n`;
    report += `- Has Cache: ${healthCheck.cacheStatus.hasCache ? 'Yes' : 'No'}\n`;
    report += `- Cache Size: ${healthCheck.cacheStatus.cacheSize} entries\n`;
    report += `- Cache Duration: 3 hours (180 minutes)\n\n`;
    
    // API Test Results
    report += `API Test Results:\n`;
    report += `- Success: ${healthCheck.apiTest.success ? 'Yes' : 'No'}\n`;
    report += `- Videos Returned: ${healthCheck.apiTest.videosReturned}\n`;
    report += `- Channels Returned: ${healthCheck.apiTest.channelsReturned}\n`;
    
    if (healthCheck.apiTest.quotaExceeded) {
      report += `- Status: QUOTA EXCEEDED (Expected behavior with 3-hour cache)\n`;
    } else if (healthCheck.apiTest.error) {
      report += `- Error: ${healthCheck.apiTest.error}\n`;
    } else {
      report += `- Status: Working normally\n`;
    }
    
    // Homepage Integration
    report += `\nHomepage Integration:\n`;
    report += `- Endpoint Working: ${healthCheck.homepageIntegration.endpointWorking ? 'Yes' : 'No'}\n`;
    report += `- Data Available: ${healthCheck.homepageIntegration.dataAvailable ? 'Yes' : 'No'}\n`;
    
    // Recommendations
    report += `\nRecommendations:\n`;
    if (!healthCheck.apiKeyConfigured) {
      report += `- Configure YouTube API key in environment variables\n`;
    }
    if (healthCheck.apiTest.quotaExceeded) {
      report += `- Quota exceeded - cache will serve existing data for 3 hours\n`;
      report += `- This is expected behavior with the new cache duration\n`;
    }
    if (!healthCheck.homepageIntegration.dataAvailable) {
      report += `- No YouTube data available for homepage display\n`;
      report += `- Consider adding featured videos manually or wait for quota reset\n`;
    }
    
    return report;
  }
  
  /**
   * Clear cache to force fresh API calls (use carefully)
   */
  clearCache(): void {
    youtubeService.clearCache();
    console.log('YouTube cache cleared - next request will fetch fresh data');
  }
}

export const youtubeMonitor = new YouTubeMonitor();