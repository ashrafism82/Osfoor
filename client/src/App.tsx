import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "./contexts/ThemeContext";
// AuthProvider import removed - authentication disabled
import { useEffect } from "react";
import { initGA } from "./lib/analytics";
import { initGTM } from "./lib/gtm";
import { useAnalytics } from "./hooks/use-analytics";
import { useGTM } from "./hooks/use-gtm";
import HomePage from "@/components/HomePage";
import NotFound from "@/pages/not-found";
import SimpleCategoryPage from "@/pages/SimpleCategoryPage";
import AdminControlledCategoryPage from "@/pages/AdminControlledCategoryPage";
import SportsPage from "@/pages/SportsPage";
import TechnologyPage from "@/pages/TechnologyPage";
import EntertainmentPage from "@/pages/EntertainmentPage";
import BusinessPage from "@/pages/BusinessPage";
import YouTubePage from "@/pages/YouTubePage";
import TwitterPage from "@/pages/TwitterPage";
import ReligionPage from "@/pages/ReligionPage";
import SciencePage from "@/pages/SciencePage";
import HealthPage from "@/pages/HealthPage";
import CulturePage from "@/pages/CulturePage";
import PoliticsPage from "@/pages/PoliticsPage";
import CountriesPage from "@/pages/CountriesPage";
import ContactUsPage from "@/pages/ContactUsPage";
import PrivacyPolicyPage from "@/pages/PrivacyPolicyPage";
import TermsOfServicePage from "@/pages/TermsOfServicePage";

import AdminMainPage from "@/pages/admin/AdminMainPage";
import { AdminLoginPage } from "@/pages/admin/AdminLoginPage";
import AdminProfilePage from "@/pages/admin/AdminProfilePage";
import UsersManagementPage from "@/pages/admin/UsersManagementPage";
import ArabicNewsManagementPage from "@/pages/admin/ArabicNewsManagementPage";
import YouTubeManagementPage from "@/pages/admin/YouTubeManagementPage";

import TwitterManagementPage from "@/pages/admin/TwitterManagementPage";
import SimpleTwitterManagementPage from "@/pages/admin/SimpleTwitterManagementPage";
import AnalyticsPage from "@/pages/admin/AnalyticsPage";
import NewCategoriesManagementPage from "@/pages/admin/NewCategoriesManagementPage";
import AdminSettingsPage from "@/pages/admin/AdminSettingsPage";
import AdsManagementPage from "@/pages/admin/AdsManagementPage";
import AdManagementPageNew from "@/pages/admin/AdManagementPageNew";
import CountriesManagementPage from "@/pages/admin/CountriesManagementPage";
import ContactMessagesPage from "@/pages/admin/ContactMessagesPage";
import CategoryPage from "@/pages/CategoryPage";
import CountryPage from "@/pages/CountryPage";

import BlogPage from "@/pages/BlogPage";
import BlogPostPage from "@/pages/BlogPostPage";
import ArabicBlogPage from "@/pages/ArabicBlogPage";
// import ArabicBlogManagementPage from "@/pages/admin/ArabicBlogManagementPage";
import { ProductBlogManagementPage } from "@/pages/admin/ProductBlogManagementPage";
import { ExperimentsManagementPage } from "@/pages/admin/ExperimentsManagementPage";
import ExperimentsPage from "@/pages/ExperimentsPage";
import AdvertisersPage from "@/pages/AdvertisersPage";
// Timeline functionality removed per user request
import { NavigationManagementPage } from "@/pages/admin/NavigationManagementPage";
import RolePermissionsPage from "@/pages/admin/RolePermissionsPage";
import SearchResultsPage from "@/pages/SearchResultsPage";
import ArticlePageMockup from "@/pages/ArticlePageMockup";
import { ArticlePage } from "@/pages/ArticlePage";

