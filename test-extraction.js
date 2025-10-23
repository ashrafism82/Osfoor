/**
 * Test script for Hybrid Article Extraction
 *
 * Usage: node --loader tsx test-extraction.js <article-url>
 * Example: node --loader tsx test-extraction.js https://www.aljazeera.net/news/politics/2024/1/1/article
 *
 * Or build first: npm run build && node test-extraction.js <url>
 */

import { ContentExtractor } from './server/contentExtractor.js';

const testUrl = process.argv[2] || 'https://www.aljazeera.net/news/politics';

if (!testUrl.startsWith('http')) {
  console.error('❌ Please provide a valid URL');
  console.log('Usage: node test-extraction.js <url>');
  process.exit(1);
}

console.log('🧪 Testing Hybrid Article Extraction\n');
console.log('📰 URL:', testUrl);
console.log('⏳ Starting extraction...\n');

const extractor = new ContentExtractor();

extractor.extractArticleContent(testUrl)
  .then(result => {
    console.log('\n✅ EXTRACTION COMPLETE\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 Results:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Method:        ', result.extractionMethod?.toUpperCase() || 'UNKNOWN');
    console.log('Word Count:    ', result.wordCount);
    console.log('Reading Time:  ', result.readingTime, 'minutes');
    console.log('Content Length:', result.fullContent.length, 'characters');
    console.log('Is Full Article:', result.isFullArticle ? 'Yes' : 'No');
    console.log('Featured Image:', result.featuredImage || 'None');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    if (result.wordCount > 100) {
      console.log('\n✅ SUCCESS: Extracted full article content');
    } else if (result.wordCount > 0) {
      console.log('\n⚠️ WARNING: Extracted partial content only');
    } else {
      console.log('\n❌ FAILED: No content extracted');
    }

    // Show first 500 characters of content
    console.log('\n📄 Content Preview (first 500 chars):');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(result.cleanedContent.substring(0, 500) + '...');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  })
  .catch(error => {
    console.error('\n❌ EXTRACTION FAILED\n');
    console.error('Error:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  });
