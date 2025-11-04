import React, { Suspense } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { NotificationProvider } from "@/hooks/use-notification";
import { useAuth } from "@/hooks/useAuth";
const Landing = React.lazy(() => import("@/pages/Landing"));
const Login = React.lazy(() => import("@/pages/Login"));
const Register = React.lazy(() => import("@/pages/Register"));
const ResetPassword = React.lazy(() => import("@/pages/ResetPassword"));
const PartnershipValidation = React.lazy(() => import("@/pages/partnership/Validation"));
const PartnershipRegister = React.lazy(() => import("@/pages/partnership/Register"));
const PartnershipPlans = React.lazy(() => import("@/pages/partnership/Plans"));
const PartnershipLogin = React.lazy(() => import("@/pages/partnership/Login"));
const Dashboard = React.lazy(() => import("@/pages/Dashboard"));
const Profile = React.lazy(() => import("@/pages/Profile"));
const Settings = React.lazy(() => import("@/pages/Settings"));
const Briefing = React.lazy(() => import("@/pages/project/Briefing"));
const BriefingNew = React.lazy(() => import("@/pages/project/BriefingNew"));
const Content = React.lazy(() => import("@/pages/project/Content"));
const Prompt = React.lazy(() => import("@/pages/project/Prompt"));
const EditProject = React.lazy(() => import("@/pages/project/Edit"));
const NotFound = React.lazy(() => import("@/pages/not-found"));
const MonthlyLimitsTest = React.lazy(() => import("@/pages/MonthlyLimitsTest"));
const CreditTest = React.lazy(() => import("@/pages/CreditTest"));
import { Spinner } from "@/components/ui/spinner";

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
    <Suspense fallback={<div className="p-4"><Spinner /></div>}>
      <Switch>
      {/* Partnership routes - always accessible */}
      <Route path="/parceiros/validacao" component={PartnershipValidation} />
      <Route path="/parceiros/registro" component={PartnershipRegister} />
      <Route path="/parceiros/planos" component={PartnershipPlans} />
      <Route path="/parceiros/login" component={PartnershipLogin} />
      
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
          <Route path="/projeto/:id/editar" component={EditProject} />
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
    </Suspense>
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
