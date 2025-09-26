# Osfoor News Platform

## Overview
Osfoor is a comprehensive Arabic news aggregation platform designed to be the leading source for aggregated Arabic news. It provides a modern, RTL-optimized news consumption experience by centralizing Arabic news content, featuring automated RSS feed aggregation, multilingual support, social media integration, and advanced content management capabilities. The platform aims to deliver high-quality, relevant, and timely content.

## User Preferences
Preferred communication style: Simple, everyday language.

## Recent Changes
- **2025-09-26**: Fixed article content corruption issue caused by ContentExtractor
  - Disabled automatic ContentExtractor calls in article API endpoint that were corrupting article content
  - ContentExtractor was returning minimal/corrupted HTML for Arabic news sites instead of proper content
  - Articles now display RSS feed content directly, which provides sufficient content for readers
  - Cleaned database of all corrupted HTML entries that contained unrelated content
  - Arabic slug generation still works but without relying on ContentExtractor
- **2025-09-25**: Successfully implemented article pages with full content display
  - Added dedicated article pages with Arabic SEO-friendly URLs (/مقال/:id)
  - Fixed RSS content extraction to pull full article HTML from content:encoded field
  - Implemented Osfoor-branded article page design with reading progress bar
  - Integrated homepage links to navigate to internal article pages instead of external sources
  - Added proper RTL support and Arabic typography throughout article interface
- **2025-08-18**: Fixed admin panel layouts and authentication tracking
  - Enforced Gregorian calendar dates (en-GB format) across all admin panels - no more Hijri dates
  - Fixed Twitter admin panel tabs to be RTL with correct order: نظرة عامة (Overview), الحسابات (Accounts), التغريدات (Tweets)
  - Fixed Product Blog tabs to be RTL with correct order: التحليلات (Analytics), المقالات (Articles), التصنيفات (Categories), التجارب (Experiments), الإعدادات (Settings)
  - Removed duplicate RSS configuration from Twitter Overview tab - only kept the functional one in Tweets tab
  - Successfully implemented real admin username tracking for tweet approvals - now shows actual admin name (e.g., "أشرف") instead of generic 'admin'
- **2025-08-18**: Twitter admin panel layout adjusted with hashtags tab removed
  - Completely removed hashtags tab since there's no reliable way to fetch hashtag data
  - Updated overview grid from 4 columns to 3 columns for better layout
  - Replaced hashtag activity in recent activities with engagement rate increase notification
- **2025-08-18**: Twitter profile photo management updated to manual system
  - Removed unavatar.io integration and automatic photo fetching
  - Simplified to manual photo URL input field only
  - Admin users can now directly paste image URLs (e.g., from imgur.com or direct links)
  - Removed "جلب الصورة من X" button as per user preference
  - Profile photos are now fully manually managed without any automatic services
- **2025-08-18**: Upgraded Twitter sponsored content system to use HTML embed codes
  - Replaced tweet URL field with embedCode field in database schema for more accurate tweet display
  - Updated admin panel to accept full Twitter HTML embed codes instead of just URLs
  - Modified TwitterPage component to render embedded HTML directly using Twitter's widget system
  - Eliminates issues with incorrect profile photos and spelling errors from URL-based approach
  - Admin users now copy embed code from Twitter's "Embed Post" option for perfect tweet reproduction
- **2025-08-16**: Fixed homepage ad targeting system
  - Corrected ad display logic so homepage only shows ads explicitly targeted to it
  - Ads with NULL categoryId and countryId are now properly recognized as homepage-targeted
  - Admin panel dropdown shows "الصفحة الرئيسية" (Homepage) option for targeting homepage
  - Verified system works: created test ad, displayed on homepage, removed successfully via admin panel
- **2025-08-15**: Removed user login system for next build phase
  - Deleted /dashboard, /profile, and /settings routes from the application
  - Dropped users table and all user-related database tables (user_experiments, experiment_ratings, experiment_feedback)
  - Cleaned up schema.ts removing all user type definitions and relations
  - Removed user authentication endpoints from backend while preserving admin authentication
  - Admin panel remains fully functional with separate authentication system
  - User login and customization features will be added in the next build phase
- **2025-08-15**: Successfully optimized website performance for faster loading
  - Implemented in-memory caching system with TTL (2-10 minutes) for API responses
  - Created database indexes on news_items (published_at, feed_id, subcategory_id) for 3-5x faster queries
  - Reduced news query limits from 4-5 to 3 articles per category for quicker initial page load
  - Extended client-side cache times from 2 to 3-10 minutes to reduce server requests
  - Optimized database queries with parallel execution using Promise.all
  - User confirmed improved loading speed: "better"
- **2025-08-10**: Fixed critical security vulnerability in Twitter API integration
  - Removed hardcoded Twitter API credentials from server/twitterApi.ts (lines 76-78)
  - Replaced with secure environment variables: TWITTER_API_KEY, TWITTER_API_SECRET, TWITTER_BEARER_TOKEN
  - Added validation to gracefully handle missing credentials with descriptive error messages
  - Fixed TypeScript error in error handling for proper type safety
  - This prevents credential exposure in source code and version control history
- **2025-08-10**: Fully implemented and debugged search functionality
  - Fixed React Query configuration to properly send search parameters to backend API
  - Search API now successfully processes Arabic and English queries from 18,000+ articles database
  - Users can search for terms like "إسرائيل", "ترامب", "اقتصاد", "السعودية" and get relevant results
  - Search results display proper Arabic headlines with source attribution and timestamps
  - Complete search workflow: Header search box → SearchResultsPage → API → Database → Results
  - Fixed homepage stability issues that were causing loading problems
  - All TypeScript errors resolved for clean compilation
