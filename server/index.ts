import express, { type Request, Response, NextFunction } from "express";
import cookieParser from "cookie-parser";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";

const app = express();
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
          log('🚀 Initializing feed aggregator and translation services...');
          
          // Initialize experiments database
          const { storage } = await import('./storage');
          await storage.initializeExperiments();
          
          // Import and initialize FeedAggregator with factory pattern
          const { feedAggregator } = await import('./feedAggregator');
          const aggregatorInstance = await feedAggregator.getInstance();
          
          // Initialize LiveArabia service
          const { liveArabiaService } = await import('./liveArabiaService');
          
          // Force an initial update to populate feeds immediately
          log('🔄 Running initial feed update to populate content...');
          await aggregatorInstance.updateAllFeeds();
          
          log('✅ Services initialized successfully with feeds loaded');
        } catch (error) {
          console.error('❌ Error initializing services:', error);
          log('⚠️  Services initialization failed, but server is running');
          
          // Retry initialization after delay
          setTimeout(async () => {
            try {
              log('🔄 Retrying services initialization...');
              const { feedAggregator } = await import('./feedAggregator');
              await feedAggregator.getInstance();
              log('✅ Services retry initialization successful');
            } catch (retryError) {
              console.error('❌ Services retry initialization failed:', retryError);
            }
          }, 30000); // Retry after 30 seconds
        }
      }, 5000); // Wait 5 seconds for database connection to stabilize
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
})();
