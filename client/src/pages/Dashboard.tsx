import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useProjects } from "@/hooks/useProjects";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/layout/Header";
import CreateProjectModal from "@/components/projects/CreateProjectModal";
import HeroSection from "@/components/dashboard/HeroSection";
import StatsGrid from "@/components/dashboard/StatsGrid";
import ProjectsSection from "@/components/dashboard/ProjectsSection";

export default function Dashboard() {
  const { isAuthenticated, isLoading } = useAuth();
  const { projects, isLoading: projectsLoading, error } = useProjects();
  const { toast } = useToast();
  const [createModalOpen, setCreateModalOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-3 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 text-lg">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header onNewProject={() => setCreateModalOpen(true)} />
      
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <HeroSection onCreateProject={() => setCreateModalOpen(true)} />
        
        <StatsGrid projects={projects} isLoading={projectsLoading} />
        
        <ProjectsSection 
          projects={projects}
          isLoading={projectsLoading}
          error={error}
          onCreateProject={() => setCreateModalOpen(true)}
        />
      </main>

      <CreateProjectModal 
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
      />
    </div>
  );
}