import axios from 'axios';
import * as cheerio from 'cheerio';
import { Readability } from '@mozilla/readability';
import { JSDOM } from 'jsdom';

interface ExtractedContent {
  fullContent: string;
  wordCount: number;
  readingTime: number;
  featuredImage?: string;
  featuredImageCaption?: string;
  cleanedContent: string;
  isFullArticle?: boolean;
  extractionMethod?: 'readability' | 'fallback' | 'rss';
}

// Arabic reading speed: approximately 200 words per minute
const ARABIC_READING_SPEED = 200;

export class ContentExtractor {
  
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
   * Extract clean article content using Mozilla Readability for optimal extraction
   * Falls back to custom extraction methods if Readability fails
   */
  public async extractArticleContent(url: string, existingContent?: string | null): Promise<ExtractedContent> {
    try {
      // Use different user agents for different domains
      const userAgent = url.includes('rt.com') 
        ? 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.1 Safari/605.1.15'
        : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
      
      // Fetch the webpage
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

      // First, try Mozilla Readability for best extraction
      try {
        const dom = new JSDOM(response.data, {
          url: url,
          contentType: "text/html",
          includeNodeLocations: false,
          storageQuota: 10000000
        });

        const reader = new Readability(dom.window.document, {
          debug: false,
          maxElemsToParse: 0, // No limit
          nbTopCandidates: 5,
          charThreshold: 100, // Lowered threshold to capture more articles
          keepClasses: false, // Remove all classes for cleaner content
          disableJSONLD: false
        });

        const article = reader.parse();
        
        if (article && article.content) {
          // Clean up the content to be text-only (reader mode style)
          const cleanContent = this.cleanReadabilityContent(article.content);
          const cleanedText = this.cleanText(cleanContent);
          const wordCount = this.countWords(cleanedText);
          
          console.log(`Readability extraction: wordCount=${wordCount}, content length=${cleanContent.length}`);
          
          // If Readability returns empty content, treat it as a failure
          // This happens when all content was wrapped in removed tags
          if (wordCount === 0 || cleanContent.length < 50) {
            console.log('Readability returned empty content, falling back to custom extraction');
            throw new Error('Empty Readability result');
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
        } else {
          console.log('Readability failed to parse article');
        }
      } catch (readabilityError) {
        console.error('Readability extraction failed, falling back to custom extraction:', readabilityError);
      }

      // Fallback to custom extraction if Readability fails
      const $ = cheerio.load(response.data);
      
      // Remove unwanted elements
      this.removeUnwantedElements($);
      
      // Find the main content using our heuristics
      const content = this.findMainContent($);
      
      // Extract featured image
      const featuredImage = this.extractFeaturedImage($);
      const featuredImageCaption = this.extractImageCaption($, featuredImage);
      
      // Clean and format the content
      const cleanedContent = this.cleanText(content);
      
      // Calculate metrics
      const wordCount = this.countWords(cleanedContent);
      const readingTime = Math.ceil(wordCount / ARABIC_READING_SPEED);
      
      // Log extraction details for debugging
      console.log(`Fallback extraction: content length=${content.length}, wordCount=${wordCount}, cleanedContent length=${cleanedContent.length}`);
      
      return {
        fullContent: content,
        wordCount,
        readingTime,
        featuredImage,
        featuredImageCaption,
        cleanedContent,
        isFullArticle: wordCount > 50, // Lowered threshold for full article detection
        extractionMethod: 'fallback'
      };
      
    } catch (error: any) {
      // Log the error with more details
      if (error.response?.status === 404) {
        console.log(`Article not found (404) at ${url}`);
      } else {
        console.error(`Error extracting content from ${url}:`, error.message || error);
      }
      
      // Fallback to existing content if extraction fails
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