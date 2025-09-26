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

interface DomainConfig {
  contentSelectors: string[];
  removeSelectors?: string[];
  imageSelectors?: string[];
  titleSelector?: string;
}

// Arabic reading speed: approximately 200 words per minute
const ARABIC_READING_SPEED = 200;

export class ContentExtractor {
  
  // Domain-specific extraction rules for major Arabic news sites
  private domainConfigs: Record<string, DomainConfig> = {
    'arabic.rt.com': {
      contentSelectors: [
        '.main-article__editor-content',
        '.main-article__summary + .main-article__editor-content',
        '.main-article__intro-text + .main-article__editor-content',
        'article.main-article .main-article__editor-content',
        '.editor-content'
      ],
      removeSelectors: [
        '.main-article__block--stories',
        '.main-article__block--banner',
        '.main-article__block--buttons',
        '.main-article__share-block',
        '.main-article__tags',
        '.article-media-social',
        '.article__related',
        '.read-more',
        '.popular-press__article'
      ],
      imageSelectors: [
        '.main-article__main-figure img',
        '.main-figure img',
        '.media__item img'
      ]
    },
    'www.almasryalyoum.com': {
      contentSelectors: [
        '.ArticleDetails',
        '.article-content',
        '.content-body',
        'div#divAdding',
        '.body-content'
      ],
      removeSelectors: [
        '.ads-container',
        '.share-buttons',
        '.related-news'
      ],
      imageSelectors: [
        '.main-image img',
        '.article-image img'
      ]
    },
    'www.youm7.com': {
      contentSelectors: [
        '.articleBody',
        '.article-body-content',
        '#articleBody',
        '.story-body'
      ],
      removeSelectors: [
        '.advertisement',
        '.share-container',
        '.tags-section'
      ],
      imageSelectors: [
        '.imageCntnr img',
        '.article-img img'
      ]
    },
    'www.skynewsarabia.com': {
      contentSelectors: [
        '.article-content',
        '.content-body',
        'div.wysiwyg',
        '.article-summary'
      ],
      removeSelectors: [
        '.social-share',
        '.ads-placeholder',
        '.related-articles'
      ],
      imageSelectors: [
        '.article-featured-image img',
        '.main-img img'
      ]
    },
    'www.shorouknews.com': {
      contentSelectors: [
        '.article-content',
        '.content-details',
        '.news-content',
        '#content-body'
      ],
      removeSelectors: [
        '.social-plugins',
        '.advertisement'
      ],
      imageSelectors: [
        '.article-img img',
        '.main-image img'
      ]
    },
    'www.elbalad.news': {
      contentSelectors: [
        '.news-content',
        '.article-body',
        '.content-text',
        '#article-content'
      ],
      removeSelectors: [
        '.share-box',
        '.ads-box'
      ],
      imageSelectors: [
        '.article-image img',
        '.featured-img img'
      ]
    },
    'www.vetogate.com': {
      contentSelectors: [
        '.article-content',
        '.news-details',
        '.content-wrapper',
        '#news-body'
      ],
      removeSelectors: [
        '.social-icons',
        '.advertisement-box'
      ],
      imageSelectors: [
        '.news-image img'
      ]
    },
    'yemen-press.net': {
      contentSelectors: [
        '.entry-content',
        '.post-content',
        '.article-content',
        'article .content'
      ],
      removeSelectors: [
        '.sharedaddy',
        '.jp-relatedposts'
      ],
      imageSelectors: [
        '.featured-image img',
        'article img:first'
      ]
    },
    'sabq.org': {
      contentSelectors: [
        '.article-content',
        '.news-body',
        'div.content',
        '.article-details'
      ],
      removeSelectors: [
        '.share-buttons',
        '.ads-container'
      ],
      imageSelectors: [
        '.article-media img',
        '.main-image img'
      ]
    },
    'ajel.sa': {
      contentSelectors: [
        '.article-content',
        '.news-content',
        '.content-area',
        '.post-content'
      ],
      removeSelectors: [
        '.share-section',
        '.ads-section'
      ],
      imageSelectors: [
        '.featured-image img',
        '.article-image img'
      ]
    },
    'cnnbusinessarabic.com': {
      contentSelectors: [
        '.article-content',
        '.content-body',
        'div[itemprop="articleBody"]',
        '.story-body'
      ],
      removeSelectors: [
        '.social-share',
        '.advertisement'
      ],
      imageSelectors: [
        '.article-hero img',
        '.main-visual img'
      ]
    },
    'www.mubasher.info': {
      contentSelectors: [
        '.article-content',
        '.news-details',
        '.content-text',
        '#article-body'
      ],
      removeSelectors: [
        '.share-tools',
        '.ads-space'
      ],
      imageSelectors: [
        '.article-image img'
      ]
    }
  };
  