function Router() {
  // Track page views when routes change
  useAnalytics();
  useGTM();
  
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/news" component={PoliticsPage} />
      <Route path="/politics" component={PoliticsPage} />
      <Route path="/general" component={PoliticsPage} />
      <Route path="/business" component={BusinessPage} />
      <Route path="/sports" component={SportsPage} />
      <Route path="/technology" component={TechnologyPage} />
      <Route path="/entertainment" component={EntertainmentPage} />
      <Route path="/science">
        {() => <AdminControlledCategoryPage category="science" />}
      </Route>
      <Route path="/health">
        {() => <AdminControlledCategoryPage category="health" />}
      </Route>
      <Route path="/culture">
        {() => <AdminControlledCategoryPage category="culture" />}
      </Route>
      <Route path="/religion">
        {() => <AdminControlledCategoryPage category="religion" />}
      </Route>
      <Route path="/youtube" component={YouTubePage} />
      <Route path="/twitter" component={TwitterPage} />
      
      {/* Legacy Arabic routes */}
      <Route path="/category/رياضة" component={SportsPage} />
      <Route path="/category/تكنولوجيا" component={TechnologyPage} />
      <Route path="/category/ترفيه" component={EntertainmentPage} />
      <Route path="/category/أعمال" component={BusinessPage} />
      <Route path="/category/يوتيوب" component={YouTubePage} />
      <Route path="/category/تويتر" component={TwitterPage} />
      <Route path="/category/دين">
        {() => <AdminControlledCategoryPage category="religion" />}
      </Route>
      <Route path="/category/علوم">
        {() => <AdminControlledCategoryPage category="science" />}
      </Route>
      <Route path="/category/صحة">
        {() => <AdminControlledCategoryPage category="health" />}
      </Route>
      <Route path="/category/ثقافة">
        {() => <AdminControlledCategoryPage category="culture" />}
      </Route>
      <Route path="/countries" component={CountriesPage} />
      
      {/* All 22 Arab Countries */}
      <Route path="/countries/saudi-arabia">
        {() => <CountryPage countryId="saudi-arabia" />}
      </Route>
      <Route path="/countries/uae">
        {() => <CountryPage countryId="uae" />}
      </Route>
      <Route path="/countries/egypt">
        {() => <CountryPage countryId="egypt" />}
      </Route>
      <Route path="/countries/qatar">
        {() => <CountryPage countryId="qatar" />}
      </Route>
      <Route path="/countries/kuwait">
        {() => <CountryPage countryId="kuwait" />}
      </Route>
      <Route path="/countries/bahrain">
        {() => <CountryPage countryId="bahrain" />}
      </Route>
      <Route path="/countries/oman">
        {() => <CountryPage countryId="oman" />}
      </Route>
      <Route path="/countries/jordan">
        {() => <CountryPage countryId="jordan" />}
      </Route>
      <Route path="/countries/lebanon">
        {() => <CountryPage countryId="lebanon" />}
      </Route>
      <Route path="/countries/syria">
        {() => <CountryPage countryId="syria" />}
      </Route>
      <Route path="/countries/palestine">
        {() => <CountryPage countryId="palestine" />}
      </Route>
      <Route path="/countries/iraq">
        {() => <CountryPage countryId="iraq" />}
      </Route>
      <Route path="/countries/libya">
        {() => <CountryPage countryId="libya" />}
      </Route>
      <Route path="/countries/tunisia">
        {() => <CountryPage countryId="tunisia" />}
      </Route>
      <Route path="/countries/algeria">
        {() => <CountryPage countryId="algeria" />}
      </Route>
      <Route path="/countries/morocco">
        {() => <CountryPage countryId="morocco" />}
      </Route>
      <Route path="/countries/sudan">
        {() => <CountryPage countryId="sudan" />}
      </Route>
      <Route path="/countries/somalia">
        {() => <CountryPage countryId="somalia" />}
      </Route>
      <Route path="/countries/djibouti">
        {() => <CountryPage countryId="djibouti" />}
      </Route>
      <Route path="/countries/comoros">
        {() => <CountryPage countryId="comoros" />}
      </Route>
      <Route path="/countries/mauritania">
        {() => <CountryPage countryId="mauritania" />}
      </Route>
      <Route path="/countries/yemen">
        {() => <CountryPage countryId="yemen" />}
      </Route>
      <Route path="/contact" component={ContactUsPage} />
      <Route path="/privacy" component={PrivacyPolicyPage} />
      <Route path="/terms" component={TermsOfServicePage} />
      <Route path="/advertisers" component={AdvertisersPage} />
      <Route path="/search" component={SearchResultsPage} />
      
      {/* Article Pages */}
      <Route path="/مقال/:id">
        {(params) => <ArticlePage />}
      </Route>
      <Route path="/مقال/mockup" component={ArticlePageMockup} />

      
      {/* Blog Routes - Arabic Blog as Primary */}
      <Route path="/blog" component={ArabicBlogPage} />
      <Route path="/مدونة" component={ArabicBlogPage} />
      <Route path="/blog/:slug">
        {(params) => <BlogPostPage slug={params.slug} />}
      </Route>
      
      {/* Experiments Page */}
      <Route path="/experiments" component={ExperimentsPage} />
      <Route path="/تجارب" component={ExperimentsPage} />
      
      {/* Timeline functionality removed per user request */}
      
      <Route path="/admin/login" component={AdminLoginPage} />
      <Route path="/admin" component={AdminMainPage} />
      <Route path="/admin/profile" component={AdminProfilePage} />
      <Route path="/admin/users" component={UsersManagementPage} />
      <Route path="/admin/news" component={ArabicNewsManagementPage} />
      <Route path="/admin/navigation" component={NavigationManagementPage} />

      <Route path="/admin/youtube" component={YouTubeManagementPage} />
      <Route path="/admin/twitter" component={SimpleTwitterManagementPage} />

      <Route path="/admin/youtube-management" component={YouTubeManagementPage} />
      <Route path="/admin/twitter-management" component={TwitterManagementPage} />
      <Route path="/admin/analytics" component={AnalyticsPage} />
      <Route path="/admin/categories" component={NewCategoriesManagementPage} />
      <Route path="/admin/countries" component={CountriesManagementPage} />
      <Route path="/admin/contact-messages" component={ContactMessagesPage} />

      {/* <Route path="/admin/arabic-blog" component={ArabicBlogManagementPage} /> */}
      <Route path="/admin/product-blog" component={ProductBlogManagementPage} />
      <Route path="/admin/experiments" component={ExperimentsManagementPage} />

      <Route path="/admin/ads-new" component={AdManagementPageNew} />
      <Route path="/admin/role-permissions" component={RolePermissionsPage} />
      <Route path="/admin/settings" component={AdminSettingsPage} />
      <Route path="/category/:category">
        {(params) => <SimpleCategoryPage category={params.category} />}
      </Route>
      <Route path="/category/:id">
        {(params) => <CategoryPage categoryId={params.id} />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Initialize Google Tag Manager and Analytics when app loads
  useEffect(() => {
    // Initialize Google Tag Manager
    initGTM();
    
    // Also initialize Google Analytics if configured
    const hasGAKey = import.meta.env.VITE_GA_MEASUREMENT_ID || 
                     import.meta.env.VITE_GA_ID ||
                     import.meta.env.VITE_GTAG_ID;
    
    if (hasGAKey) {
      initGA();
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
