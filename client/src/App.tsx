import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { NotificationProvider } from "@/hooks/use-notification";
import { useAuth } from "@/hooks/useAuth";
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import ResetPassword from "@/pages/ResetPassword";
import PartnershipValidation from "@/pages/partnership/Validation";
import PartnershipRegister from "@/pages/partnership/Register";
import PartnershipPlans from "@/pages/partnership/Plans";
import PartnershipLogin from "@/pages/partnership/Login";
import Dashboard from "@/pages/Dashboard";
import Profile from "@/pages/Profile";
import Settings from "@/pages/Settings";
import Briefing from "@/pages/project/Briefing";
import BriefingNew from "@/pages/project/BriefingNew";
import Content from "@/pages/project/Content";
import Prompt from "@/pages/project/Prompt";
import NotFound from "@/pages/not-found";
import MonthlyLimitsTest from "@/pages/MonthlyLimitsTest";
import CreditTest from "@/pages/CreditTest";

function Router() {
  const { isAuthenticated, isLoading, aluno } = useAuth();

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-sm text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      {/* Partnership routes - always accessible */}
      <Route path="/partnership/validation" component={PartnershipValidation} />
      <Route path="/partnership/register" component={PartnershipRegister} />
      <Route path="/partnership/plans" component={PartnershipPlans} />
      <Route path="/partnership/login" component={PartnershipLogin} />
      
      {/* Authenticated users should not see login/register pages */}
      {!isAuthenticated && (
        <>
          <Route path="/login" component={Login} />
          <Route path="/register" component={Register} />
          <Route path="/reset-password" component={ResetPassword} />
        </>
      )}
      
      {/* Protected routes - only for authenticated users */}
      {isAuthenticated ? (
        <>
          <Route path="/" component={Dashboard} />
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/login" component={Dashboard} />
          <Route path="/register" component={Dashboard} />
          <Route path="/profile" component={Profile} />
          <Route path="/settings" component={Settings} />
          <Route path="/projeto/:id/briefing" component={Briefing} />
          <Route path="/projeto/:id/conteudo" component={Content} />
          <Route path="/projeto/:id/prompt" component={Prompt} />
          <Route path="/projects/:id/briefing" component={Briefing} />
          <Route path="/projects/:id/briefing-new" component={BriefingNew} />
          <Route path="/projects/:id/content" component={Content} />
          <Route path="/projects/:id/prompt" component={Prompt} />
          <Route path="/test-monthly-limits" component={MonthlyLimitsTest} />
          <Route path="/test-credits" component={CreditTest} />
        </>
      ) : (
        /* Landing page for non-authenticated users */
        <Route path="/" component={Landing} />
      )}
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <NotificationProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </NotificationProvider>
    </QueryClientProvider>
  );
}

export default App;
