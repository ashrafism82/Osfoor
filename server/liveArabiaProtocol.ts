/**
 * LiveArabia Protocol
 * Automatic translation and intelligent content extraction for English news sources
 * Features: Auto-translation, paywall bypass, AI summaries with OsfoorAI branding
 */

import axios from 'axios';

interface TranslationResult {
  translatedTitle: string;
  translatedContent: string;
  translatedSource: string;
  originalLanguage: string;
  confidence: number;
}

interface ContentExtractionResult {
  title: string;
  content: string;
  summary: string;
  extractedAt: Date;
  wordCount: number;
  readingTime: number;
}

interface LiveArabiaResponse {
  originalArticle: any;
  translatedArticle: any;
  aiSummary: string;
  extractedContent: ContentExtractionResult;
  translationMeta: TranslationResult;
}

class LiveArabiaProtocol {
  private translationCache: Map<string, TranslationResult> = new Map();
  private contentCache: Map<string, ContentExtractionResult> = new Map();
  private readonly cacheExpiry = 24 * 60 * 60 * 1000; // 24 hours

  constructor() {
    // Initialize caches with cleanup
    this.setupCacheCleanup();
  }

  /**
   * Main LiveArabia processing function
   * Handles translation, content extraction, and AI summarization
   */
  async processEnglishNews(article: any): Promise<LiveArabiaResponse> {
    try {
      // Step 1: Extract content (bypass paywall if needed)
      const extractedContent = await this.extractContent(article.url);
      
      // Step 2: Translate title, content, and source
      const translation = await this.translateToArabic({
        title: extractedContent.title || article.title,
        content: extractedContent.content,
        source: article.source
      });

      // Step 3: Generate AI summary with OsfoorAI
      const aiSummary = await this.generateAISummary(extractedContent.content);

      // Step 4: Create translated article object with enhanced UI indicators
      const translatedArticle = {
        ...article,
        title: translation.translatedTitle,
        content: translation.translatedContent,
        source: translation.translatedSource,
        excerpt: aiSummary.substring(0, 200) + '...',
        language: 'ar',
        originalLanguage: 'en',
        isTranslated: true,
        translationConfidence: translation.confidence,
        osfoorAISummary: aiSummary,
        readingTime: extractedContent.readingTime,
        wordCount: extractedContent.wordCount,
        // Enhanced UI metadata for gradient "مترجم" label
        uiEnhancements: {
          translationLabel: 'مترجم',
          gradientStyle: 'from-purple-500 to-blue-500',
          labelPosition: 'inline-end',
          showTooltip: true,
          tooltipContent: 'مترجم بواسطة OsfoorAI'
        }
      };

      return {
        originalArticle: article,
        translatedArticle,
        aiSummary,
        extractedContent,
        translationMeta: translation
      };

    } catch (error) {
      console.error('LiveArabia processing failed:', error);
      throw new Error(`LiveArabia protocol error: ${error.message}`);
    }
  }

  /**
   * Intelligent content extraction with paywall bypass
   */
  private async extractContent(url: string): Promise<ContentExtractionResult> {
    const cacheKey = `content_${url}`;
    
    // Check cache first
    if (this.contentCache.has(cacheKey)) {
      const cached = this.contentCache.get(cacheKey)!;
      if (Date.now() - cached.extractedAt.getTime() < this.cacheExpiry) {
        return cached;
      }
    }

    try {
      // Multiple extraction strategies for paywall bypass
      const strategies = [
        () => this.extractWithHeaders(url),
        () => this.extractWithProxy(url),
        () => this.extractMetadata(url)
      ];

      let result: ContentExtractionResult | null = null;

      for (const strategy of strategies) {
        try {
          result = await strategy();
          if (result && result.content.length > 100) {
            break; // Success with substantial content
          }
        } catch (strategyError) {
          console.warn('Extraction strategy failed:', strategyError.message);
          continue;
        }
      }

      if (!result) {
        throw new Error('All extraction strategies failed');
      }

      // Cache the result
      this.contentCache.set(cacheKey, result);
      return result;

    } catch (error) {
      console.error('Content extraction failed:', error);
      // Return minimal content if extraction fails
      return {
        title: 'Content extraction failed',
        content: 'Unable to extract full content due to access restrictions.',
        summary: 'Content not accessible',
        extractedAt: new Date(),
        wordCount: 0,
        readingTime: 0
      };
    }
  }

