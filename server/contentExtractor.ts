import axios from 'axios';
import * as cheerio from 'cheerio';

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
   * Extract clean article content using a Safari Reader-like approach
   * This is inspired by Fivefilters Full-Text RSS methodology
   */
  public async extractArticleContent(url: string, existingContent?: string | null): Promise<ExtractedContent> {
    try {
      // Fetch the webpage
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'ar,en;q=0.9',
          'Accept-Encoding': 'gzip, deflate, br',
        },
        timeout: 15000,
        maxRedirects: 5,
      });

      const $ = cheerio.load(response.data);
      
      // Remove unwanted elements that are never part of article content
      this.removeUnwantedElements($);
      
      // Find the main content using heuristics similar to Safari Reader
      const content = this.findMainContent($);
      
      // Extract featured image
      const featuredImage = this.extractFeaturedImage($);
      const featuredImageCaption = this.extractImageCaption($, featuredImage);
      
      // Clean and format the content
      const cleanedContent = this.cleanText(content);
      
      // Calculate metrics
      const wordCount = this.countWords(cleanedContent);
      const readingTime = Math.ceil(wordCount / ARABIC_READING_SPEED);
      
      return {
        fullContent: content,
        wordCount,
        readingTime,
        featuredImage,
        featuredImageCaption,
        cleanedContent
      };
      
    } catch (error) {
      console.error(`Error extracting content from ${url}:`, error);
      
      // Fallback to existing content if extraction fails
      if (existingContent) {
        const wordCount = this.countWords(existingContent);
        return {
          fullContent: existingContent,
          wordCount,
          readingTime: Math.ceil(wordCount / ARABIC_READING_SPEED),
          cleanedContent: this.cleanText(existingContent)
        };
      }
      
      return {
        fullContent: '',
        wordCount: 0,
        readingTime: 0,
        cleanedContent: ''
      };
    }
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
      'main article',
      'article[role="main"]',
      'article',
      '[role="article"]',
      '.article-content',
      '.article-body', 
      '.post-content',
      '.entry-content',
      '.content-body',
      '.story-body',
      '.article-text',
      'main',
      '[role="main"]',
      '#main-content',
      '.main-content'
    ];
    
    // Try known content selectors first
    for (const selector of contentSelectors) {
      const element = $(selector).first();
      if (element.length > 0) {
        const text = element.text().trim();
        if (text.length > 200) { // Minimum content length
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