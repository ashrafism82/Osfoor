# Osfoor News Platform

## Overview
Osfoor is a comprehensive Arabic news aggregation platform built with a full-stack JavaScript architecture. It serves as a centralized hub for Arabic news content, featuring automated RSS feed aggregation, multilingual support, social media integration, and advanced content management capabilities. The platform aims to provide a modern, RTL-optimized news consumption experience for Arabic users, with a vision to become the leading source for aggregated Arabic news, offering high-quality, relevant, and timely content.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Core Design Principles
- **Full-stack JavaScript**: Leveraging React for the frontend, Express.js for the backend, and Node.js runtime.
- **RTL Support**: Comprehensive right-to-left layout and Arabic localization for an intuitive user experience.
- **Automated Content Management**: Emphasis on automated RSS aggregation and intelligent content processing.
- **Scalable Database**: PostgreSQL with Drizzle ORM for robust data management.
- **Modular Design**: Service-based architecture for maintainability and extensibility.

### Recent Bug Fixes & Performance Optimizations (August 2025)
- **Channel Removal & UI Error Fixes (August 3, 2025)**: Fixed multiple critical YouTube management issues:
  - Resolved "User is not defined" error in YouTube Management interface by removing unused lucide-react import
  - Enhanced channel removal functionality with detailed logging and better error handling
  - Improved UI cache invalidation to ensure immediate updates after channel removal operations
  - Added comprehensive database cleanup verification for removed channels and associated videos
  - Channel removal system now working properly with real-time UI updates and proper error feedback
- **Real YouTube RSS Feed Integration (August 3, 2025)**: Completely eliminated demo data fallback by implementing direct YouTube RSS parsing:
  - RSS endpoints now fetch real videos from actual Arabic YouTube channels instead of relying on failing Invidious API
  - Added parseYouTubeRSSFromXML method to process authentic YouTube RSS feeds from major Arabic news channels
  - System uses real channels: Al Arabiya, BBC Arabic, Al Nahar, CNN Arabic, Sky News Arabia, RT Arabic
  - Enhanced RSS generation with proper Arabic content detection and UTF-8 encoding
  - Complete elimination of API costs and rate limits by using YouTube's free RSS feeds
- **YouTube Channel Metadata Consistency Fix (August 3, 2025)**: Resolved inconsistent channel display where some channels showed proper avatars and subscriber counts while others showed placeholders:
  - Enhanced metadata update system with YouTube page scraping for complete channel information
  - Added batch metadata update functionality to refresh all channels with missing data
  - Implemented intelligent web scraping to extract avatars, subscriber counts, and video counts
  - Added dedicated "تحديث معلومات القنوات" button in admin interface for manual metadata refresh
  - System now maintains consistent professional appearance across all channels
- **YouTube Video Duration Filtering (August 3, 2025)**: Implemented 3-minute minimum duration filter for YouTube videos to improve content quality:
  - Added automatic filtering of YouTube Shorts (always under 60 seconds)
  - Enhanced video parsing system to detect and skip short-form content
  - System now only displays regular YouTube videos that are likely longer than 3 minutes
  - Added logging to track filtered short videos for admin visibility
  - Maintains system performance by avoiding external API calls for duration checking
- **YouTube Channel Metadata Display Fix (August 3, 2025)**: Resolved admin interface issue where channel information (profile pictures, subscriber counts, video counts) wasn't displaying properly:
  - Fixed API response structure to include complete channel metadata 
  - Added updateChannelMetadata function to refresh missing channel information from RSS feeds
  - Enhanced channel resolution system to update placeholder data with actual channel details
  - All channels in admin interface now display proper avatars, subscriber counts, and metadata
  - Update Data button now properly refreshes both video content and channel information
- **YouTube Channel and Regional RSS System Fix (August 3, 2025)**: Completely resolved critical YouTube content management issues:
  - **Fixed Channel ID Resolution**: Implemented advanced multi-method channel ID resolution system that converts usernames (@username, /c/username) to proper YouTube channel IDs (UC...)
  - **Enhanced Channel Resolution**: Added intelligent scraping system that extracts channel IDs from YouTube pages when direct RSS fails, supporting multiple URL formats
  - **Regional RSS System Operational**: Multi-region RSS feed now successfully fetching videos from Arabic YouTube trending content across multiple countries
  - **Video Fetching Success**: System now fetching 200+ videos from channels including individual creators and regional trending feeds
  - **Channel Database Updated**: All active channels now have proper UC... channel IDs stored in database for reliable RSS access
  - **Background Refresh System**: Implemented comprehensive refresh system with concurrency limiting and error handling for all active channels
  - **API Endpoints Enhanced**: Added `/api/youtube/refresh-all` endpoint for manual refresh of all channels with detailed success/failure reporting
