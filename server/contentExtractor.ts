import axios from 'axios';
import * as cheerio from 'cheerio';
import { Readability } from '@mozilla/readability';
import { JSDOM } from 'jsdom';
import Mercury from '@postlight/mercury-parser';

// Puppeteer import with optional support
let puppeteer: any;
let isPuppeteerAvailable = false;
try {
  puppeteer = require('puppeteer');
  isPuppeteerAvailable = true;
} catch (e) {
  console.log('⚠️ Puppeteer not available - browser extraction disabled');
}

interface ExtractedContent {
  fullContent: string;
  wordCount: number;
  readingTime: number;
  featuredImage?: string;
  featuredImageCaption?: string;
  cleanedContent: string;
  isFullArticle?: boolean;
  extractionMethod?: 'mercury' | 'readability' | 'puppeteer' | 'fallback' | 'rss';
}

// Arabic reading speed: approximately 200 words per minute
const ARABIC_READING_SPEED = 200;

export class ContentExtractor {

  /**
   * Extract content using Mercury Parser
   * Mercury is better than Readability for many sites
   */
  private async extractWithMercury(url: string): Promise<ExtractedContent | null> {
    try {
      console.log('🔍 Attempting Mercury Parser extraction...');

      const result = await Mercury.parse(url, {
        contentType: 'html',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      });

      if (result && result.content) {
        const cleanContent = this.cleanReadabilityContent(result.content);
        const cleanedText = this.cleanText(cleanContent);
        const wordCount = this.countWords(cleanedText);

        console.log(`✅ Mercury extraction: wordCount=${wordCount}, content length=${cleanContent.length}`);

        // Validate content quality
        if (wordCount < 100 || cleanContent.length < 200) {
          console.log('⚠️ Mercury returned insufficient content');
          return null;
        }

        return {
          fullContent: cleanContent,
          wordCount,
          readingTime: Math.ceil(wordCount / ARABIC_READING_SPEED),
          featuredImage: result.lead_image_url || undefined,
          featuredImageCaption: result.excerpt || undefined,
          cleanedContent: cleanedText,
          isFullArticle: true,
          extractionMethod: 'mercury'
        };
      }

      return null;
    } catch (error: any) {
      console.error('Mercury extraction failed:', error?.message || error);
      return null;
    }
  }

