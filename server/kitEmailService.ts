/**
 * Kit Email Marketing Service
 * Handles email subscription, newsletter campaigns, and marketing automation
 * Integration with Kit (formerly ConvertKit) API V4
 */

import fetch from 'node-fetch';

interface KitSubscriber {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  state: 'active' | 'inactive' | 'cancelled';
  created_at: string;
  tags: string[];
  custom_fields: Record<string, any>;
}

interface KitSubscriptionResponse {
  data: KitSubscriber;
  success: boolean;
  message?: string;
}

interface KitCampaign {
  id: string;
  subject: string;
  content: string;
  scheduled_at?: string;
  sent_at?: string;
  status: 'draft' | 'scheduled' | 'sent';
  subscriber_count: number;
  open_rate: number;
  click_rate: number;
}

interface NewsletterSubscription {
  email: string;
  firstName?: string;
  lastName?: string;
  language?: 'ar' | 'en';
  source?: string;
  interests?: string[];
}

class KitEmailService {
  private apiKey: string;
  private baseUrl = 'https://api.kit.com/v4';
  private defaultFormId = process.env.KIT_FORM_ID || '';

  constructor() {
    this.apiKey = process.env.KIT_API_KEY || '';
    
    if (!this.apiKey) {
      console.warn('Kit API key not configured. Email marketing features will be disabled.');
    } else {
      console.log('Kit API Key configured, length:', this.apiKey.length);
      console.log('Kit API Key prefix:', this.apiKey.substring(0, 15) + '...');
    }
  }

