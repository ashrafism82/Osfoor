/**
 * LiveArabia Service - Automatic translation service for existing English articles
 * Ensures all English news headlines are translated with proper indicators
 */

import { db } from './db';
import { newsItems } from '../shared/schema.js';
import { eq, and, isNull, or } from 'drizzle-orm';
import { liveArabiaProtocol } from './liveArabiaProtocol';

class LiveArabiaService {
  private isProcessing = false;
  private processedCount = 0;

  constructor() {
    // Start automatic translation of existing English articles
    this.startAutomaticTranslation();
  }

  /**
   * Start automatic translation of all English articles in the database
   */
  private async startAutomaticTranslation() {
    if (this.isProcessing) return;
    
    console.log('LiveArabia Service: Starting automatic translation of English articles...');
    this.isProcessing = true;

    try {
      // Find all English articles that haven't been translated yet
      const englishArticles = await db.select()
        .from(newsItems)
        .where(
          and(
            eq(newsItems.isActive, true),
            or(
              isNull(newsItems.isTranslated),
              eq(newsItems.isTranslated, false)
            )
          )
        );

      console.log(`LiveArabia Service: Found ${englishArticles.length} articles to process`);

      for (const article of englishArticles) {
        await this.processArticleForTranslation(article);
      }

      console.log(`LiveArabia Service: Completed translation of ${this.processedCount} English articles`);
    } catch (error) {
      console.error('LiveArabia Service: Error during automatic translation:', error);
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Process individual article for translation
   */
  private async processArticleForTranslation(article: any) {
    try {
      // Check if article needs LiveArabia processing
      if (!liveArabiaProtocol.isEnglishNews(article)) {
        return;
      }

      console.log(`LiveArabia Service: Translating "${article.title}"`);

      // Process through LiveArabia Protocol
      const liveArabiaResult = await liveArabiaProtocol.processEnglishNews(article);
      const translatedArticle = liveArabiaResult.translatedArticle;

      // Update the article in database with translation
      await db.update(newsItems)
        .set({
          title: translatedArticle.title,
          content: translatedArticle.content,
          source: translatedArticle.source,
          excerpt: translatedArticle.excerpt,
          language: 'ar',
          isTranslated: true,
          originalLanguage: 'en',
          translationConfidence: String(translatedArticle.translationConfidence || 0.8),
          osfoorAISummary: translatedArticle.osfoorAISummary,
        })
        .where(eq(newsItems.id, article.id));

      this.processedCount++;
      console.log(`LiveArabia Service: Successfully translated article ${article.id}`);

    } catch (error) {
      console.warn(`LiveArabia Service: Failed to translate article ${article.id}:`, error);
    }
  }

  /**
   * Manually trigger translation for specific article
   */
  async translateArticle(articleId: number) {
    const article = await db.select()
      .from(newsItems)
      .where(eq(newsItems.id, articleId))
      .limit(1);

    if (article[0]) {
      await this.processArticleForTranslation(article[0]);
    }
  }

  /**
   * Get translation statistics
   */
  async getTranslationStats() {
    const total = await db.select()
      .from(newsItems)
      .where(eq(newsItems.isActive, true));

    const translated = await db.select()
      .from(newsItems)
      .where(
        and(
          eq(newsItems.isActive, true),
          eq(newsItems.isTranslated, true)
        )
      );

    return {
      totalArticles: total.length,
      translatedArticles: translated.length,
      isProcessing: this.isProcessing,
      processedCount: this.processedCount
    };
  }
}

// Export function to create liveArabiaService instance on demand
let liveArabiaServiceInstance: LiveArabiaService | null = null;

export const liveArabiaService = {
  getInstance: async (): Promise<LiveArabiaService> => {
    if (!liveArabiaServiceInstance) {
      try {
        console.log('Initializing LiveArabiaService instance...');
        liveArabiaServiceInstance = new LiveArabiaService();
        console.log('LiveArabiaService initialized successfully');
      } catch (error) {
        console.error('Failed to initialize LiveArabiaService:', error);
        throw error;
      }
    }
    return liveArabiaServiceInstance;
  },
  
  async translateArticle(articleId: number) {
    const instance = await this.getInstance();
    return instance.translateArticle(articleId);
  },
  
  async getTranslationStats() {
    const instance = await this.getInstance();
    return instance.getTranslationStats();
  }
};