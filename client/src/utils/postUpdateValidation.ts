/**
 * Post-Update Validation System
 * Automatically runs after any component update to prevent page loading/reverting issues
 */

import { pageValidation } from './pageValidation';

interface ValidationConfig {
  componentName: string;
  expectedElements: string[];
  criticalChecks: (() => boolean)[];
}

class PostUpdateValidationSystem {
  private validationConfigs: Map<string, ValidationConfig> = new Map();
  private isValidating = false;
  private validationHistory: Array<{ timestamp: number; result: boolean; component: string }> = [];

  constructor() {
    this.setupValidationConfigs();
    this.startContinuousValidation();
  }

  private setupValidationConfigs() {
    // HomePage validation config
    this.validationConfigs.set('HomePage', {
      componentName: 'HomePage',
      expectedElements: ['header', 'main', 'footer'],
      criticalChecks: [
        () => document.querySelector('header') !== null,
        () => document.querySelector('main') !== null,
        () => document.querySelector('footer') !== null,
        () => document.querySelector('nav a[href="/"]') !== null, // Homepage link check
        () => document.querySelector('.category-columns') !== null || document.querySelector('[class*="category"]') !== null
      ]
    });

    // Header validation config
    this.validationConfigs.set('Header', {
      componentName: 'Header',
      expectedElements: ['nav', 'logo', 'search'],
      criticalChecks: [
        () => document.querySelector('nav') !== null,
        () => document.querySelector('a[href="/"]') !== null, // Homepage link
        () => document.querySelector('a[href="/politics"]') !== null, // Politics link
        () => document.querySelector('button[class*="search"], input[type="search"], .search') !== null,
        () => document.querySelectorAll('nav a').length >= 5 // Minimum navigation items
      ]
    });

    // CategoryColumns validation config
    this.validationConfigs.set('CategoryColumns', {
      componentName: 'CategoryColumns',
      expectedElements: ['categories', 'news-items'],
      criticalChecks: [
        () => document.querySelector('[class*="categor"]') !== null,
        () => document.querySelectorAll('[class*="categor"] [class*="card"], [class*="categor"] [class*="item"]').length > 0,
        () => document.querySelector('[class*="news"], [class*="article"]') !== null || document.querySelector('h1, h2, h3').textContent?.includes('عصفور') || false
      ]
    });
  }

  public async validateComponent(componentName: string): Promise<boolean> {
    if (this.isValidating) return true;

    const config = this.validationConfigs.get(componentName);
    if (!config) {
      console.warn(`No validation config found for ${componentName}`);
      return true;
    }

    this.isValidating = true;

    try {
      // Wait for DOM to stabilize
      await this.waitForDOMStability();

      // Run critical checks
      const checkResults = config.criticalChecks.map(check => {
        try {
          return check();
        } catch (error) {
          console.warn(`Validation check failed for ${componentName}:`, error);
          return false;
        }
      });

      const isValid = checkResults.every(result => result === true);

      // Record validation result
      this.validationHistory.push({
        timestamp: Date.now(),
        result: isValid,
        component: componentName
      });

      // Keep only last 50 validation records
      if (this.validationHistory.length > 50) {
        this.validationHistory = this.validationHistory.slice(-50);
      }

      if (!isValid) {
        console.error(`Validation failed for ${componentName}`, {
          failedChecks: checkResults.map((result, index) => ({ check: index, passed: result })),
          config
        });
        
        // Trigger page validation protocol
        pageValidation.validateComponent(componentName, { isValid: false });
        
        // Attempt recovery
        await this.attemptRecovery(componentName);
      }

      return isValid;
    } finally {
      this.isValidating = false;
    }
  }

  private async waitForDOMStability(): Promise<void> {
    return new Promise((resolve) => {
      let timeoutId: NodeJS.Timeout;
      let observer: MutationObserver;

      const checkStability = () => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          observer.disconnect();
          resolve();
        }, 100); // Wait 100ms of stability
      };

      observer = new MutationObserver(checkStability);
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true
      });

      checkStability();

      // Maximum wait time
      setTimeout(() => {
        observer.disconnect();
        clearTimeout(timeoutId);
        resolve();
      }, 2000);
    });
  }

  private async attemptRecovery(componentName: string): Promise<void> {
    console.log(`Attempting recovery for ${componentName}`);

    // Clear any cached states
    pageValidation.clearComponentStates();

    // Force a small delay to allow re-render
    await new Promise(resolve => setTimeout(resolve, 50));

    // Trigger a forced validation after recovery attempt
    setTimeout(() => {
      this.validateComponent(componentName);
    }, 200);
  }

  private startContinuousValidation(): void {
    // Set up interval validation for critical components
    setInterval(() => {
      if (!this.isValidating) {
        this.validateComponent('HomePage');
      }
    }, 5000); // Every 5 seconds

    // Set up validation on route changes
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;

    history.pushState = function(state, title, url) {
      originalPushState.call(history, state, title, url);
      setTimeout(() => postUpdateValidation.validateComponent('HomePage'), 100);
    };

    history.replaceState = function(state, title, url) {
      originalReplaceState.call(history, state, title, url);
      setTimeout(() => postUpdateValidation.validateComponent('HomePage'), 100);
    };

    // Listen for popstate events (back/forward)
    window.addEventListener('popstate', () => {
      setTimeout(() => this.validateComponent('HomePage'), 100);
    });
  }

  public getValidationHistory(): Array<{ timestamp: number; result: boolean; component: string }> {
    return [...this.validationHistory];
  }

  public getValidationStats(): { totalValidations: number; successRate: number; recentFailures: number } {
    const total = this.validationHistory.length;
    const successes = this.validationHistory.filter(v => v.result).length;
    const recentFailures = this.validationHistory
      .filter(v => Date.now() - v.timestamp < 60000 && !v.result)
      .length;

    return {
      totalValidations: total,
      successRate: total > 0 ? (successes / total) * 100 : 100,
      recentFailures
    };
  }

  // Method to manually trigger validation for specific components
  public async validateAllComponents(): Promise<boolean> {
    const components = ['HomePage', 'Header', 'CategoryColumns'];
    const results = await Promise.all(
      components.map(component => this.validateComponent(component))
    );
    
    return results.every(result => result === true);
  }

  // Emergency recovery method
  public async emergencyRecovery(): Promise<void> {
    console.log('Initiating emergency recovery protocol');
    
    // Clear all validation states
    this.validationHistory = [];
    pageValidation.clearComponentStates();
    
    // Force page reload if critical failures persist
    const stats = this.getValidationStats();
    if (stats.recentFailures > 3) {
      console.warn('Multiple recent failures detected, considering page refresh');
      // Could trigger a gentle page refresh here if needed
    }
  }
}

export const postUpdateValidation = new PostUpdateValidationSystem();

// Auto-validate on page load
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    postUpdateValidation.validateAllComponents();
  }, 1000);
});

export default postUpdateValidation;