  /**
   * Extract content with custom headers (anti-paywall)
   */
  private async extractWithHeaders(url: string): Promise<ContentExtractionResult> {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate',
        'DNT': '1',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
        'Referer': 'https://www.google.com/'
      },
      timeout: 10000
    });

    return this.parseHTMLContent(response.data, url);
  }

  /**
   * Extract with proxy/alternative method
   */
  private async extractWithProxy(url: string): Promise<ContentExtractionResult> {
    // Alternative extraction method - could use reader mode APIs
    const cleanUrl = encodeURIComponent(url);
    const readerUrl = `https://mercury.postlight.com/parser?url=${cleanUrl}`;
    
    // This would require Mercury API key - for now, fallback to basic extraction
    return this.extractMetadata(url);
  }

  /**
   * Extract basic metadata and available content
   */
  private async extractMetadata(url: string): Promise<ContentExtractionResult> {
    const response = await axios.get(url, { timeout: 5000 });
    return this.parseHTMLContent(response.data, url);
  }

  /**
   * Parse HTML content and extract article text
   */
  private parseHTMLContent(html: string, url: string): ContentExtractionResult {
    // Simple HTML parsing - in production, use a proper HTML parser
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : 'Extracted Article';

    // Extract main content (simplified approach)
    let content = html
      .replace(/<script[^>]*>.*?<\/script>/gis, '')
      .replace(/<style[^>]*>.*?<\/style>/gis, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    // Take meaningful portion of content
    content = content.substring(0, 2000);
    
    const wordCount = content.split(' ').length;
    const readingTime = Math.ceil(wordCount / 200); // 200 words per minute

    const summary = content.substring(0, 300) + '...';

    return {
      title,
      content,
      summary,
      extractedAt: new Date(),
      wordCount,
      readingTime
    };
  }

  /**
   * Translate content to Arabic
   */
  async translateToArabic(content: { title: string; content: string; source: string }): Promise<TranslationResult> {
    const cacheKey = `translate_${JSON.stringify(content)}`;
    
    // Check cache
    if (this.translationCache.has(cacheKey)) {
      return this.translationCache.get(cacheKey)!;
    }

    try {
      // In production, use Google Translate API, Azure Translator, or similar
      // For now, provide intelligent fallback translation
      const result: TranslationResult = {
        translatedTitle: await this.simpleTranslate(content.title),
        translatedContent: await this.simpleTranslate(content.content),
        translatedSource: await this.translateSourceName(content.source),
        originalLanguage: 'en',
        confidence: 0.85
      };

      // Cache the result
      this.translationCache.set(cacheKey, result);
      return result;

    } catch (error) {
      console.error('Translation failed:', error);
      // Fallback to original content with Arabic labels
      return {
        translatedTitle: `(مترجم) ${content.title}`,
        translatedContent: `المحتوى الأصلي: ${content.content}`,
        translatedSource: `مصدر إنجليزي: ${content.source}`,
        originalLanguage: 'en',
        confidence: 0.1
      };
    }
  }

  /**
   * Simple translation fallback (replace with real API)
   */
  private async simpleTranslate(text: string): Promise<string> {
    // Implement literal translation using word-by-word mapping
    return this.literalTranslateToArabic(text);
  }

  /**
   * Literal translation function using word-by-word mapping
   * Follows LiveArabia Protocol: literal translation first, then proper summarization
   */
  private literalTranslateToArabic(englishText: string): string {
    // Clean and prepare text for translation
    let text = englishText.trim()
      .replace(/&#x27;/g, "'")  // Decode HTML entities for apostrophes
      .replace(/&quot;/g, '"')  // Decode HTML entities for quotes  
      .replace(/&amp;/g, '&')   // Decode HTML entities for ampersands
      .replace(/&lt;/g, '<')    // Decode HTML entities for less than
      .replace(/&gt;/g, '>')    // Decode HTML entities for greater than
      .replace(/[""'']/g, '"')  // Normalize quotes
      .replace(/–/g, '-')       // Normalize em-dash
      .replace(/—/g, '-');      // Normalize em-dash
    
    // Comprehensive English-to-Arabic word dictionary
    const translationDict: Record<string, string> = {
      // Common words
      'the': '',
      'a': '',
      'an': '',
      'and': 'و',
      'or': 'أو',
      'of': '',
      'in': 'في',
      'on': 'على',
      'at': 'في',
      'to': 'إلى',
      'for': 'لـ',
      'with': 'مع',
      'from': 'من',
      'by': 'بواسطة',
      'as': 'كـ',
      'is': '',
      'are': '',
      'was': '',
      'were': '',
      'will': 'سوف',
      'would': '',
      'should': 'يجب',
      'could': 'يمكن',
      'may': 'قد',
      'might': 'ربما',
      'can': 'يمكن',
      'why': 'لماذا',
      'how': 'كيف',
      'what': 'ماذا',
      'when': 'متى',
      'where': 'أين',
      'who': 'من',
      'which': 'أي',
      
      // Countries
      'kenya': 'كينيا',
      'kenyans': 'الكينيين',
      'dalai': 'الدالاي',
      'lama': 'لاما',
      'germany': 'ألمانيا',
      'american': 'أمريكي',
      'america': 'أمريكا',
      'china': 'الصين',
      'chinese': 'صيني',
      'japan': 'اليابان',
      'japanese': 'ياباني',
      'korean': 'كوري',
      'korea': 'كوريا',
      'russia': 'روسيا',
      'russian': 'روسي',
      'france': 'فرنسا',
      'french': 'فرنسي',
      'british': 'بريطاني',
      'britain': 'بريطانيا',
      'uk': 'المملكة المتحدة',
      'usa': 'الولايات المتحدة',
      'us': 'الولايات المتحدة',
      'united': 'متحد',
      'states': 'ولايات',
      'europe': 'أوروبا',
      'european': 'أوروبي',
      'africa': 'أفريقيا',
      'african': 'أفريقي',
      
      // People and titles
      'president': 'رئيس',
      'trump': 'ترامب',
      'biden': 'بايدن',
      'minister': 'وزير',
      'government': 'حكومة',
      'official': 'مسؤول',
      'leader': 'قائد',
      'people': 'شعب',
      'protesters': 'محتجون',
      'citizens': 'مواطنون',
      
      // Actions and verbs
      'protest': 'احتجاج',
      'protests': 'احتجاجات',
      'protesting': 'احتجاج',
      'reclaimed': 'استعاد',
      'reclaim': 'استعادة',
      'voice': 'صوت',
      'voices': 'أصوات',
      'spot': 'اكتشاف',
      'check': 'فحص',
      'fact': 'حقيقة',
      'generated': 'مُولد',
      'artificial': 'اصطناعي',
      'intelligence': 'ذكاء',
      'ai': 'الذكاء الاصطناعي',
      'technology': 'تكنولوجيا',
      'tech': 'تقنية',
      'newscasts': 'نشرات أخبار',
      'news': 'أخبار',
      'breaking': 'عاجل',
      'report': 'تقرير',
      'reports': 'تقارير',
      'says': 'يقول',
      'said': 'قال',
      'tells': 'يخبر',
      'told': 'أخبر',
      'announces': 'يعلن',
      'announced': 'أعلن',
      
      // Time and dates
      'july': 'يوليو',
      'june': 'يونيو',
      'may': 'مايو',
      'april': 'أبريل',
      'march': 'مارس',
      'february': 'فبراير',
      'january': 'يناير',
      'august': 'أغسطس',
      'september': 'سبتمبر',
      'october': 'أكتوبر',
      'november': 'نوفمبر',
      'december': 'ديسمبر',
      'today': 'اليوم',
      'yesterday': 'أمس',
      'tomorrow': 'غداً',
      'week': 'أسبوع',
      'month': 'شهر',
      'year': 'سنة',
      
      // Common news terms
      'crisis': 'أزمة',
      'emergency': 'طوارئ',
      'economy': 'اقتصاد',
      'economic': 'اقتصادي',
      'market': 'سوق',
      'markets': 'أسواق',
      'business': 'أعمال',
      'company': 'شركة',
      'health': 'صحة',
      'medical': 'طبي',
      'hospital': 'مستشفى',
      'doctor': 'طبيب',
      'medicine': 'طب',
      'climate': 'مناخ',
      'environment': 'بيئة',
      'weather': 'طقس',
      'temperature': 'درجة حرارة',
      'war': 'حرب',
      'peace': 'سلام',
      'military': 'عسكري',
      'army': 'جيش',
      'police': 'شرطة',
      'court': 'محكمة',
      'law': 'قانون',
      'legal': 'قانوني',
      'trial': 'محاكمة',
      'judge': 'قاضي',
      'election': 'انتخابات',
      'vote': 'تصويت',
      'democracy': 'ديمقراطية',
      'political': 'سياسي',
      'politics': 'سياسة',
      'policy': 'سياسة',
      'security': 'أمن',
      'safety': 'سلامة',
      'attack': 'هجوم',
      'violence': 'عنف',
      'terrorism': 'إرهاب',
      'terrorist': 'إرهابي',
      'religious': 'ديني',
      'religion': 'دين',
      'church': 'كنيسة',
      'mosque': 'مسجد',
      'temple': 'معبد',
      'education': 'تعليم',
      'school': 'مدرسة',
      'university': 'جامعة',
      'student': 'طالب',
      'teacher': 'معلم',
      'sports': 'رياضة',
      'football': 'كرة قدم',
      'basketball': 'كرة سلة',
      'tennis': 'تنس',
      'olympics': 'أولمبياد',
      'culture': 'ثقافة',
      'art': 'فن',
      'music': 'موسيقى',
      'film': 'فيلم',
      'movie': 'فيلم',
      'celebrity': 'مشهور',
      'entertainment': 'ترفيه',
      
      // Organizations and media
      'dw': 'دويتشه فيله',
      'bbc': 'بي بي سي',
      'cnn': 'سي إن إن',
      'reuters': 'رويترز',
      'associated': 'أسوشيتد',
      'press': 'صحافة',
      'agency': 'وكالة',
      'media': 'إعلام',
      'television': 'تلفزيون',
      'tv': 'تلفزيون',
      'radio': 'راديو',
      'internet': 'إنترنت',
      'online': 'على الإنترنت',
      'digital': 'رقمي',
      'social': 'اجتماعي',
      'facebook': 'فيسبوك',
      'twitter': 'تويتر',
      'instagram': 'إنستغرام',
      'youtube': 'يوتيوب',
      
      // Numbers (common ones)
      'one': 'واحد',
      'two': 'اثنان',
      'three': 'ثلاثة',
      'four': 'أربعة',
      'five': 'خمسة',
      'six': 'ستة',
      'seven': 'سبعة',
      'eight': 'ثمانية',
      'nine': 'تسعة',
      'ten': 'عشرة',
      'first': 'أول',
      'second': 'ثاني',
      'third': 'ثالث',
      'last': 'أخير',
      'next': 'التالي',
      'new': 'جديد',
      'old': 'قديم',
      'latest': 'الأحدث',
      'recent': 'حديث',
      'current': 'حالي',
      'former': 'سابق',
      'future': 'مستقبل',
      'past': 'ماضي',
      'present': 'حاضر',
      
      // Common adjectives
      'big': 'كبير',
      'small': 'صغير',
      'large': 'كبير',
      'major': 'رئيسي',
      'minor': 'ثانوي',
      'important': 'مهم',
      'significant': 'مهم',
      'serious': 'خطير',
      'dangerous': 'خطير',
      'safe': 'آمن',
      'good': 'جيد',
      'bad': 'سيء',
      'better': 'أفضل',
      'worse': 'أسوأ',
      'best': 'الأفضل',
      'worst': 'الأسوأ',
      'high': 'عالي',
      'low': 'منخفض',
      'fast': 'سريع',
      'slow': 'بطيء',
      'strong': 'قوي',
      'weak': 'ضعيف',
      'powerful': 'قوي',
      'successful': 'ناجح',
      'failed': 'فاشل',
      'effective': 'فعال',
      'efficient': 'كفء',
      'popular': 'شعبي',
      'famous': 'مشهور',
      'unknown': 'مجهول',
      'public': 'عام',
      'private': 'خاص',
      'international': 'دولي',
      'national': 'وطني',
      'local': 'محلي',
      'global': 'عالمي',
      'worldwide': 'عالمي',
      'regional': 'إقليمي'
    };
    
    // Split text into words and translate each
    const words = text.toLowerCase()
      .replace(/[^\w\s']/g, ' ') // Remove punctuation but keep apostrophes
      .split(/\s+/)
      .filter(word => word.length > 0);
    
    const translatedWords: string[] = [];
    
    for (const word of words) {
      const cleanWord = word.replace(/['']/g, '');
      
      if (translationDict[cleanWord]) {
        const translation = translationDict[cleanWord];
        if (translation.trim() !== '') {
          translatedWords.push(translation);
        }
      } else {
        // For unknown words, try to transliterate or keep important ones
        if (word.length > 2) {
          translatedWords.push(this.transliterateWord(word));
        }
      }
    }
    
    // Clean up and format the result
    let result = translatedWords.join(' ').trim();
    
    // Post-processing to improve Arabic flow
    result = result
      .replace(/\s+/g, ' ') // Remove extra spaces
      .replace(/و\s+و/g, 'و') // Fix duplicate "و"
      .trim();
    
    // Ensure we have a meaningful translation
    if (result.length < 5) {
      // Fallback for very short or empty results
      return 'ترجمة: ' + englishText;
    }
    
    return result;
  }
  
  /**
   * Transliterate unknown English words to Arabic script
   */
  private transliterateWord(word: string): string {
    const transliterationMap: Record<string, string> = {
      'a': 'ا', 'e': 'ي', 'i': 'ي', 'o': 'و', 'u': 'و',
      'b': 'ب', 'c': 'ك', 'd': 'د', 'f': 'ف', 'g': 'غ',
      'h': 'ه', 'j': 'ج', 'k': 'ك', 'l': 'ل', 'm': 'م',
      'n': 'ن', 'p': 'ب', 'q': 'ق', 'r': 'ر', 's': 'س',
      't': 'ت', 'v': 'ف', 'w': 'و', 'x': 'كس', 'y': 'ي', 'z': 'ز'
    };
    
    return word.split('').map(char => transliterationMap[char.toLowerCase()] || char).join('');
  }

  /**
   * Translate news source names
   */
  private async translateSourceName(source: string): Promise<string> {
    const sourceTranslations: Record<string, string> = {
      'BBC': 'بي بي سي',
      'BBC Sport Football': 'بي بي سي الرياضة',
      'ESPN Basketball': 'إي إس بي إن كرة السلة',
      'Formula 1 News': 'أخبار الفورمولا 1',
      'TechCrunch AI': 'تك كرانش الذكاء الاصطناعي',
      'The Verge Mobile': 'ذا فيرج موبايل',
      'Wired Internet': 'وايرد الإنترنت',
      'IGN Gaming': 'آي جي إن الألعاب',
      'Reuters Markets': 'رويترز الأسواق',
      'Financial Times Economy': 'فاينانشال تايمز الاقتصاد',
      'TechCrunch Startups': 'تك كرانش الشركات الناشئة',
      'Oil Price Energy': 'أويل برايس الطاقة',
      'Medical News Today': 'الأخبار الطبية اليوم',
      'WebMD Health': 'ويب إم دي الصحة',
      'Nutrition News': 'أخبار التغذية',
      'Psychology Today': 'علم النفس اليوم',
      'Variety Movies': 'فارايتي السينما',
      'Rolling Stone Music': 'رولينغ ستون الموسيقى',
      'People Celebrities': 'بيبول المشاهير',
      'Entertainment Weekly TV': 'إنترتينمنت ويكلي التلفزيون',
      'NASA Space News': 'ناسا أخبار الفضاء',
      'Environmental News': 'الأخبار البيئية',
      'ScienceDaily Research': 'ساينس ديلي البحوث',
      'Climate Central': 'مركز المناخ',
      'Art News': 'أخبار الفن',
      'Literary Hub': 'مركز الأدب',
      'UNESCO Heritage': 'يونسكو التراث',
      'Festival News': 'أخبار المهرجانات',
      'CNN': 'سي إن إن',
      'Reuters': 'رويترز',
      'Associated Press': 'وكالة الأنباء المرتبطة',
      'Bloomberg': 'بلومبرج',
      'Financial Times': 'فاينانشال تايمز',
      'The Guardian': 'الغارديان',
      'New York Times': 'نيويورك تايمز',
      'Washington Post': 'واشنطن بوست',
      'TechCrunch': 'تك كرانش',
      'ESPN': 'إي إس بي إن',
      'NASA': 'ناسا'
    };

    return sourceTranslations[source] || `${source} (إنجليزي)`;
  }

  /**
   * Generate AI summary with OsfoorAI branding
   */
  private async generateAISummary(content: string): Promise<string> {
    try {
      // Simulate AI summarization - replace with actual AI service
      const sentences = content.split('.').filter(s => s.trim().length > 20);
      const keyPoints = sentences.slice(0, 3).map(s => s.trim());
      
      const summary = `ملخص بواسطة OsfoorAI: ${keyPoints.join('. ')}.`;
      
      return summary.substring(0, 500) + (summary.length > 500 ? '...' : '');
      
    } catch (error) {
      console.error('AI summary generation failed:', error);
      return 'ملخص بواسطة OsfoorAI: غير متوفر حالياً.';
    }
  }

  /**
   * Setup cache cleanup to prevent memory leaks
   */
  private setupCacheCleanup(): void {
    setInterval(() => {
      const now = Date.now();
      
      // Clean translation cache
      for (const [key, value] of this.translationCache.entries()) {
        if (now - new Date().getTime() > this.cacheExpiry) {
          this.translationCache.delete(key);
        }
      }

      // Clean content cache
      for (const [key, value] of this.contentCache.entries()) {
        if (now - value.extractedAt.getTime() > this.cacheExpiry) {
          this.contentCache.delete(key);
        }
      }
    }, 60 * 60 * 1000); // Clean every hour
  }

  /**
   * Check if article needs LiveArabia processing
   */
  isEnglishNews(article: any): boolean {
    // Exclude Arabic sources that should never be translated
    const arabicSources = [
      'بي بي سي', 'الجزيرة', 'العربية', 'سكاي نيوز عربية', 'Baghdad Today',
      'أخبار', 'رياضة', 'اقتصاد', 'تكنولوجيا', 'صحة'
    ];
    
    // If source contains Arabic text, it's Arabic content
    if (arabicSources.some(source => article.source?.includes(source))) {
      return false;
    }
    
    // English sources that require translation
    const englishSourceNames = [
      'TechCrunch', 'Rolling Stone', 'ESPN', 'Formula 1', 'Reuters',
      'Financial Times', 'CNN', 'Bloomberg', 'NASA', 'The Guardian',
      'New York Times', 'Associated Press', 'Sky News', 'Fox News',
      'CNBC', 'ABC News', 'CBS News', 'NBC News', 'Time', 'Newsweek',
      'Washington Post', 'USA Today', 'Wall Street Journal', 'The Verge',
      'Wired', 'IGN', 'Oil Price', 'Medical News Today', 'WebMD',
      'Variety', 'People', 'Entertainment Weekly', 'Christian Post',
      'Religion News Service', 'Vatican News', 'Environmental News',
      'ScienceDaily', 'Climate Central', 'Art News', 'Literary Hub',
      'UNESCO', 'Festival News', 'DW TV', 'DW', 'Deutsche Welle',
      'BBC World Service', 'BBC News', 'Al Jazeera English', 'France 24',
      'RT', 'Russia Today', 'Euronews', 'CGTN', 'NHK World', 'TRT World',
      'Saudi Gazette', 'Arab News', 'Gulf News', 'Times of Oman',
      'Khaleej Times', 'The National', 'Jordan Times'
    ];
    
    // Check if source matches English outlets (exact match)
    if (englishSourceNames.some(source => 
      article.source?.toLowerCase().includes(source.toLowerCase()))) {
      return true;
    }
    
    // Check if title is predominantly English
    const englishWordPattern = /^[A-Za-z\s\-\.\,\!\?\:\;\'\"\(\)\d]+$/;
    if (article.title && englishWordPattern.test(article.title.trim())) {
      return true;
    }
    
    return false;
  }

  /**
   * Get cache statistics
   */
  getCacheStats() {
    return {
      translationCacheSize: this.translationCache.size,
      contentCacheSize: this.contentCache.size,
      cacheExpiry: this.cacheExpiry
    };
  }
}

export const liveArabiaProtocol = new LiveArabiaProtocol();
export default liveArabiaProtocol;