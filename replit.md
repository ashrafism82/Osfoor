# Osfoor News Platform

## Overview
Osfoor is a comprehensive Arabic news aggregation platform designed to be the leading source for aggregated Arabic news. It provides a modern, RTL-optimized news consumption experience by centralizing Arabic news content, featuring automated RSS feed aggregation, multilingual support, social media integration, and advanced content management capabilities. The platform aims to deliver high-quality, relevant, and timely content.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Core Design Principles
- **Full-stack JavaScript**: React frontend, Express.js backend, Node.js runtime.
- **RTL Support**: Comprehensive right-to-left layout and Arabic localization.
- **Automated Content Management**: Automated RSS aggregation and intelligent content processing.
- **Scalable Database**: PostgreSQL with Drizzle ORM.
- **Modular Design**: Service-based architecture for maintainability.

### Frontend
- **Framework**: React 18 with TypeScript.
- **UI/UX**: shadcn/ui components, Radix UI primitives, Tailwind CSS with RTL support.
- **Theming**: Supports light and dark modes with a consistent orange theme accent (#EC4E20).

### Backend
- **Runtime**: Node.js with Express.js.
- **Language**: TypeScript.
- **API**: RESTful API with JSON responses.
- **Session Management**: Express sessions with PostgreSQL store.

### Database
- **Type**: PostgreSQL, connected via Neon serverless.
- **ORM**: Drizzle ORM.

### Key Features
- **News Aggregation**: Automated RSS feed parsing with proactive full-article content extraction using Mozilla Readability technology. Extracts complete article text from source websites, not just RSS summaries. Includes intelligent fallback extraction methods and RSS content when sites block access. Direct YouTube RSS parsing and Nitter instances for Twitter, eliminating reliance on external APIs.
- **Content Extraction**: Proactive extraction runs automatically after RSS feed updates, processing articles in parallel batches. Uses Mozilla Readability (Firefox Reader View technology) with custom post-processing optimized for Arabic content. Properly handles Arabic sites that wrap content in anchor tags and custom elements. Extraction runs in background to maintain fast feed update speeds.
- **LiveArabia Protocol**: AI-based contextual English-to-Arabic translation service for foreign news sources, including paywall detection.
- **Content Management System (CMS)**: Comprehensive administration for news categories, subcategories, RSS feeds, product blogs (CRUD), advertisement management (banners, native ads with targeting, scheduling, analytics), and homepage visibility control.
- **Social Media Integration**: Aggregation of trending Arabic YouTube content and Twitter monitoring via direct RSS feeds. Featured Tweets system uses an RSS feed configured to fetch tweets with a specific hashtag.
- **Multilingual Support**: Full RTL layout, automated translation, and bilingual content support.
- **Weighted Round-Robin with Temporal Decay**: Algorithm for news display, balancing feed weights, article freshness, and source diversity.
- **Favicon Integration**: Displays real website favicons for RSS feeds, supporting domain mapping.
- **Admin Panel**: Role-based access control, comprehensive UI overhaul, and accurate statistics display.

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
- **SendGrid**: Email delivery service.
- **Google Analytics**: User behavior tracking.
- **Social Media APIs**: YouTube (via RSS) and Twitter (via Nitter instances for RSS).
- **Kit (formerly ConvertKit)**: Email marketing platform integration.
- **Google Favicon API**: For fetching website favicons.