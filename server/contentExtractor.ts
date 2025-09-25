import axios from 'axios';
import * as cheerio from 'cheerio';
import { URL } from 'url';

interface ExtractedContent {
  fullContent: string;
  wordCount: number;
  readingTime: number;
  featuredImage?: string;
  featuredImageCaption?: string;
  cleanedContent: string;
}

// Arabic reading speed: approximately 200 words per minute
const ARABIC_READING_SPEED = 200;

export class ContentExtractor {
  
  /**
   * Extract full article content from a URL
   */
  async extractArticleContent(url: string): Promise<ExtractedContent | null> {
    try {
      console.log(`Extracting content from: ${url}`);
      
      const response = await axios.get(url, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'ar,en;q=0.5',
          'Accept-Encoding': 'gzip, deflate',
          'Connection': 'keep-alive',
        }
      });

      if (response.status !== 200) {
        console.warn(`Failed to fetch content from ${url}: HTTP ${response.status}`);
        return null;
      }

      const $ = cheerio.load(response.data);
      
      // Remove unwanted elements (expanded for Arabic news sites)
      $('script, style, nav, header, footer, .comments, .social-share, .advertisements, .ads, .sidebar, .related-articles, .newsletter, .popup, iframe, .video-player, .twitter-tweet, .instagram-media').remove();
      
      // Try multiple selectors for article content (expanded for Arabic sites)
      const contentSelectors = [
        // Common Arabic news site selectors
        '.article-content',
        '.news-content',
        '.story-body',
        '.article__content',
        '.post__content',
        '.content__body',
        '.news-body',
        '.story-content',
        '.article-text',
        '.text-content',
        
        // RT Arabic specific
        '.article__text',
        '.article__summary',
        
        // Generic selectors
        'article .content',
        'article .entry-content', 
        'article .post-content',
        '.article-body',
        '.post-body',
        '.entry-content',
        '.content',
        'article p',
        '.main-content',
        '[role="main"]',
        '.detail-content',
        '.body-content',
        'main article'
      ];

      let fullContent = '';
      let $contentElement: cheerio.Cheerio<any> | null = null;

      // Try each selector until we find content
      for (const selector of contentSelectors) {
        $contentElement = $(selector);
        if ($contentElement.length > 0 && $contentElement.text().trim().length > 100) {
          fullContent = $contentElement.html() || '';
          break;
        }
      }

      // If no content found with selectors, try to extract from body
      if (!fullContent) {
        // Remove navigation, header, footer elements
        $('nav, header, footer, .nav, .navigation, .menu, .sidebar, .comments').remove();
        
        // Get text from paragraphs
        const paragraphs = $('p').map((_, el) => $(el).text().trim()).get();
        const longParagraphs = paragraphs.filter(p => p.length > 50);
        
        if (longParagraphs.length > 0) {
          fullContent = longParagraphs.map(p => `<p>${p}</p>`).join('\n');
        }
      }

      // Extract featured image
      let featuredImage = '';
      let featuredImageCaption = '';
      
      const imgSelectors = [
        'article img:first',
        '.featured-image img',
        '.article-image img',
        '.post-image img',
        'img[class*="featured"]',
        'meta[property="og:image"]'
      ];

      for (const selector of imgSelectors) {
        const $img = $(selector);
        if ($img.length > 0) {
          if (selector.includes('meta')) {
            featuredImage = $img.attr('content') || '';
          } else {
            featuredImage = $img.attr('src') || $img.attr('data-src') || '';
            featuredImageCaption = $img.attr('alt') || $img.attr('title') || '';
          }
          
          // Convert relative URLs to absolute
          if (featuredImage && !featuredImage.startsWith('http')) {
            try {
              const baseUrl = new URL(url);
              featuredImage = new URL(featuredImage, baseUrl.origin).toString();
            } catch (e) {
              console.warn('Failed to convert relative image URL to absolute:', featuredImage);
            }
          }
          
          if (featuredImage) break;
        }
      }

      if (!fullContent) {
        console.warn(`No content extracted from ${url}`);
        return null;
      }

      // Clean and process content
      const cleanedContent = this.cleanHtmlContent(fullContent);
      const wordCount = this.countWords(cleanedContent);
      const readingTime = Math.max(1, Math.ceil(wordCount / ARABIC_READING_SPEED));

      return {
        fullContent: cleanedContent,
        wordCount,
        readingTime,
        featuredImage: featuredImage || undefined,
        featuredImageCaption: featuredImageCaption || undefined,
        cleanedContent
      };

    } catch (error) {
      console.error(`Error extracting content from ${url}:`, error);
      return null;
    }
  }

  /**
   * Clean HTML content and format for article display
   */
  private cleanHtmlContent(html: string): string {
    const $ = cheerio.load(html);
    
    // Remove attributes that might cause styling issues
    $('*').each((_, element) => {
      const $el = $(element);
      const allowedAttrs = ['href', 'src', 'alt', 'title'];
      
      // Remove all attributes except allowed ones
      const attrs = Object.keys((element as any).attribs || {});
      attrs.forEach(attr => {
        if (!allowedAttrs.includes(attr)) {
          $el.removeAttr(attr);
        }
      });
    });

    // Remove empty elements
    $('p:empty, div:empty, span:empty').remove();
    
    // Convert relative links to external (to preserve context)
    $('a[href]').each((_, el) => {
      const $link = $(el);
      $link.attr('target', '_blank');
      $link.attr('rel', 'noopener noreferrer');
    });

    return $.html();
  }

  /**
   * Count words in Arabic/English text
   */
  private countWords(text: string): number {
    // Remove HTML tags and get plain text
    const plainText = cheerio.load(text).text();
    
    // Count Arabic and English words
    const arabicWords = (plainText.match(/[\u0600-\u06FF]+/g) || []).length;
    const englishWords = (plainText.match(/[a-zA-Z]+/g) || []).length;
    
    return arabicWords + englishWords;
  }

  /**
   * Generate Arabic SEO-friendly slug from title
   */
  generateArabicSlug(title: string): string {
    return title
      .trim()
      // Remove diacritics (tashkeel)
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
      // Replace spaces and special characters with hyphens
      .replace(/[\s\u060C\u061B\u061F\u06D4]+/g, '-')
      // Remove multiple consecutive hyphens
      .replace(/-+/g, '-')
      // Remove leading/trailing hyphens
      .replace(/^-+|-+$/g, '')
      // Limit length for SEO (80 characters max)
      .substring(0, 80)
      // Remove trailing hyphen if created by substring
      .replace(/-+$/, '');
  }

  /**
   * Check if content extraction is likely to succeed for a domain
   */
  isDomainExtractable(url: string): boolean {
    try {
      const domain = new URL(url).hostname.toLowerCase();
      
      // Known problematic domains that require special handling
      const problematicDomains = [
        'facebook.com',
        'twitter.com', 
        'instagram.com',
        'linkedin.com',
        'youtube.com',
        'tiktok.com'
      ];

      return !problematicDomains.some(d => domain.includes(d));
    } catch {
      return false;
    }
  }
}