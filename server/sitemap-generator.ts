import { db } from './db';
import { categories, subcategories } from '../shared/schema';
import { eq, desc, sql } from 'drizzle-orm';
import fs from 'fs';
import path from 'path';

interface SitemapURL {
  loc: string;
  lastmod?: string;
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: number;
}

export async function generateSitemap() {
  const baseUrl = process.env.SITE_URL || 'https://osfoor.news';
  
  const urls: SitemapURL[] = [];
  
  // Static pages
  const staticPages = [
    { loc: '/', changefreq: 'hourly' as const, priority: 1.0 },
    { loc: '/politics', changefreq: 'hourly' as const, priority: 0.9 },
    { loc: '/sports', changefreq: 'hourly' as const, priority: 0.9 },
    { loc: '/technology', changefreq: 'hourly' as const, priority: 0.9 },
    { loc: '/business', changefreq: 'hourly' as const, priority: 0.9 },
    { loc: '/culture', changefreq: 'hourly' as const, priority: 0.9 },
    { loc: '/health', changefreq: 'hourly' as const, priority: 0.9 },
    { loc: '/science', changefreq: 'daily' as const, priority: 0.8 },
    { loc: '/religion', changefreq: 'daily' as const, priority: 0.8 },
    { loc: '/youtube', changefreq: 'hourly' as const, priority: 0.8 },
    { loc: '/twitter', changefreq: 'hourly' as const, priority: 0.8 },
    { loc: '/contact', changefreq: 'monthly' as const, priority: 0.5 },
    { loc: '/privacy', changefreq: 'monthly' as const, priority: 0.3 },
    { loc: '/terms', changefreq: 'monthly' as const, priority: 0.3 },
    { loc: '/blog', changefreq: 'daily' as const, priority: 0.7 },
    { loc: '/experiments', changefreq: 'weekly' as const, priority: 0.6 },
  ];
  
  // Add static pages
  staticPages.forEach(page => {
    urls.push({
      loc: `${baseUrl}${page.loc}`,
      changefreq: page.changefreq,
      priority: page.priority,
      lastmod: new Date().toISOString().split('T')[0]
    });
  });
  
  // Country pages
  const countryPages = [
    'saudi-arabia', 'uae', 'qatar', 'kuwait', 'bahrain', 'oman', 'yemen',
    'syria', 'lebanon', 'jordan', 'palestine', 'iraq',
    'egypt', 'libya', 'tunisia', 'algeria', 'morocco', 'sudan', 
    'somalia', 'djibouti', 'mauritania', 'comoros'
  ];
  
  countryPages.forEach(country => {
    urls.push({
      loc: `${baseUrl}/countries/${country}`,
      changefreq: 'hourly',
      priority: 0.85,
      lastmod: new Date().toISOString().split('T')[0]
    });
  });
  
  try {
    // Get categories and subcategories from database
    const categoriesData = await db.select().from(categories).where(eq(categories.isActive, true));
    const subcategoriesData = await db.select().from(subcategories).where(eq(subcategories.isActive, true));
    
    // Add category pages
    for (const category of categoriesData) {
      const slug = category.slug || category.name.toLowerCase().replace(/\s+/g, '-');
      urls.push({
        loc: `${baseUrl}/category/${slug}`,
        changefreq: 'hourly',
        priority: 0.8,
        lastmod: new Date().toISOString().split('T')[0]
      });
    }
    
    // Add subcategory pages
    for (const subcategory of subcategoriesData) {
      const slug = subcategory.slug || subcategory.name.toLowerCase().replace(/\s+/g, '-');
      urls.push({
        loc: `${baseUrl}/subcategory/${slug}`,
        changefreq: 'hourly',
        priority: 0.7,
        lastmod: new Date().toISOString().split('T')[0]
      });
    }
    
    // Note: News articles can be added here once the news table is available
    // For now, the sitemap includes static pages, categories, and countries
    
  } catch (error) {
    console.error('Error fetching dynamic content for sitemap:', error);
  }
  
  // Generate XML
  const xml = generateXML(urls);
  
  // Save sitemap
  const sitemapPath = path.join(process.cwd(), 'client', 'public', 'sitemap.xml');
  fs.writeFileSync(sitemapPath, xml);
  
  // Generate sitemap index if needed (for multiple sitemaps)
  if (urls.length > 50000) {
    generateSitemapIndex(urls, baseUrl);
  }
  
  console.log(`Sitemap generated successfully with ${urls.length} URLs`);
  return xml;
}

function generateXML(urls: SitemapURL[]): string {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map(url => `  <url>
    <loc>${url.loc}</loc>
    ${url.lastmod ? `<lastmod>${url.lastmod}</lastmod>` : ''}
    ${url.changefreq ? `<changefreq>${url.changefreq}</changefreq>` : ''}
    ${url.priority !== undefined ? `<priority>${url.priority}</priority>` : ''}
  </url>`).join('\n')}
</urlset>`;
  return xml;
}

function generateSitemapIndex(urls: SitemapURL[], baseUrl: string) {
  // Split URLs into multiple sitemaps (50k URLs per sitemap max)
  const sitemapsCount = Math.ceil(urls.length / 50000);
  
  for (let i = 0; i < sitemapsCount; i++) {
    const start = i * 50000;
    const end = Math.min((i + 1) * 50000, urls.length);
    const sitemapUrls = urls.slice(start, end);
    
    const xml = generateXML(sitemapUrls);
    const sitemapPath = path.join(process.cwd(), 'client', 'public', `sitemap-${i + 1}.xml`);
    fs.writeFileSync(sitemapPath, xml);
  }
  
  // Generate sitemap index
  const indexXml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Array.from({ length: sitemapsCount }, (_, i) => `  <sitemap>
    <loc>${baseUrl}/sitemap-${i + 1}.xml</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
  </sitemap>`).join('\n')}
</sitemapindex>`;
  
  const indexPath = path.join(process.cwd(), 'client', 'public', 'sitemap.xml');
  fs.writeFileSync(indexPath, indexXml);
}

// Generate sitemap on server start and every 6 hours
export function initSitemapGeneration() {
  // Generate immediately
  generateSitemap().catch(console.error);
  
  // Regenerate every 6 hours
  setInterval(() => {
    generateSitemap().catch(console.error);
  }, 6 * 60 * 60 * 1000);
}