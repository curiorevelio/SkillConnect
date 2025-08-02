import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";

import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Home from "@/pages/home";
import BrowseExperts from "@/pages/browse-experts";
import ExpertProfile from "@/pages/expert-profile";
import SeekerDashboard from "@/pages/seeker-dashboard";
import ExpertDashboard from "@/pages/expert-dashboard";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      {isLoading ? (
        <Route path="/" component={() => <div className="min-h-screen bg-slate-900 flex items-center justify-center"><div className="text-white">Loading...</div></div>} />
      ) : isAuthenticated ? (
        <>
          <Route path="/" component={Home} />
          <Route path="/browse" component={BrowseExperts} />
          <Route path="/expert/:expertId" component={ExpertProfile} />
          <Route path="/dashboard/seeker" component={SeekerDashboard} />
          <Route path="/dashboard/expert" component={ExpertDashboard} />
        </>
      ) : (
        <>
          <Route path="/" component={Landing} />
          <Route path="/browse" component={BrowseExperts} />
          <Route path="/expert/:expertId" component={ExpertProfile} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-slate-900 text-slate-50">
          <Router />
          <Toaster />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