  /**
   * Subscribe user to newsletter
   */
  async subscribeToNewsletter(subscription: NewsletterSubscription): Promise<boolean> {
    if (!this.apiKey) {
      console.error('Kit API key not configured');
      return false;
    }

    try {
      // Use Kit V4 Forms API - add subscriber by email to default form
      // If no form ID is configured, we'll use the global subscribers endpoint
      const formId = this.defaultFormId;
      const endpoint = formId ? `${this.baseUrl}/forms/${formId}/subscribers` : `${this.baseUrl}/subscribers`;
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'X-Kit-Api-Key': this.apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email_address: subscription.email,
          first_name: subscription.firstName || '',
          referrer: subscription.source ? `blog-${subscription.source}` : 'osfoor-blog'
        }),
      });

      const result = await response.json() as any;
      
      if (!response.ok) {
        console.error('Kit API subscription error:', result);
        console.error('Response status:', response.status, response.statusText);
        return false;
      }

      console.log(`Successfully subscribed ${subscription.email} to Kit newsletter`);
    console.log('Kit API response:', result);
      return true;

    } catch (error) {
      console.error('Kit subscription error:', error);
      return false;
    }
  }

  /**
   * Unsubscribe user from newsletter
   */
  async unsubscribeFromNewsletter(email: string): Promise<boolean> {
    if (!this.apiKey) {
      console.error('Kit API key not configured');
      return false;
    }

    try {
      // First find the subscriber by email
      const subscriber = await this.findSubscriberByEmail(email);
      if (!subscriber) {
        console.warn(`Subscriber ${email} not found`);
        return false;
      }

      const response = await fetch(`${this.baseUrl}/subscribers/${subscriber.id}/unsubscribe`, {
        method: 'PUT',
        headers: {
          'X-Kit-Api-Key': this.apiKey,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.error('Kit unsubscribe error:', await response.text());
        return false;
      }

      console.log(`Successfully unsubscribed ${email} from Kit newsletter`);
      return true;

    } catch (error) {
      console.error('Kit unsubscribe error:', error);
      return false;
    }
  }

  /**
   * Find subscriber by email address
   */
  private async findSubscriberByEmail(email: string): Promise<KitSubscriber | null> {
    try {
      const response = await fetch(`${this.baseUrl}/subscribers?email_address=${encodeURIComponent(email)}`, {
        headers: {
          'X-Kit-Api-Key': this.apiKey,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        return null;
      }

      const result = await response.json() as { data: KitSubscriber[] };
      return result.data.length > 0 ? result.data[0] : null;

    } catch (error) {
      console.error('Kit find subscriber error:', error);
      return null;
    }
  }

  /**
   * Create email campaign for blog post announcements
   */
  async createBlogPostCampaign(blogPost: {
    title: string;
    excerpt: string;
    slug: string;
    featuredImage?: string;
  }): Promise<string | null> {
    if (!this.apiKey) {
      console.error('Kit API key not configured');
      return null;
    }

    try {
      const htmlContent = this.generateBlogPostEmailHTML(blogPost);
      
      const response = await fetch(`${this.baseUrl}/broadcasts`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subject: `مقال جديد: ${blogPost.title}`,
          content: htmlContent,
          description: blogPost.excerpt,
          public: false,
          published: false, // Save as draft initially
          send_at: null, // Manual send
        }),
      });

      if (!response.ok) {
        console.error('Kit campaign creation error:', await response.text());
        return null;
      }

      const result = await response.json() as { data: { id: string } };
      console.log(`Created Kit campaign for blog post: ${blogPost.title}`);
      return result.data.id;

    } catch (error) {
      console.error('Kit campaign creation error:', error);
      return null;
    }
  }

  /**
   * Send blog post announcement to subscribers
   */
  async sendBlogPostAnnouncement(campaignId: string): Promise<boolean> {
    if (!this.apiKey) {
      console.error('Kit API key not configured');
      return false;
    }

    try {
      const response = await fetch(`${this.baseUrl}/broadcasts/${campaignId}/send`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.error('Kit campaign send error:', await response.text());
        return false;
      }

      console.log(`Successfully sent Kit campaign: ${campaignId}`);
      return true;

    } catch (error) {
      console.error('Kit campaign send error:', error);
      return false;
    }
  }

  /**
   * Get email marketing analytics
   */
  async getEmailAnalytics(): Promise<{
    totalSubscribers: number;
    activeSubscribers: number;
    totalCampaigns: number;
    averageOpenRate: number;
    averageClickRate: number;
  } | null> {
    if (!this.apiKey) {
      return null;
    }

    try {
      // Get subscriber count
      const subscribersResponse = await fetch(`${this.baseUrl}/subscribers?page_size=1`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
      });

      // Get campaign stats
      const campaignsResponse = await fetch(`${this.baseUrl}/broadcasts?page_size=10`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
      });

      if (!subscribersResponse.ok || !campaignsResponse.ok) {
        return null;
      }

      const subscribersData = await subscribersResponse.json() as { pagination: { total: number } };
      const campaignsData = await campaignsResponse.json() as { data: KitCampaign[] };

      const campaigns = campaignsData.data;
      const totalCampaigns = campaigns.length;
      const averageOpenRate = campaigns.reduce((sum, c) => sum + c.open_rate, 0) / totalCampaigns || 0;
      const averageClickRate = campaigns.reduce((sum, c) => sum + c.click_rate, 0) / totalCampaigns || 0;

      return {
        totalSubscribers: subscribersData.pagination.total,
        activeSubscribers: subscribersData.pagination.total, // Kit API doesn't separate active/inactive in pagination
        totalCampaigns,
        averageOpenRate: Math.round(averageOpenRate * 100) / 100,
        averageClickRate: Math.round(averageClickRate * 100) / 100,
      };

    } catch (error) {
      console.error('Kit analytics error:', error);
      return null;
    }
  }

  /**
   * Build subscriber tags based on subscription data
   */
  private buildTags(subscription: NewsletterSubscription): string[] {
    const tags = ['osfoor-blog'];
    
    if (subscription.language) {
      tags.push(`language-${subscription.language}`);
    }
    
    if (subscription.source) {
      tags.push(`source-${subscription.source}`);
    }
    
    if (subscription.interests) {
      subscription.interests.forEach(interest => {
        tags.push(`interest-${interest}`);
      });
    }
    
    return tags;
  }

  /**
   * Generate HTML email content for blog post announcements
   */
  private generateBlogPostEmailHTML(blogPost: {
    title: string;
    excerpt: string;
    slug: string;
    featuredImage?: string;
  }): string {
    const blogUrl = `${process.env.BASE_URL || 'https://osfoor.replit.app'}/blog/${blogPost.slug}`;
    
    return `
    <!DOCTYPE html>
    <html dir="rtl" lang="ar">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${blogPost.title}</title>
        <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; direction: rtl; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .logo { color: #EC4E20; font-size: 24px; font-weight: bold; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 8px; }
            .post-image { width: 100%; max-width: 500px; height: auto; border-radius: 8px; margin-bottom: 20px; }
            .post-title { color: #1a1a1a; font-size: 22px; font-weight: bold; margin-bottom: 15px; }
            .post-excerpt { color: #666; font-size: 16px; margin-bottom: 25px; }
            .cta-button { display: inline-block; background: #EC4E20; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; }
            .footer { text-align: center; margin-top: 30px; color: #888; font-size: 14px; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <div class="logo">عصفور</div>
                <p>منصة الأخبار العربية الذكية</p>
            </div>
            
            <div class="content">
                ${blogPost.featuredImage ? `<img src="${blogPost.featuredImage}" alt="${blogPost.title}" class="post-image">` : ''}
                
                <h1 class="post-title">${blogPost.title}</h1>
                
                <p class="post-excerpt">${blogPost.excerpt}</p>
                
                <a href="${blogUrl}" class="cta-button">اقرأ المقال كاملاً</a>
            </div>
            
            <div class="footer">
                <p>شكراً لاشتراكك في نشرة عصفور الإخبارية</p>
                <p><a href="{{unsubscribe_url}}">إلغاء الاشتراك</a></p>
            </div>
        </div>
    </body>
    </html>`;
  }

  /**
   * Check if Kit API is configured and available
   */
  isConfigured(): boolean {
    return !!this.apiKey;
  }

  /**
   * Test Kit API connection
   */
  async testConnection(): Promise<boolean> {
    if (!this.apiKey) {
      return false;
    }

    try {
      const response = await fetch(`${this.baseUrl}/account`, {
        headers: {
          'X-Kit-Api-Key': this.apiKey,
          'Content-Type': 'application/json',
        },
      });

      return response.ok;
    } catch (error) {
      console.error('Kit connection test failed:', error);
      return false;
    }
  }
}

export const kitEmailService = new KitEmailService();