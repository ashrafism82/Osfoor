# How to Add RSS.app Feeds to Osfoor YouTube System

## Method 1: Through Admin Interface (Recommended)

1. Go to Admin Panel → YouTube Management
2. Click "Add Channel" 
3. In the Channel URL field, enter either:
   - Regular YouTube channel: `https://www.youtube.com/channel/UCxxxxxx`
   - RSS.app custom feed: `https://rss.app/feeds/xxxxx.xml`

The system automatically detects RSS.app feeds and stores them properly.

## Method 2: Direct Database (Advanced Users)

If you want to add RSS feeds directly to the database:

```sql
-- Add a channel with custom RSS.app feed
INSERT INTO youtube_channels (
  channel_id, 
  name, 
  name_ar, 
  description, 
  rss_url, 
  status, 
  is_active
) VALUES (
  'custom_rss_001',
  'Al Jazeera Arabic Custom',
  'الجزيرة عربي مخصص',
  'Custom RSS feed from RSS.app with Arabic filter',
  'https://rss.app/feeds/YOUR_CUSTOM_FEED_ID.xml',
  'active',
  true
);
```

## Method 3: RSS.app Setup Guide

### Step 1: Create RSS.app Account
1. Go to https://rss.app
2. Sign up for free account

### Step 2: Create YouTube Channel Feed
1. Click "Create Feed"
2. Select "YouTube Channel"
3. Enter channel URL: `https://www.youtube.com/@AlJazeeraArabic`
4. Add filters:
   - Language: Arabic
   - Keywords: أخبار, سياسة, تقارير
   - Exclude: موسيقى, أغاني

### Step 3: Get Feed URL
RSS.app will generate a URL like:
`https://rss.app/feeds/abc123xyz.xml`

### Step 4: Add to Osfoor
Use Method 1 above to add this URL to your system.

## Current Channel Status

Your system currently has these channels set up with RSS feeds:
- 6 total channels added
- Fair exposure algorithm ensures all channels get equal display time
- System shows 4 channels at a time with shuffling

## Benefits of RSS.app Integration

✅ **Cost-Free**: No YouTube API quotas or costs
✅ **Custom Filtering**: Filter by language, keywords, content type
✅ **Reliable**: No rate limits or API restrictions  
✅ **Real-time**: Fresh content updates automatically
✅ **Arabic Focus**: Filter specifically for Arabic content

## Example RSS.app Feed Configurations

### News Channels
- **Al Jazeera**: Filter for "أخبار, تقارير, سياسة"
- **BBC Arabic**: Filter for "أخبار, BBC"
- **Sky News Arabic**: Filter for "أخبار, تقارير"

### Educational Channels  
- **National Geographic**: Filter for "وثائقي, علوم"
- **TED Arabic**: Filter for "تعليم, محاضرات"

### Technology Channels
- **Tech Arabic**: Filter for "تقنية, تكنولوجيا"