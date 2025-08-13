# Google News Application Guide for Osfoor

## Prerequisites Checklist ✅

### Technical Requirements (COMPLETED)
- ✅ **Sitemap.xml** - Created and will auto-generate with news articles
- ✅ **Robots.txt** - Added with Google News bot permissions
- ✅ **Meta tags** - Optimized for news content
- ✅ **SSL Certificate** - Site uses HTTPS
- ✅ **Mobile-responsive** - RTL-optimized responsive design
- ✅ **Fast loading** - Vite-optimized build

### Content Requirements
- ✅ **Original content aggregation** - 18,000+ articles from 281 RSS feeds
- ✅ **Regular updates** - Automated feed updates every 30 minutes
- ✅ **Multiple authors** - Content from 281 different news sources
- ✅ **Clear dates** - All articles have publication timestamps
- ✅ **Contact information** - Contact page available at /contact

## Step-by-Step Application Process

### Step 1: Create Google Publisher Center Account
1. Go to: https://publishercenter.google.com
2. Sign in with your Google account (use business email)
3. Click "Add publication"

### Step 2: Enter Publication Details
Fill in the following information:

**Publication Name:** عصفور - Osfoor
**Publication URL:** https://osfoor.news
**Primary Language:** Arabic (ar)
**Country:** Select all 22 Arab countries you cover
**Time Zone:** UTC+3 (Arabia Standard Time)

### Step 3: Content Settings
**Content Type:** News Aggregator
**Categories:** 
- Politics (سياسة)
- Business (أعمال)
- Sports (رياضة)
- Technology (تكنولوجيا)
- Culture (ثقافة)
- Health (صحة)
- Science (علوم)

### Step 4: RSS Feeds
Add your main RSS feed URLs:
- Main feed: https://osfoor.news/rss.xml (you'll need to create this)
- Category feeds: https://osfoor.news/rss/politics.xml, etc.

### Step 5: Verification
Google will verify:
1. Site ownership (via Google Search Console)
2. Content quality
3. Publishing frequency
4. Editorial guidelines compliance

### Step 6: Content Policies Compliance
Ensure compliance with:
- ✅ No misleading content
- ✅ Attribution to original sources
- ✅ Clear timestamps
- ✅ Author information (source attribution)
- ✅ Transparent corrections policy

## Required Actions Before Applying

### 1. Create RSS Feed Endpoint
Add this to your server routes to generate RSS feeds:

```typescript
// Add to server/routes.ts
app.get('/rss.xml', async (req, res) => {
  const rss = await generateRSSFeed();
  res.set('Content-Type', 'application/rss+xml');
  res.send(rss);
});
```

### 2. Add News Sitemap Tags
Update sitemap generator to include Google News tags:
- `<news:news>` wrapper
- `<news:publication>` with name and language
- `<news:publication_date>` 
- `<news:title>`

### 3. Implement Structured Data
Add NewsArticle schema to article pages:
```json
{
  "@context": "https://schema.org",
  "@type": "NewsArticle",
  "headline": "Article Title",
  "datePublished": "2025-01-10T12:00:00Z",
  "author": {
    "@type": "Organization",
    "name": "Source Name"
  }
}
```

### 4. Create Editorial Guidelines Page
Add a page at `/editorial-guidelines` explaining:
- How you select sources
- Fact-checking process
- Corrections policy
- Contact for editorial matters

## Application Timeline

### Week 1: Preparation
- ✅ Technical setup (sitemap, robots.txt, meta tags)
- [ ] Create RSS feeds
- [ ] Add structured data
- [ ] Create editorial guidelines

### Week 2: Application
- [ ] Submit to Google Publisher Center
- [ ] Complete verification process
- [ ] Respond to any feedback

### Week 3-4: Review Period
- Google reviews application (7-14 days typical)
- May request additional information
- Make any required adjustments

## Tips for Approval

1. **Quality over Quantity**
   - Focus on high-quality, original aggregation
   - Ensure proper attribution to all sources

2. **Technical Excellence**
   - Fast page load times (under 3 seconds)
   - No broken links
   - Mobile-friendly design

3. **Content Freshness**
   - Update content multiple times daily ✅
   - Show clear timestamps ✅
   - Remove outdated content

4. **Transparency**
   - Clear "About Us" section
   - Contact information readily available
   - Source attribution on all articles

5. **User Experience**
   - Easy navigation ✅
   - Search functionality ✅
   - Category organization ✅

## Post-Approval Actions

Once approved:
1. Monitor Google Publisher Center dashboard
2. Track performance in Google Analytics
3. Maintain content quality standards
4. Regularly update sitemap
5. Monitor for policy compliance

## Useful Links

- Google Publisher Center: https://publishercenter.google.com
- Google News policies: https://support.google.com/news/publisher-center/answer/9606710
- Technical guidelines: https://developers.google.com/search/docs/appearance/google-news
- Sitemap guidelines: https://support.google.com/news/publisher-center/answer/9606710

## Support Contacts

For Google News support:
- Publisher Center Help: https://support.google.com/news/publisher-center
- Community Forum: https://support.google.com/news/community

---

**Note:** The approval process typically takes 2-4 weeks. Ensure all technical requirements are met before applying to avoid delays.