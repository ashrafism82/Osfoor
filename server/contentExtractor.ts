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
    // RT Arabic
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
        '.main-article__tags'
      ],
      imageSelectors: [
        '.main-article__main-figure img',
        '.main-figure img',
        '.media__item img'
      ]
    },
    
    // Al Masry Al Youm - Most common source
    'www.almasryalyoum.com': {
      contentSelectors: [
        '.ArticleDetails',
        '.article_content',
        '.content-body',
        'div#divAdding',
        '.body-content',
        '.article_details_content'
      ],
      removeSelectors: [
        '.ads-container',
        '.share-buttons',
        '.related-news'
      ],
      imageSelectors: [
        '.main-image img',
        '.article-image img',
        '.article_img img'
      ]
    },
    
    // Sky News Arabia
    'www.skynewsarabia.com': {
      contentSelectors: [
        '.article-content',
        '.content-body',
        'div.wysiwyg',
        '.article-summary',
        '.sna-article-body-wrapper'
      ],
      removeSelectors: [
        '.social-share',
        '.ads-placeholder',
        '.related-articles',
        '.newsletter-signup'
      ],
      imageSelectors: [
        '.article-featured-image img',
        '.main-img img',
        '.sna-article-media img'
      ]
    },
    
    // Shorouk News
    'www.shorouknews.com': {
      contentSelectors: [
        '.article-content',
        '.content-details',
        '.news-content',
        '#content-body',
        '.details'
      ],
      removeSelectors: [
        '.social-plugins',
        '.advertisement',
        '.newsletter'
      ],
      imageSelectors: [
        '.article-img img',
        '.main-image img'
      ]
    },
    
    // Veto Gate
    'www.vetogate.com': {
      contentSelectors: [
        '.article-content',
        '.news-details',
        '.content-wrapper',
        '#news-body',
        '.news_details'
      ],
      removeSelectors: [
        '.social-icons',
        '.advertisement-box'
      ],
      imageSelectors: [
        '.news-image img',
        '.featured-image img'
      ]
    },
    
    // Mubasher
    'www.mubasher.info': {
      contentSelectors: [
        '.article-content',
        '.news-details',
        '.content-text',
        '#article-body',
        '.article-text'
      ],
      removeSelectors: [
        '.share-tools',
        '.ads-space'
      ],
      imageSelectors: [
        '.article-image img'
      ]
    },
    
    // CNN Business Arabic
    'cnnbusinessarabic.com': {
      contentSelectors: [
        '.article-content',
        '.content-body',
        'div[itemprop="articleBody"]',
        '.story-body',
        '.article__content'
      ],
      removeSelectors: [
        '.social-share',
        '.advertisement',
        '.newsletter-form'
      ],
      imageSelectors: [
        '.article-hero img',
        '.main-visual img'
      ]
    },
    
    // Sabq
    'sabq.org': {
      contentSelectors: [
        '.article-content',
        '.news-body',
        'div.content',
        '.article-details',
        '.news_content'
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
    
    // Dar El Hilal
    'darelhilal.com': {
      contentSelectors: [
        '.article-content',
        '.news-content',
        '.content-area',
        '.post-content',
        '.entry-content'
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
    
    // Youm7
    'www.youm7.com': {
      contentSelectors: [
        '#articleBody',
        '.articleBody',
        '.article-body-content',
        '.story-body',
        '.article__body'
      ],
      removeSelectors: [
        '.advertisement',
        '.share-container',
        '.tags-section',
        '#divAdv'
      ],
      imageSelectors: [
        '.imageCntnr img',
        '.article-img img'
      ]
    },
    
    // El Balad
    'www.elbalad.news': {
      contentSelectors: [
        '.news-content',
        '.article-body',
        '.content-text',
        '#article-content',
        '.details-content'
      ],
      removeSelectors: [
        '.share-box',
        '.ads-box',
        '.newsletter'
      ],
      imageSelectors: [
        '.article-image img',
        '.featured-img img'
      ]
    },
    
    // Ajel Saudi Arabia
    'ajel.sa': {
      contentSelectors: [
        '.article-content',
        '.news-content',
        '.content-area',
        '.post-content',
        '.article-text'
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
    
    // FilGoal
    'www.filgoal.com': {
      contentSelectors: [
        '.article-content',
        '.match-article',
        '.news-content',
        '.content-body'
      ],
      removeSelectors: [
        '.social-share',
        '.ads'
      ],
      imageSelectors: [
        '.article-img img',
        '.main-image img'
      ]
    },
    
    // Forbes Middle East
    'www.forbesmiddleeast.com': {
      contentSelectors: [
        '.article-content',
        '.entry-content',
        '.post-content',
        '.content-area'
      ],
      removeSelectors: [
        '.share-buttons',
        '.newsletter-signup'
      ],
      imageSelectors: [
        '.featured-image img',
        'article img:first'
      ]
    },
    
    // Al Jazeera
    'www.aljazeera.net': {
      contentSelectors: [
        '.wysiwyg',
        '.article-body',
        '.content-body',
        'div[itemprop="articleBody"]'
      ],
      removeSelectors: [
        '.social-share',
        '.newsletter'
      ],
      imageSelectors: [
        '.article-featured-image img',
        '.main-img img'
      ]
    },
    
    // Yemen Press
    'yemen-press.net': {
      contentSelectors: [
        '.entry-content',
        '.post-content',
        '.article-content',
        'article .content',
        '.td-post-content'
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
    
    // Ammon News Jordan
    'www.ammonnews.net': {
      contentSelectors: [
        '.article-content',
        '.news-content',
        '.content-body',
        '#article-body'
      ],
      removeSelectors: [
        '.share-tools',
        '.ads'
      ],
      imageSelectors: [
        '.article-image img'
      ]
    },
    
    // Al-Jarida Kuwait
    'al-jareeda.com': {
      contentSelectors: [
        '.article-content',
        '.news-details',
        '.content-text',
        '#content'
      ],
      removeSelectors: [
        '.social-icons',
        '.ads-container'
      ],
      imageSelectors: [
        '.news-image img'
      ]
    },
    
    // Goal.com
    'www.goal.com': {
      contentSelectors: [
        '.article-content',
        '.body-content',
        '[itemprop="articleBody"]',
        '.content-body'
      ],
      removeSelectors: [
        '.social-share',
        '.ads'
      ],
      imageSelectors: [
        '.article-hero img',
        '.main-image img'
      ]
    },
    
    // Masrawy
    'www.masrawy.com': {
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
    
    // Kooora
    'www.kooora.com': {
      contentSelectors: [
        '.article-content',
        '.news-content',
        '.content-body',
        '#article-text'
      ],
      removeSelectors: [
        '.share-buttons',
        '.ads'
      ],
      imageSelectors: [
        '.article-image img'
      ]
    },
    
    // Mosaic FM Tunisia
    'www.mosaiquefm.net': {
      contentSelectors: [
        '.article-content',
        '.content-body',
        '.news-content',
        '.entry-content'
      ],
      removeSelectors: [
        '.social-share',
        '.ads'
      ],
      imageSelectors: [
        '.featured-image img',
        '.article-img img'
      ]
    },
    
    // Al-Madina Saudi
    'www.al-madina.com': {
      contentSelectors: [
        '.article-content',
        '.news-body',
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
    
    // Al Sharq Al Awsat
    'aawsat.com': {
      contentSelectors: [
        '.article-content',
        '.article_content_body',
        '.content-body',
        '#article-body'
      ],
      removeSelectors: [
        '.share-tools',
        '.ads-space'
      ],
      imageSelectors: [
        '.article-image img'
      ]
    },
    
    // Al Riyadh
    'www.alriyadh.com': {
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
    
    // Okaz
    'www.okaz.com.sa': {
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
    
    // Al Bilad Press Bahrain
    'www.albiladpress.com': {
      contentSelectors: [
        '.article-content',
        '.news-content',
        '.content-body',
        '#article-text'
      ],
      removeSelectors: [
        '.share-buttons',
        '.ads'
      ],
      imageSelectors: [
        '.article-image img'
      ]
    },
    
    // El Watan Egypt
    'www.elwatannews.com': {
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
    },
    
    // Argaam Saudi
    'www.argaam.com': {
      contentSelectors: [
        '.article-content',
        '.content-body',
        '.news-content',
        '#article-text'
      ],
      removeSelectors: [
        '.share-buttons',
        '.ads'
      ],
      imageSelectors: [
        '.article-image img'
      ]
    },
    
    // Erem Business
    'www.erembusiness.com': {
      contentSelectors: [
        '.article-content',
        '.entry-content',
        '.post-content',
        '.content-area'
      ],
      removeSelectors: [
        '.share-buttons',
        '.newsletter-signup'
      ],
      imageSelectors: [
        '.featured-image img',
        'article img:first'
      ]
    },
    
    // Al-Quds Palestine
    'www.alquds.com': {
      contentSelectors: [
        '.article-content',
        '.news-content',
        '.content-body',
        '#article-body'
      ],
      removeSelectors: [
        '.share-tools',
        '.ads'
      ],
      imageSelectors: [
        '.article-image img'
      ]
    },
    
    // Yalla Kora
    'www.yallakora.com': {
      contentSelectors: [
        '.article-content',
        '.news-content',
        '.content-body',
        '#article-text'
      ],
      removeSelectors: [
        '.share-buttons',
        '.ads'
      ],
      imageSelectors: [
        '.article-image img'
      ]
    },
    
    // Libya Akhbar
    'www.libyaakhbar.com': {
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
    
    // Khaberni Jordan
    'www.khaberni.com': {
      contentSelectors: [
        '.article-content',
        '.news-content',
        '.content-body',
        '#article-body'
      ],
      removeSelectors: [
        '.share-tools',
        '.ads'
      ],
      imageSelectors: [
        '.article-image img'
      ]
    },
    
    // Al-Rai Jordan
    'alrai.com': {
      contentSelectors: [
        '.article-content',
        '.news-details',
        '.content-text',
        '#content'
      ],
      removeSelectors: [
        '.social-icons',
        '.ads-container'
      ],
      imageSelectors: [
        '.news-image img'
      ]
    },
    
    // Lebanon 24
    'www.lebanon24.com': {
      contentSelectors: [
        '.article-content',
        '.news-content',
        '.content-body',
        '#article-text'
      ],
      removeSelectors: [
        '.share-buttons',
        '.ads'
      ],
      imageSelectors: [
        '.article-image img'
      ]
    },
    
    // Palestine Online
    'felesteen.news': {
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
    
    // Al-Ittihad UAE
    'www.aletihad.ae': {
      contentSelectors: [
        '.article-content',
        '.content-body',
        '.news-content',
        '#article-text'
      ],
      removeSelectors: [
        '.share-buttons',
        '.ads'
      ],
      imageSelectors: [
        '.article-image img'
      ]
    },
    
    // Al-Mamlaka TV Jordan
    'www.almamlakatv.com': {
      contentSelectors: [
        '.article-content',
        '.news-content',
        '.content-body',
        '#article-body'
      ],
      removeSelectors: [
        '.share-tools',
        '.ads'
      ],
      imageSelectors: [
        '.article-image img'
      ]
    },
    
    // Al Ahram Egypt
    'gate.ahram.org.eg': {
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
    
    // Al Dustour Jordan
    'www.addustour.com': {
      contentSelectors: [
        '.article-content',
        '.news-details',
        '.content-text',
        '#content'
      ],
      removeSelectors: [
        '.social-icons',
        '.ads-container'
      ],
      imageSelectors: [
        '.news-image img'
      ]
    },
    
    // Al-Mashhad Yemen
    'www.almashhad.news': {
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
    
    // Al Bayan UAE
    'www.albayan.ae': {
      contentSelectors: [
        '.article-content',
        '.content-body',
        '.news-content',
        '#article-text'
      ],
      removeSelectors: [
        '.share-buttons',
        '.ads'
      ],
      imageSelectors: [
        '.article-image img'
      ]
    }
  };
  
  /**
   * Extract full article content from a URL with comprehensive support for Arabic news sites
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
      
      // Universal selectors to remove (signup forms, newsletters, footers, navigation)
      const universalRemoveSelectors = [
        // Scripts and styles
        'script', 'style', 'noscript',
        
        // Navigation and headers
        'nav', 'header', 'footer', '.nav', '.navigation', '.menu', '.sidebar',
        '.breadcrumb', '.breadcrumbs',
        
        // Comments and social
        '.comments', '.comment', '.comment-form', '#comments', '#disqus_thread',
        '.social-share', '.share', '.sharing', '.social-buttons', '.social-icons',
        '.social-media', '.share-buttons', '.share-box', '.share-tools',
        
        // Advertisements
        '.advertisement', '.ads', '.ad', '.banner', '.adsense', '.adsbygoogle',
        '.ads-container', '.ads-space', '.ads-box', '.advertisement-box',
        '[class*="advertisement"]', '[id*="advertisement"]',
        '[class*="adsense"]', '[id*="adsense"]',
        
        // Signup forms and newsletters
        '.newsletter', '.newsletter-signup', '.newsletter-form', '.subscribe',
        '.subscription', '.signup', '.signup-form', '.email-signup',
        '[class*="newsletter"]', '[id*="newsletter"]',
        '[class*="subscribe"]', '[id*="subscribe"]',
        '[class*="signup"]', '[id*="signup"]',
        'form[action*="subscribe"]', 'form[action*="newsletter"]',
        
        // Popups and modals
        '.popup', '.modal', '.overlay', '.lightbox',
        '[class*="popup"]', '[id*="popup"]',
        '[class*="modal"]', '[id*="modal"]',
        
        // Related content
        '.related-articles', '.related-posts', '.related-news',
        '.recommended', '.suggestions', '.also-read',
        '[class*="related"]', '[id*="related"]',
        
        // Footers and bottom content
        '.footer', '#footer', '.site-footer', '.page-footer',
        '.copyright', '.footer-content', '.bottom',
        '[class*="footer"]', '[id*="footer"]',
        
        // Tags and metadata
        '.tags', '.tag-list', '.post-tags', '.article-tags',
        
        // Author bio and profiles
        '.author-bio', '.author-box', '.author-info',
        
        // Promotional content
        '.promo', '.promotion', '.offer', '.discount',
        '[class*="promo"]', '[id*="promo"]',
        
        // Cookie notices
        '.cookie', '.cookies', '#cookie-notice',
        '[class*="cookie"]', '[id*="cookie"]',
        
        // Additional domain-specific removals
        ...(config.removeSelectors || [])
      ];
      
      // Remove all unwanted elements
      $(universalRemoveSelectors.join(', ')).remove();
      
      // Try domain-specific selectors first
      let fullContent = '';
      let $contentElement: cheerio.Cheerio<any> | null = null;

      // Try domain-specific selectors
      if (config.contentSelectors.length > 0) {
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
      }

      // If domain-specific selectors fail, try generic selectors
      if (!fullContent) {
        const genericSelectors = [
          // Article containers
          'article .content',
          'article .entry-content',
          'article .post-content',
          'article .article-content',
          'article .article-body',
          'article .article-text',
          'article .news-content',
          'article .story-body',
          
          // Common content selectors
          '.article-body',
          '.article-content',
          '.article-text',
          '.post-body',
          '.post-content',
          '.entry-content',
          '.content-body',
          '.story-body',
          '.news-content',
          '.news-body',
          '.news-details',
          '.content-text',
          '.content-area',
          '.content-wrapper',
          '.details',
          '.detail',
          '.body-content',
          '.main-content',
          
          // ID-based selectors
          '#article-content',
          '#article-body',
          '#content-body',
          '#news-body',
          '#articleBody',
          '#content',
          
          // Schema.org markup
          'article [itemprop="articleBody"]',
          'div[itemprop="articleBody"]',
          '[itemprop="text"]',
          
          // CMS-specific
          '.wysiwyg',
          '.rich-text',
          '.prose',
          '.editor-content',
          '.article-wrapper',
          
          // Role-based
          '[role="main"] .content',
          'main article',
          'main .content',
          
          // Last resort
          'article',
          '.main',
          'main'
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
        const contentAreas = ['main', 'article', '#content', '.content', '[role="main"]', 'body'];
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
              !text.toLowerCase().includes('cookie') && 
              !text.toLowerCase().includes('subscribe') &&
              !text.toLowerCase().includes('newsletter') &&
              !text.toLowerCase().includes('sign up') &&
              !text.toLowerCase().includes('advertisement')) {
            return $p.html();
          }
          return null;
        }).get().filter(Boolean);
        
        // Also get any div elements with substantial text
        const divs = $mainArea.find('div').map((_, el) => {
          const $div = $(el);
          // Only get divs that have text directly (not in child elements)
          const directText = $div.clone().children().remove().end().text().trim();
          
          if (directText.length > 100 && 
              !directText.toLowerCase().includes('cookie') && 
              !directText.toLowerCase().includes('subscribe')) {
            return `<p>${directText}</p>`;
          }
          return null;
        }).get().filter(Boolean);
        
        const allContent = [...paragraphs, ...divs];
        
        if (allContent.length >= 2) {
          fullContent = allContent.join('\n');
          console.log(`Extracted ${allContent.length} content blocks`);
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
        '.main-image img',
        'img[class*="featured"]',
        'figure img:first',
        '.article-hero img',
        '.article-img img',
        '.news-image img',
        'img.wp-post-image'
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
    
    // Return default config for unknown domains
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
    
    // Remove any remaining signup forms, newsletters, or promotional content
    const removePatterns = [
      '*[class*="newsletter"]',
      '*[class*="subscribe"]',
      '*[class*="signup"]',
      '*[class*="footer"]',
      '*[class*="social"]',
      '*[class*="share"]',
      '*[class*="comment"]',
      '*[class*="related"]',
      '*[class*="advertisement"]',
      '*[class*="promo"]',
      'form',
      'input',
      'button[type="submit"]'
    ];
    
    $(removePatterns.join(', ')).remove();
    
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
        
        // Ensure images are responsive
        $img.removeAttr('width').removeAttr('height');
        $img.css('max-width', '100%');
        $img.css('height', 'auto');
      });
    }
    
    // Ensure RTL text direction for Arabic content
    const arabicPattern = /[\u0600-\u06FF]/;
    const content = $.html();
    
    if (arabicPattern.test($.text())) {
      // Wrap content in RTL div if not already
      if (!content.includes('dir="rtl"')) {
        return `<div dir="rtl">${content}</div>`;
      }
    }

    return content;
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
        'threads.net',
        'snapchat.com',
        'pinterest.com'
      ];

      return !problematicDomains.some(d => domain.includes(d));
    } catch {
      return false;
    }
  }
}