  /**
   * Extract full article content from a URL with improved Arabic site support
   */
  async extractArticleContent(url: string): Promise<ExtractedContent | null> {
    try {
      console.log(`Extracting content from: ${url}`);
      
      // Check if domain is extractable
      if (!this.isDomainExtractable(url)) {
        console.log(`Domain not extractable: ${url}`);
        return null;
      }

      const response = await axios.get(url, {
        timeout: 15000,
        maxRedirects: 5,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
          'Accept-Language': 'ar,en;q=0.9',
          'Accept-Encoding': 'gzip, deflate, br',
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache',
          'Connection': 'keep-alive',
          'Upgrade-Insecure-Requests': '1'
        },
        validateStatus: (status) => status < 400
      });

      if (response.status !== 200) {
        console.warn(`Failed to fetch content from ${url}: HTTP ${response.status}`);
        return null;
      }

      const $ = cheerio.load(response.data);
      
      // Get domain-specific config
      const domain = new URL(url).hostname.toLowerCase();
      const config = this.getDomainConfig(domain);
      
      // Remove unwanted elements first
      const removeSelectors = [
        'script', 'style', 'nav', 'header', 'footer', 
        '.comments', '.comment', '.social-share', '.advertisements', 
        '.ads', '.sidebar', '.related-articles', '.newsletter',
        '.popup', '.modal', '.banner', '.promo',
        ...(config.removeSelectors || [])
      ];
      
      $(removeSelectors.join(', ')).remove();
      
      // Try domain-specific selectors first
      let fullContent = '';
      let $contentElement: cheerio.Cheerio<any> | null = null;

      // Try domain-specific selectors
      for (const selector of config.contentSelectors) {
        $contentElement = $(selector);
        if ($contentElement.length > 0) {
          const content = $contentElement.html() || '';
          const textLength = $contentElement.text().trim().length;
          
          // Ensure we have substantial content (at least 200 characters)
          if (textLength > 200) {
            fullContent = content;
            console.log(`Found content with domain-specific selector: ${selector} (${textLength} chars)`);
            break;
          }
        }
      }

      // If domain-specific selectors fail, try generic selectors
      if (!fullContent) {
        const genericSelectors = [
          'article .content',
          'article .entry-content',
          'article .post-content',
          'article .article-content',
          '.article-body',
          '.post-body',
          '.entry-content',
          '.content-body',
          '.story-body',
          '.article-text',
          'article [itemprop="articleBody"]',
          'div[itemprop="articleBody"]',
          '.main-content article',
          '.article-wrapper',
          '[role="main"] .content',
          'main article',
          'article'
        ];

        for (const selector of genericSelectors) {
          $contentElement = $(selector);
          if ($contentElement.length > 0) {
            const content = $contentElement.html() || '';
            const textLength = $contentElement.text().trim().length;
            
            if (textLength > 200) {
              fullContent = content;
              console.log(`Found content with generic selector: ${selector} (${textLength} chars)`);
              break;
            }
          }
        }
      }

      // Last resort: intelligent paragraph extraction
      if (!fullContent) {
        console.log('Using intelligent paragraph extraction as fallback');
        
        // Find the main content area
        const contentAreas = ['main', 'article', '#content', '.content', '[role="main"]'];
        let $mainArea: cheerio.Cheerio<any> = $('body');
        
        for (const area of contentAreas) {
          const $area = $(area);
          if ($area.length > 0) {
            $mainArea = $area as cheerio.Cheerio<any>;
            break;
          }
        }
        
        // Extract paragraphs from main area
        const paragraphs = $mainArea.find('p').map((_, el) => {
          const $p = $(el);
          const text = $p.text().trim();
          
          // Filter out short paragraphs and common non-content text
          if (text.length > 50 && 
              !text.includes('cookie') && 
              !text.includes('subscribe') &&
              !text.includes('newsletter') &&
              !text.includes('advertisement')) {
            return $p.html();
          }
          return null;
        }).get().filter(Boolean);
        
        if (paragraphs.length >= 2) {
          fullContent = paragraphs.map(p => `<p>${p}</p>`).join('\n');
          console.log(`Extracted ${paragraphs.length} paragraphs`);
        }
      }

      // Extract featured image
      let featuredImage = '';
      let featuredImageCaption = '';
      
      // Try domain-specific image selectors first
      const imageSelectors = [
        ...(config.imageSelectors || []),
        'meta[property="og:image"]',
        'meta[name="twitter:image"]',
        'article img:first',
        '.featured-image img',
        '.article-image img',
        '.post-image img',
        'img[class*="featured"]',
        '.main-image img',
        'figure img:first'
      ];

      for (const selector of imageSelectors) {
        if (selector.includes('meta')) {
          const $meta = $(selector);
          if ($meta.length > 0) {
            featuredImage = $meta.attr('content') || '';
            if (featuredImage) break;
          }
        } else {
          const $img = $(selector);
          if ($img.length > 0) {
            featuredImage = $img.attr('src') || $img.attr('data-src') || $img.attr('data-original') || '';
            featuredImageCaption = $img.attr('alt') || $img.attr('title') || '';
            
            // Check for caption in parent figure
            if (!featuredImageCaption) {
              const $figure = $img.closest('figure');
              if ($figure.length > 0) {
                featuredImageCaption = $figure.find('figcaption').text().trim();
              }
            }
            
            if (featuredImage) break;
          }
        }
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

      if (!fullContent) {
        console.warn(`No substantial content extracted from ${url}`);
        return null;
      }

      // Clean and process content
      const cleanedContent = this.cleanHtmlContent(fullContent, url);
      const wordCount = this.countWords(cleanedContent);
      const readingTime = Math.max(1, Math.ceil(wordCount / ARABIC_READING_SPEED));

      console.log(`Successfully extracted ${wordCount} words from ${domain}`);

      return {
        fullContent: cleanedContent,
        wordCount,
        readingTime,
        featuredImage: featuredImage || undefined,
        featuredImageCaption: featuredImageCaption || undefined,
        cleanedContent
      };

    } catch (error: any) {
      if (error.response) {
        console.error(`HTTP Error ${error.response.status} extracting from ${url}`);
      } else if (error.code === 'ETIMEDOUT' || error.code === 'ECONNABORTED') {
        console.error(`Timeout extracting content from ${url}`);
      } else {
        console.error(`Error extracting content from ${url}:`, error.message);
      }
      return null;
    }
  }