  /**
   * Extract content using Puppeteer (headless browser)
   * This method can handle JavaScript-rendered content
   */
  private async extractWithBrowser(url: string): Promise<ExtractedContent | null> {
    if (!isPuppeteerAvailable) {
      console.log('⚠️ Puppeteer not available, skipping browser extraction');
      return null;
    }

    let browser;
    try {
      console.log('🌐 Attempting browser extraction with Puppeteer...');

      // Launch browser with optimized settings
      browser = await puppeteer.launch({
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--disable-gpu',
          '--window-size=1920x1080',
          '--disable-web-security',
          '--disable-features=IsolateOrigins,site-per-process'
        ],
        executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined
      });

      const page = await browser.newPage();

      // Set user agent and viewport
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
      await page.setViewport({ width: 1920, height: 1080 });

      // Navigate to page with timeout
      await page.goto(url, {
        waitUntil: 'networkidle2',
        timeout: 30000
      });

      // Wait for main content to load
      try {
        await page.waitForSelector('article, .article-body, .article-content, main, [role="main"]', {
          timeout: 5000
        });
      } catch (e) {
        console.log('No specific content selector found, using full page');
      }

      // Get the fully rendered HTML
      const html = await page.content();
      await browser.close();
      browser = null;

      // Use Readability on the rendered HTML
      const dom = new JSDOM(html, { url });
      const reader = new Readability(dom.window.document, {
        debug: false,
        maxElemsToParse: 0,
        nbTopCandidates: 5,
        charThreshold: 100,
        keepClasses: false
      });

      const article = reader.parse();

      if (article && article.content) {
        const cleanContent = this.cleanReadabilityContent(article.content);
        const cleanedText = this.cleanText(cleanContent);
        const wordCount = this.countWords(cleanedText);

        console.log(`✅ Browser extraction: wordCount=${wordCount}, content length=${cleanContent.length}`);

        // Validate content quality
        if (wordCount < 100 || cleanContent.length < 200) {
          console.log('⚠️ Browser extraction returned insufficient content');
          return null;
        }

        return {
          fullContent: cleanContent,
          wordCount,
          readingTime: Math.ceil(wordCount / ARABIC_READING_SPEED),
          featuredImage: article.excerpt || undefined,
          featuredImageCaption: article.excerpt || undefined,
          cleanedContent: cleanedText,
          isFullArticle: true,
          extractionMethod: 'puppeteer'
        };
      }

      return null;
    } catch (error: any) {
      console.error('Browser extraction failed:', error?.message || error);
      return null;
    } finally {
      if (browser) {
        try {
          await browser.close();
        } catch (e) {
          console.error('Error closing browser:', e);
        }
      }
    }
  }

  /**
   * Generate Arabic-friendly URL slug
   */
  public generateArabicSlug(title: string): string {
    return title
      .trim()
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '') // Remove diacritics
      .replace(/[\s\u060C\u061B\u061F\u06D4]+/g, '-') // Replace spaces and punctuation
      .replace(/-+/g, '-') // Remove multiple hyphens
      .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
      .substring(0, 80); // Limit length
  }
  
  /**
   * HYBRID EXTRACTION: Intelligent multi-method content extraction
   * Tries multiple extraction methods in priority order for best results
   *
   * Extraction Chain:
   * 1. Mercury Parser (best balance of quality and speed)
   * 2. Mozilla Readability (good for standard sites)
   * 3. Puppeteer Browser (handles JavaScript-rendered content)
   * 4. Custom Cheerio extraction (site-specific selectors)
   * 5. RSS content fallback (last resort)
   */
  public async extractArticleContent(url: string, existingContent?: string | null): Promise<ExtractedContent> {
    console.log(`\n🔄 Starting HYBRID extraction for: ${url.substring(0, 80)}...`);

    // STEP 1: Try Mercury Parser (best overall quality)
    try {
      const mercuryResult = await this.extractWithMercury(url);
      if (mercuryResult && mercuryResult.wordCount >= 100) {
        console.log(`✅ SUCCESS: Mercury extraction returned ${mercuryResult.wordCount} words`);
        return mercuryResult;
      }
      console.log('⚠️ Mercury extraction insufficient, trying next method...');
    } catch (error: any) {
      console.log('⚠️ Mercury extraction failed:', error?.message);
    }

    // STEP 2: Try Readability (fast, reliable for standard sites)
    try {
      const readabilityResult = await this.extractWithReadability(url);
      if (readabilityResult && readabilityResult.wordCount >= 100) {
        console.log(`✅ SUCCESS: Readability extraction returned ${readabilityResult.wordCount} words`);
        return readabilityResult;
      }
      console.log('⚠️ Readability extraction insufficient, trying next method...');
    } catch (error: any) {
      console.log('⚠️ Readability extraction failed:', error?.message);
    }

    // STEP 3: Try Puppeteer (handles JavaScript-heavy sites)
    if (isPuppeteerAvailable) {
      try {
        const browserResult = await this.extractWithBrowser(url);
        if (browserResult && browserResult.wordCount >= 100) {
          console.log(`✅ SUCCESS: Browser extraction returned ${browserResult.wordCount} words`);
          return browserResult;
        }
        console.log('⚠️ Browser extraction insufficient, trying next method...');
      } catch (error: any) {
        console.log('⚠️ Browser extraction failed:', error?.message);
      }
    } else {
      console.log('⏭️ Skipping browser extraction (Puppeteer not available)');
    }

    // STEP 4: Try custom Cheerio extraction (site-specific selectors)
    try {
      const cheerioResult = await this.extractWithCheerio(url);
      if (cheerioResult && cheerioResult.wordCount >= 50) { // Lower threshold for fallback
        console.log(`✅ SUCCESS: Custom extraction returned ${cheerioResult.wordCount} words`);
        return cheerioResult;
      }
      console.log('⚠️ Custom extraction insufficient, using RSS fallback...');
    } catch (error: any) {
      console.log('⚠️ Custom extraction failed:', error?.message);
    }

    // STEP 5: Final fallback to RSS content
    console.log('⚠️ All extraction methods failed, using RSS content fallback');
    if (existingContent) {
      const wordCount = this.countWords(existingContent);
      return {
        fullContent: existingContent,
        wordCount,
        readingTime: Math.ceil(wordCount / ARABIC_READING_SPEED),
        cleanedContent: this.cleanText(existingContent),
        isFullArticle: false,
        extractionMethod: 'rss'
      };
    }

    return {
      fullContent: '',
      wordCount: 0,
      readingTime: 0,
      cleanedContent: '',
      isFullArticle: false,
      extractionMethod: 'rss'
    };
  }

  /**
   * Extract content using Mozilla Readability
   */
  private async extractWithReadability(url: string): Promise<ExtractedContent | null> {
    try {
      console.log('📖 Attempting Readability extraction...');

      // Use different user agents for different domains
      const userAgent = url.includes('rt.com')
        ? 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.1 Safari/605.1.15'
        : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

      const response = await axios.get(url, {
        headers: {
          'User-Agent': userAgent,
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8',
          'Accept-Language': 'ar,en;q=0.9',
          'Accept-Encoding': 'gzip, deflate, br',
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache',
        },
        timeout: 20000,
        maxRedirects: 5,
      });

      const dom = new JSDOM(response.data, {
        url: url,
        contentType: "text/html",
        includeNodeLocations: false,
        storageQuota: 10000000
      });

      const reader = new Readability(dom.window.document, {
        debug: false,
        maxElemsToParse: 0,
        nbTopCandidates: 5,
        charThreshold: 100,
        keepClasses: false,
        disableJSONLD: false
      });

      const article = reader.parse();

      if (article && article.content) {
        const cleanContent = this.cleanReadabilityContent(article.content);
        const cleanedText = this.cleanText(cleanContent);
        const wordCount = this.countWords(cleanedText);

        console.log(`✅ Readability extraction: wordCount=${wordCount}, content length=${cleanContent.length}`);

        if (wordCount < 100 || cleanContent.length < 200) {
          console.log('⚠️ Readability returned insufficient content');
          return null;
        }

        return {
          fullContent: cleanContent,
          wordCount,
          readingTime: Math.ceil(wordCount / ARABIC_READING_SPEED),
          featuredImage: this.extractFeaturedImageFromHTML(article.content),
          featuredImageCaption: article.excerpt || undefined,
          cleanedContent: cleanedText,
          isFullArticle: true,
          extractionMethod: 'readability'
        };
      }

      return null;
    } catch (error: any) {
      if (error.response?.status === 404) {
        console.log(`Article not found (404) at ${url}`);
      }
      console.error('Readability extraction error:', error?.message || error);
      return null;
    }
  }

  /**
   * Extract content using custom Cheerio selectors
   */
  private async extractWithCheerio(url: string): Promise<ExtractedContent | null> {
    try {
      console.log('🔧 Attempting custom Cheerio extraction...');

      const userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

      const response = await axios.get(url, {
        headers: {
          'User-Agent': userAgent,
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8',
          'Accept-Language': 'ar,en;q=0.9',
        },
        timeout: 20000,
        maxRedirects: 5,
      });

      const $ = cheerio.load(response.data);

      // Remove unwanted elements
      this.removeUnwantedElements($);

      // Find the main content using our heuristics
      const content = this.findMainContent($);

      if (!content || content.length < 100) {
        return null;
      }

      // Extract featured image
      const featuredImage = this.extractFeaturedImage($);
      const featuredImageCaption = this.extractImageCaption($, featuredImage);

      // Clean and format the content
      const cleanedContent = this.cleanText(content);

      // Calculate metrics
      const wordCount = this.countWords(cleanedContent);
      const readingTime = Math.ceil(wordCount / ARABIC_READING_SPEED);

      console.log(`✅ Custom extraction: content length=${content.length}, wordCount=${wordCount}`);

      return {
        fullContent: content,
        wordCount,
        readingTime,
        featuredImage,
        featuredImageCaption,
        cleanedContent,
        isFullArticle: wordCount > 50,
        extractionMethod: 'fallback'
      };
    } catch (error: any) {
      console.error('Custom Cheerio extraction error:', error?.message || error);
      return null;
    }
  }
  
  /**
   * Clean content extracted by Readability to remove all non-text elements
   * Similar to Mozilla Reader mode
   */
  private cleanReadabilityContent(htmlContent: string): string {
    const $ = cheerio.load(htmlContent);
    
    // Remove all unwanted elements completely
    $('script, style, iframe, embed, object, video, audio, canvas').remove();
    $('form, input, button, select, textarea').remove();
    $('.ad, .ads, .advertisement, [class*="social"]').remove();
    $('[class*="share"], [class*="comment"], [class*="related"]').remove();
    
    // Remove all attributes except for basic structure
    $('*').each((_, elem) => {
      const $elem = $(elem);
      const tagName = (elem as any).tagName?.toLowerCase();
      
      // Keep only essential tags
      if (!['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'blockquote', 'strong', 'em', 'b', 'i', 'br', 'img', 'table', 'thead', 'tbody', 'tr', 'td', 'th'].includes(tagName)) {
        // Unwrap these tags to preserve their text content
        if (['div', 'section', 'article', 'main', 'span', 'a', 'figure', 'figcaption', 'time', 'cite', 'small', 'mark', 'sub', 'sup', 'u'].includes(tagName)) {
          const content = $elem.html();
          if (content) {
            $elem.replaceWith(content);
          }
        } else {
          // For any other unknown tags, unwrap them to preserve text content
          // This is critical for Arabic sites that wrap text in custom tags
          const content = $elem.html();
          if (content && content.trim()) {
            $elem.replaceWith(content);
          } else {
            $elem.remove();
          }
        }
      } else {
        // Remove all attributes from allowed tags
        const attributes = Object.keys((elem as any).attribs || {});
        attributes.forEach(attr => {
          $elem.removeAttr(attr);
        });
      }
    });
    
    // Clean up empty elements
    $('p, h1, h2, h3, h4, h5, h6').each((_, elem) => {
      const $elem = $(elem);
      if ($elem.text().trim().length === 0) {
        $elem.remove();
      }
    });
    
    return $.html();
  }
  
  /**
   * Extract featured image from HTML content
   */
  private extractFeaturedImageFromHTML(htmlContent: string): string | undefined {
    const $ = cheerio.load(htmlContent);
    const img = $('img').first();
    return img.attr('src');
  }
  
  /**
   * Remove elements that are never part of article content
   */
  private removeUnwantedElements($: cheerio.CheerioAPI): void {
    // Remove scripts, styles, and metadata
    $('script, style, noscript, iframe, embed, object').remove();
    
    // Remove common navigation and UI elements
    $('header, nav, footer, aside').remove();
    $('.header, .navigation, .nav, .menu, .footer, .sidebar').remove();
    $('#header, #navigation, #nav, #menu, #footer, #sidebar').remove();
    
    // Remove ads and promotional content
    $('.ad, .ads, .advertisement, .banner, .sponsor, .promo').remove();
    $('[id*="ad"], [class*="ad-"], [id*="banner"]').remove();
    
    // Remove social media and sharing widgets
    $('.social, .share, .sharing, .social-media, .social-share').remove();
    $('.facebook, .twitter, .instagram, .youtube, .whatsapp').remove();
    
    // Remove comments and forms
    $('.comments, .comment-form, #comments, #disqus').remove();
    $('form').remove();
    
    // Remove related articles and recommendations
    $('.related, .recommended, .suggestions, .also-read').remove();
    
    // Remove popups and modals
    $('.popup, .modal, .overlay').remove();
    
    // Remove newsletter signup
    $('.newsletter, .subscribe, .signup').remove();
  }
  
  /**
   * Find main content using Safari Reader-like heuristics
   */
  private findMainContent($: cheerio.CheerioAPI): string {
    let content = '';
    let bestScore = 0;
    let bestElement: any = null;
    
    // Common article content selectors (in priority order)
    const contentSelectors = [
      // AlJazeera specific selectors
      '.wysiwyg-content',  // AlJazeera main content
      '.article-body .wysiwyg',
      '.article__body',
      '.content-body .wysiwyg-content',
      
      // FilGoal (sports) specific
      '.article-body__content',
      '.article__content',
      
      // RT Arabic specific
      '.article__text',
      '.article_text',
      '.article__summary',
      
      // AIT News specific
      '.entry-content',
      '.post-entry',
      '.single-content',
      
      // Technianews specific
      '.td-post-content',
      '.tdb-block-inner',
      '.tdb_single_content',
      
      // General Arabic news selectors
      'main article',
      'article[role="main"]',
      'article',
      '[role="article"]',
      '.article-content',
      '.article-body', 
      '.post-content',
      '.content-body',
      '.story-body',
      '.article-text',
      '[itemprop="articleBody"]', // Schema.org markup
      '.field-name-body', // Drupal sites
      '.entry-content-wrapper',
      'main',
      '[role="main"]',
      '#main-content',
      '.main-content',
      '.post-body',
      '.news-content',
      '.detail-content', // Common in Arabic news sites
      '.news-body',
      '.news-details',
      '.article-details'
    ];
    
    // Try known content selectors first
    for (const selector of contentSelectors) {
      const element = $(selector).first();
      if (element.length > 0) {
        const text = element.text().trim();
        if (text.length > 100) { // Lowered minimum content length for better extraction
          content = element.html() || '';
          break;
        }
      }
    }
    
    // If no content found, use scoring algorithm
    if (!content) {
      // Score all potential content containers
      $('div, section, article').each((_, elem) => {
        const element = $(elem);
        const score = this.calculateContentScore(element, $);
        
        if (score > bestScore) {
          bestScore = score;
          bestElement = element;
        }
      });
      
      if (bestElement && bestElement.length > 0) {
        content = bestElement.html() || '';
      }
    }
    
    // Extract only text paragraphs if we have content
    if (content) {
      const $content = cheerio.load(content);
      let extractedText = '';
      
      // Get all paragraphs, headings, and lists
      $content('p, h1, h2, h3, h4, h5, h6, ul, ol, blockquote').each((_, elem) => {
        const $elem = $content(elem);
        const text = $elem.text().trim();
        
        // Skip very short paragraphs (likely not content)
        if (elem.name === 'p' && text.length < 20) {
          return;
        }
        
        // Add the element's HTML
        extractedText += $elem.prop('outerHTML') + '\n';
      });
      
      return extractedText || content;
    }
    
    return content;
  }
  
  /**
   * Calculate content score for an element (Safari Reader-like scoring)
   */
  private calculateContentScore(element: cheerio.Cheerio<any>, $: cheerio.CheerioAPI): number {
    let score = 0;
    
    // Get text content
    const text = element.text().trim();
    const textLength = text.length;
    
    // Too short or too long
    if (textLength < 200 || textLength > 50000) {
      return 0;
    }
    
    // Base score from text length
    score += Math.min(textLength / 100, 30);
    
    // Count paragraphs
    const paragraphs = element.find('p').length;
    score += paragraphs * 3;
    
    // Bonus for article-like class names
    const className = element.attr('class') || '';
    const id = element.attr('id') || '';
    const classAndId = className + ' ' + id;
    
    if (/article|content|post|story|text|body|entry/i.test(classAndId)) {
      score += 10;
    }
    
    // Penalty for sidebar/nav-like class names  
    if (/sidebar|menu|nav|footer|header|comment|social|share/i.test(classAndId)) {
      score -= 20;
    }
    
    // Check for links ratio (articles have fewer links)
    const links = element.find('a').length;
    const linkDensity = links / (textLength / 100);
    if (linkDensity > 1) {
      score -= linkDensity * 2;
    }
    
    // Bonus for images (articles often have images)
    const images = element.find('img').length;
    if (images > 0 && images < 10) {
      score += images * 2;
    }
    
    return Math.max(0, score);
  }
  
  /**
   * Extract featured image from the page
   */
  private extractFeaturedImage($: cheerio.CheerioAPI): string | undefined {
    // Try Open Graph image first
    let imageUrl = $('meta[property="og:image"]').attr('content');
    
    // Try Twitter Card image
    if (!imageUrl) {
      imageUrl = $('meta[name="twitter:image"]').attr('content');
    }
    
    // Try common article image selectors
    if (!imageUrl) {
      const selectors = [
        'article img',
        '.article-image img',
        '.featured-image img',
        '.post-image img',
        '.main-image img',
        'figure img',
        'main img'
      ];
      
      for (const selector of selectors) {
        const img = $(selector).first();
        if (img.length > 0) {
          imageUrl = img.attr('src') || img.attr('data-src');
          if (imageUrl) break;
        }
      }
    }
    
    // Make sure URL is absolute
    if (imageUrl && !imageUrl.startsWith('http')) {
      try {
        const baseUrl = $('base').attr('href') || '';
        if (baseUrl) {
          imageUrl = new URL(imageUrl, baseUrl).href;
        }
      } catch (e) {
        // Invalid URL
        return undefined;
      }
    }
    
    return imageUrl;
  }
  
  /**
   * Extract image caption
   */
  private extractImageCaption($: cheerio.CheerioAPI, imageUrl?: string): string | undefined {
    if (!imageUrl) return undefined;
    
    // Find image element
    const img = $(`img[src="${imageUrl}"], img[data-src="${imageUrl}"]`).first();
    if (!img.length) return undefined;
    
    // Check for figcaption
    const figcaption = img.closest('figure').find('figcaption').text().trim();
    if (figcaption) return figcaption;
    
    // Check for alt text
    const alt = img.attr('alt');
    if (alt && alt.length > 10) return alt;
    
    // Check for title
    return img.attr('title');
  }
  
  /**
   * Clean text content
   */
  private cleanText(html: string): string {
    const $ = cheerio.load(html);
    
    // Get text and clean it
    let text = $.text()
      .replace(/\s+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    
    return text;
  }
  
  /**
   * Count words in Arabic/English text
   */
  private countWords(text: string): number {
    // Remove HTML tags if any remain
    const plainText = text.replace(/<[^>]*>/g, '');
    
    // Split by spaces and count
    const words = plainText.split(/\s+/).filter(word => word.length > 0);
    return words.length;
  }
}