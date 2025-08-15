import express, { type Request, Response, NextFunction } from "express";
import cookieParser from "cookie-parser";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { initSitemapGeneration } from "./sitemap-generator";

const app = express();

// SSL/HTTPS redirect middleware - MUST be first
app.use((req, res, next) => {
  // Skip SSL redirect in development
  if (app.get("env") === "development") {
    return next();
  }

  // Force HTTPS redirect
  if (req.header('x-forwarded-proto') !== 'https') {
    return res.redirect(301, `https://${req.header('host')}${req.url}`);
  }
  
  // Redirect www to non-www for consistent domain
  if (req.header('host') === 'www.osfoor.news') {
    return res.redirect(301, `https://osfoor.news${req.url}`);
  }
  
  // Set security headers for HTTPS
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Serve uploaded images statically
app.use('/uploaded-images', express.static('client/public/uploaded-images'));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  try {
    const server = await registerRoutes(app);

    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";

      res.status(status).json({ message });
      console.error('Server error:', err);
    });

    // importantly only setup vite in development and after
    // setting up all the other routes so the catch-all route
    // doesn't interfere with the other routes
    if (app.get("env") === "development") {
      await setupVite(app, server);
    } else {
      serveStatic(app);
    }

    // ALWAYS serve the app on port 5000
    // this serves both the API and the client.
    // It is the only port that is not firewalled.
    const port = 5000;
    server.listen({
      port,
      host: "0.0.0.0",
      reusePort: true,
    }, () => {
      log(`serving on port ${port}`);
      
      // Initialize services with proper async patterns after server is running
      setTimeout(async () => {
        try {
          log('🚀 Initializing database and services...');
          
          // First, test database connection
          const { db } = await import('./db');
          await db.execute('SELECT 1 as test');
          log('✅ Database connection verified');
          
          // Initialize experiments database
          const { storage } = await import('./storage');
          await storage.initializeExperiments();
          log('✅ Experiments database initialized');
          
          // Initialize sitemap generation
          initSitemapGeneration();
          log('✅ Sitemap generation initialized');
          
          // Import and initialize FeedAggregator with factory pattern
          log('🔄 Initializing feed aggregator...');
          const { feedAggregator } = await import('./feedAggregator');
          const aggregatorInstance = await feedAggregator.getInstance();
          log('✅ Feed aggregator initialized');
          
          // Initialize LiveArabia service (optional, don't fail if it doesn't exist)
          try {
            const { liveArabiaService } = await import('./liveArabiaService');
            log('✅ LiveArabia service loaded');
          } catch (error) {
            log('⚠️  LiveArabia service not found, continuing without it');
          }
          
          // Force an initial update to populate feeds immediately (async, don't wait)
          log('🔄 Scheduling initial feed update...');
          aggregatorInstance.updateAllFeeds().catch(error => {
            console.error('❌ Initial feed update failed:', error);
          });
          
          log('✅ All services initialized successfully');
        } catch (error) {
          console.error('❌ Error initializing services:', error);
          log('⚠️  Services initialization failed, but server is running');
          
          // Retry initialization after delay with more robust error handling
          setTimeout(async () => {
            try {
              log('🔄 Retrying services initialization...');
              
              // Test database connection again
              const { db } = await import('./db');
              await db.execute('SELECT 1 as test');
              log('✅ Database connection verified on retry');
              
              const { storage } = await import('./storage');
              await storage.initializeExperiments();
              
              const { feedAggregator } = await import('./feedAggregator');
              await feedAggregator.getInstance();
              log('✅ Services retry initialization successful');
            } catch (retryError) {
              console.error('❌ Services retry initialization failed:', retryError);
              log('⚠️  Server running without feed aggregation services');
            }
          }, 15000); // Retry after 15 seconds
        }
      }, 3000); // Wait 3 seconds for database connection to stabilize
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
})();