  /**
   * Get domain-specific configuration
   */
  private getDomainConfig(domain: string): DomainConfig {
    // Check exact match first
    if (this.domainConfigs[domain]) {
      return this.domainConfigs[domain];
    }
    
    // Check without www
    const domainWithoutWww = domain.replace('www.', '');
    if (this.domainConfigs[domainWithoutWww]) {
      return this.domainConfigs[domainWithoutWww];
    }
    
    // Return default config
    return {
      contentSelectors: [],
      removeSelectors: [],
      imageSelectors: []
    };
  }

  /**
   * Clean HTML content and format for article display
   */
  private cleanHtmlContent(html: string, sourceUrl?: string): string {
    const $ = cheerio.load(html);
    
    // Remove all script and style tags again (in case they're nested)
    $('script, style, iframe, embed, object').remove();
    
    // Remove attributes that might cause styling issues
    $('*').each((_, element) => {
      const $el = $(element);
      const tagName = (element as any).name?.toLowerCase();
      
      // Keep semantic HTML5 elements
      const semanticTags = ['article', 'section', 'main', 'aside', 'figure', 'figcaption'];
      
      // For semantic tags, keep them but remove styling
      if (semanticTags.includes(tagName)) {
        $el.removeAttr('class').removeAttr('style').removeAttr('id');
      } else {
        // For other elements, keep only essential attributes
        const allowedAttrs = ['href', 'src', 'alt', 'title', 'srcset', 'sizes'];
        const attrs = Object.keys((element as any).attribs || {});
        
        attrs.forEach(attr => {
          if (!allowedAttrs.includes(attr)) {
            $el.removeAttr(attr);
          }
        });
      }
    });

    // Remove empty elements (but keep <br>)
    $('p:empty, div:empty, span:empty, h1:empty, h2:empty, h3:empty, h4:empty, h5:empty, h6:empty')
      .not('br')
      .remove();
    
    // Fix links to open in new tab and be secure
    $('a[href]').each((_, el) => {
      const $link = $(el);
      const href = $link.attr('href');
      
      // Convert relative links to absolute if we have source URL
      if (href && !href.startsWith('http') && !href.startsWith('#') && sourceUrl) {
        try {
          const baseUrl = new URL(sourceUrl);
          $link.attr('href', new URL(href, baseUrl.origin).toString());
        } catch (e) {
          // Keep original if conversion fails
        }
      }
      
      $link.attr('target', '_blank');
      $link.attr('rel', 'noopener noreferrer');
    });
    
    // Fix images - convert relative to absolute URLs
    if (sourceUrl) {
      $('img[src]').each((_, el) => {
        const $img = $(el);
        const src = $img.attr('src');
        
        if (src && !src.startsWith('http') && !src.startsWith('data:')) {
          try {
            const baseUrl = new URL(sourceUrl);
            $img.attr('src', new URL(src, baseUrl.origin).toString());
          } catch (e) {
            // Keep original if conversion fails
          }
        }
      });
    }
    
    // Ensure RTL text direction for Arabic content
    const arabicPattern = /[\u0600-\u06FF]/;
    if (arabicPattern.test($.text())) {
      // Wrap content in RTL div if not already
      const content = $.html();
      if (!content.includes('dir="rtl"')) {
        return `<div dir="rtl">${content}</div>`;
      }
    }

    return $.html();
  }

  /**
   * Count words in Arabic/English text
   */
  private countWords(text: string): number {
    // Remove HTML tags and get plain text
    const plainText = cheerio.load(text).text();
    
    // Count Arabic words (connected sequences of Arabic characters)
    const arabicWords = (plainText.match(/[\u0600-\u06FF]+/g) || []).length;
    
    // Count English words
    const englishWords = (plainText.match(/[a-zA-Z]+/g) || []).length;
    
    // Count numbers as words too
    const numbers = (plainText.match(/\d+/g) || []).length;
    
    return arabicWords + englishWords + numbers;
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
      
      // Known problematic domains that require special handling or API access
      const problematicDomains = [
        'facebook.com',
        'twitter.com', 
        'instagram.com',
        'linkedin.com',
        'youtube.com',
        'tiktok.com',
        'x.com',
        'threads.net'
      ];

      return !problematicDomains.some(d => domain.includes(d));
    } catch {
      return false;
    }
  }
}