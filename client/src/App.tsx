import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import HomePage from "@/components/HomePage";
import NotFound from "@/pages/not-found";
import CategoryPage from "@/pages/CategoryPage";
import ReligionPage from "@/pages/ReligionPage";
import SciencePage from "@/pages/SciencePage";
import HealthPage from "@/pages/HealthPage";
import CulturePage from "@/pages/CulturePage";

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/category/دين" component={ReligionPage} />
      <Route path="/category/علوم" component={SciencePage} />
      <Route path="/category/صحة" component={HealthPage} />
      <Route path="/category/ثقافة" component={CulturePage} />
      <Route path="/category/:category">
        {(params) => <CategoryPage category={params.category} />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