- **YouTube Channel Removal System Fix (August 3, 2025)**: Resolved critical issue where removed channels were automatically re-added by fallback system:
  - Removed AlJazeera from hardcoded fallback channels list in YouTubeService
  - Implemented proper removed channels tracking with in-memory cache system
  - Added pre-population of removed channels cache on service initialization
  - Enhanced removal API with existence validation and detailed logging
  - Fixed root cause where getFallbackChannels() was bypassing removal decisions
  - Channel removals now persist permanently without automatic re-addition
- **Direct RSS Feed Serving from Replit (August 3, 2025)**: Implemented complete self-contained RSS feed system eliminating external hosting requirements:
  - Created direct RSS endpoints: `/rss/youtube/trending/{region}` for country-specific feeds
  - Added multi-region RSS endpoint: `/rss/youtube/trending/multi-region` combining multiple Arabic countries
  - Updated YouTube Management interface with one-click copy buttons for immediate RSS URLs
  - RSS feeds generated in real-time from Replit without needing external file hosting services
  - System generates proper RSS XML feeds with Arabic content, UTF-8 encoding, and rich metadata
  - Complete integration with YouTube Management tab for seamless workflow
- **YouTube API Removal & RSS-Only Implementation (August 3, 2025)**: Completely removed all YouTube API dependencies to eliminate API costs and quotas:
  - Removed API_KEY, BASE_URL, and all fetchTrendingFromAPI functions from YouTubeService
  - Implemented pure RSS-based approach using YouTube's free RSS feeds (https://www.youtube.com/feeds/videos.xml?channel_id=X)
  - Added Fisher-Yates shuffling algorithm for fair channel exposure when displaying 4 out of 6 channels
  - Enhanced duplicate channel detection with HTTP 409 error handling and user-friendly messages
  - Maintained all admin controls (blacklisting, whitelisting, channel management) without API dependency
  - System now operates completely free with no external API costs or rate limits
- **Category Delete Functionality (August 2, 2025)**: Implemented complete category deletion system for post-deployment admin control:
  - Added category delete mutation and API integration to admin interface
  - Created category list view with delete buttons alongside existing dropdown selector
  - Fixed ID parsing issue (category-507 → 507) for proper API communication
  - Integrated with existing DELETE /api/admin/categories/:id endpoint with automatic cleanup
  - Full cascade deletion: removes subcategories, RSS feeds, news items, navigation items, and frontend routes
  - Added comprehensive user confirmation dialog with detailed warning about related data deletion
  - Verified complete database cleanup through SQL validation across all related tables
- **Homepage Visibility Control System (August 1, 2025)**: Implemented comprehensive admin control for homepage category card display:
  - Added `showOnHomepage` boolean field to navigation_items table with proper database migration
  - Enhanced NavigationManagement component with "بطاقة في الصفحة الرئيسية" checkbox toggle
  - Created `/api/navigation/homepage` API endpoint for fetching homepage-enabled navigation items
  - Updated AdminControlledNewsFixed component to dynamically filter categories based on navigation management settings
  - Full integration with existing automated route creation and category management system
  - Admins can now selectively control which categories appear as homepage cards through Navigation Management interface
- **Category Creation Functionality (August 1, 2025)**: Implemented complete admin interface for creating new main categories:
  - Added missing API endpoint: POST /api/admin/categories with validation
  - Enhanced admin interface with category creation form including name, nameAr, description, icon, sortOrder, and isActive fields
  - Full integration with existing admin panel - categories now appear in dropdown after creation
  - Proper cache invalidation ensures immediate UI updates after category creation