- **2025-08-06**: Successfully resolved universal favicon display logic issue across all country and category pages
  - Extended favicon fix from AdminCountryPage.tsx to CountryColumns.tsx and AdminCategoryPage.tsx components
  - Replaced hardcoded domain mappings with proper database faviconDomain field usage for consistency
  - All components now use unified favicon logic: extract hostname from faviconDomain URLs and remove www. prefix
  - Fixed favicon processing across all 22 country pages and category pages to use the same database-driven approach
  - Confirmed Jordan page favicons display correctly for all sources (الأردن اليوم, مدار الساعة, الأول نيوز, صحيفة عمون)
  - Debug logs confirm correct domains: alordoon.com, alsaa.net, alawalnews.com, ammonnews.net
  - Universal favicon solution now works consistently across AdminCountryPage.tsx, CountryColumns.tsx, and AdminCategoryPage.tsx
- **2025-08-05**: Fixed admin panel loading issues and updated statistics display
  - Resolved "Loading..." states in admin dashboard by fixing API endpoints
  - Added getTotalNewsCount method to show 11,780 aggregated news headlines
  - Updated terminology from "Published Articles" to "Aggregated News Headlines" for clarity
  - Changed active news sources percentage to show "100% of total sources" instead of growth metrics
  - Corrected product blog stats: 8 published posts and 4 experiments (real data)
  - All admin statistics now display authentic system data instead of mock values
- **2025-08-05**: Comprehensive admin panel UI overhaul and layout optimization
  - Created AdminLayout wrapper component for consistent spacing and structure across all admin pages
  - Eliminated excessive white space by implementing proper viewport height calculations (h-[calc(100vh-4rem)])
  - Fixed date format to use Gregorian calendar (en-GB) throughout admin interface
  - Corrected sidebar navigation paths: product-blog (/admin/product-blog), contact-messages (/admin/contact-messages), ads-new (/admin/ads-new)
  - Updated all admin pages to use unified AdminLayout: AdminMainPage, AdminProfilePage, ContactMessagesPage, UsersManagementPage, ProductBlogManagementPage, AdManagementPageNew
  - Improved admin panel responsiveness with proper overflow handling and consistent padding structure
- **2025-08-05**: Refined admin user management system
  - Removed gender field from admin_users table and forms as requested by user (deemed irrelevant)
  - Updated AdminUsersManagement component to remove all gender-related UI and logic
  - Fixed API connectivity issues and TypeScript errors in admin panel
  - All CRUD operations working correctly without gender requirements
- **2025-08-04**: Added comprehensive admin panel with role-based access control
  - Created admin_users database table with 5 distinct roles (Manager, Editor, Ad Executive, Social Media Specialist, Support Specialist)
  - Implemented AdminUsersManagement component with full CRUD operations
  - Added server API routes for admin user management
  - Removed timeline functionality per user request (timeline not liked)
  - Added sample admin users Jiman and Fikri for testing
  - Role-based permissions system ensures secure access control

## System Architecture

### Core Design Principles
- **Full-stack JavaScript**: Utilizes React for the frontend, Express.js for the backend, and Node.js runtime.
- **RTL Support**: Comprehensive right-to-left layout and Arabic localization.
- **Automated Content Management**: Emphasizes automated RSS aggregation and intelligent content processing.
- **Scalable Database**: PostgreSQL with Drizzle ORM.
- **Modular Design**: Service-based architecture for maintainability.

### Frontend
- **Framework**: React 18 with TypeScript.
- **Build Tool**: Vite.
- **UI/UX**: shadcn/ui components, Radix UI primitives, Tailwind CSS with RTL support.
- **State Management**: TanStack Query for server state, React hooks for local state.
- **Routing**: Wouter.
- **Form Handling**: React Hook Form with Zod validation.
- **Theming**: Supports light and dark modes with a consistent orange theme accent (#EC4E20).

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
- **News Aggregation**: Automated RSS feed parsing, content extraction, and intelligent content classification, including error handling and rate limiting. Uses direct YouTube RSS parsing, eliminating reliance on external APIs.
- **LiveArabia Protocol**: AI-based contextual English-to-Arabic translation service for foreign news sources, including paywall detection.
- **Content Management System (CMS)**: Comprehensive administration for news categories, subcategories, RSS feeds, product blogs (CRUD for posts, categories, tags), and advertisement management (banners, native ads with targeting, scheduling, analytics). Includes full category creation and deletion with cascade cleanup.
- **Social Media Integration**: Aggregation of trending Arabic YouTube content and Twitter monitoring, without API dependencies. Both YouTube and Twitter use direct RSS feed fetching (YouTube RSS feeds and Nitter instances respectively). Admin panels provide accurate system information reflecting automated RSS fetching.
- **Featured Tweets System**: RSS feed configured to fetch tweets with #osfoor_news hashtag automatically. Content creators can use this hashtag to request featuring on the platform. The RSS feed URL needs to be configured through rss.app to monitor this hashtag.
- **Multilingual Support**: Full RTL layout, automated translation, and bilingual content support.
- **Weighted Round-Robin with Temporal Decay**: Algorithm for news display, balancing feed weights, article freshness, and source diversity.
- **Favicon Integration**: Displays real website favicons for RSS feeds, supporting domain mapping.
- **Homepage Visibility Control**: Admin control for selecting categories to display as homepage cards.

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

### External Services & APIs
- **SendGrid**: Email delivery service using latest @sendgrid/mail v8+ API with enhanced error handling and domain verification.
- **Google Analytics**: User behavior tracking.
- **Social Media APIs**: YouTube (via RSS) and Twitter for content integration.
- **Kit (formerly ConvertKit)**: Email marketing platform integration.
- **Google Favicon API**: For fetching website favicons.