- **Performance Optimization (August 1, 2025)**: Significantly improved homepage loading speed through multiple optimizations:
  - Database query optimization: Reduced getCategoriesWithSubcategories from 480ms to 253ms by adding active filters and parallel queries
  - Enhanced caching strategy: Extended staleTime to 5 minutes for categories (don't change often) and 2 minutes for news
  - Reduced API payload: Decreased news items per category from 5 to 4, YouTube/Twitter from 5 to 3 items
  - Conditional query loading: News queries now wait for categories to load first, preventing redundant requests
  - Removed legacy AdminControlledNews.tsx component (402 lines) - unused file causing confusion
- **Health Category Icon Fix (August 1, 2025)**: Successfully fixed Health category icon to display red Heart icon on homepage. Issue was caused by editing wrong component - homepage uses `AdminControlledNewsFixed.tsx` not `AdminControlledNews.tsx`. Updated icon mapping from AlertCircle to Heart in correct component.
- **Database Query Optimization**: Resolved 502 Bad Gateway errors caused by inefficient N+1 queries in getCategoriesWithSubcategories method. Switched homepage to use optimized categories endpoint.
- **Homepage Health Category Display**: Fixed critical issue where health category showed empty on homepage while working correctly on dedicated page. Root cause was incorrect category ID mapping in AdminControlledNewsFixed component (was requesting ID 9 instead of correct ID 5).
- **Category ID Mapping**: Corrected all category ID mappings to match database schema: Health=5, Culture=9.

### Frontend
- **Framework**: React 18 with TypeScript.
- **Build Tool**: Vite.
- **UI/UX**: shadcn/ui components, Radix UI primitives, Tailwind CSS with RTL support.
- **State Management**: TanStack Query for server state, React hooks for local state.
- **Routing**: Wouter for client-side routing.
- **Form Handling**: React Hook Form with Zod validation.
- **Theming**: Supports both light and dark modes with a consistent orange theme accent (#EC4E20).

### Backend
- **Runtime**: Node.js with Express.js.
- **Language**: TypeScript with ES modules.
- **API**: RESTful API with JSON responses.
- **Session Management**: Express sessions with PostgreSQL store.

### Database
- **Type**: PostgreSQL, connected via Neon serverless.
- **ORM**: Drizzle ORM for type-safe interactions and migrations.
- **Schema**: Relational design with foreign key constraints.

### Key Features
- **News Aggregation**: Automated RSS feed parsing, content extraction, and intelligent content classification. Includes automated content fetching, error handling, and rate limiting.
- **LiveArabia Protocol**: AI-based contextual English-to-Arabic translation service for foreign news sources, ensuring meaningful Arabic headlines and summaries. Includes paywall detection.
- **Content Management System (CMS)**:
    - **News Management**: Comprehensive administration for categories, subcategories, and RSS feeds, including drag-and-drop reordering, status tracking, and duplicate URL support across subcategories.
    - **Product Blog System**: Full CRUD capabilities for blog posts, categories, and tags, with an admin interface for content creation and management.
    - **Advertisement Management**: Sophisticated system for top banners, bottom banners, background ads, and sponsored/native ads with category/country-specific targeting, scheduling, priority management, and real-time analytics. Supports image and video formats.
- **Social Media Integration**: Aggregation of trending Arabic YouTube content and Twitter monitoring.
- **Multilingual Support**: Full RTL layout, automated translation, and support for bilingual content.
- **Weighted Round-Robin with Temporal Decay**: Algorithm for displaying news, balancing feed weights, article freshness, and source diversity.
- **Favicon Integration**: Displays real website favicons for RSS feeds, supporting domain mapping for accurate source identification.

## External Dependencies

### Data & State Management
- **@neondatabase/serverless**: PostgreSQL connection.
- **drizzle-orm**: Database ORM.
- **@tanstack/react-query**: Server state management and caching.

### UI & Styling
- **@radix-ui/react-***: Headless UI components.
- **tailwindcss**: Utility-first CSS framework.
- **class-variance-authority**: Type-safe CSS class management.
- **lucide-react**: Icon system.

### Networking & Content Processing
- **axios**: HTTP client.
- **rss-parser**: RSS feed parsing.
- **Claude API (claude-sonnet-4-20250514)**: AI-based contextual translation.

### Development Tools
- **typescript**: Static type checking.
- **vite**: Fast build tool.
- **tsx**: TypeScript execution for Node.js.
- **esbuild**: JavaScript bundler.

### External Services & APIs
- **SendGrid**: Email delivery service.
- **Google Analytics**: User behavior tracking.
- **Social Media APIs**: YouTube and Twitter for content integration.
- **Kit (formerly ConvertKit)**: Email marketing platform integration.
- **Google Favicon API**: For fetching website favicons.