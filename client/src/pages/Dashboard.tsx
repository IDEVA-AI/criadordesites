import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useProjects } from "@/hooks/useProjects";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/layout/Header";
import ProjectCard from "@/components/projects/ProjectCard";
import CreateProjectModal from "@/components/projects/CreateProjectModal";
import { CompactCreditStatus } from "@/components/ModernCreditStatus";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, FolderOpen, Sparkles, TrendingUp, Target, Zap, Coins } from "lucide-react";

export default function Dashboard() {
  const { isAuthenticated, isLoading } = useAuth();
  const { projects, isLoading: projectsLoading, error } = useProjects();
  const { toast } = useToast();
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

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
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.clientName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || project.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      <Header onNewProject={() => setCreateModalOpen(true)} />
      
      <main className="max-w-7xl mx-auto p-6">
        {/* Compact Stats Grid */}
        <div className="mb-6 grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {/* Total Projects */}
          <Card className="group hover:shadow-md transition-all duration-200 border-slate-200/60">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-600 mb-1">Total</p>
                  <p className="text-xl font-bold text-slate-900">{projects.length}</p>
                </div>
                <div className="p-2 bg-emerald-100 rounded-lg group-hover:bg-emerald-200 transition-colors">
                  <FolderOpen className="h-4 w-4 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Completed */}
          <Card className="group hover:shadow-md transition-all duration-200 border-slate-200/60">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-600 mb-1">Concluídos</p>
                  <p className="text-xl font-bold text-slate-900">
                    {projects.filter(p => p.status === 'concluido').length}
                  </p>
                </div>
                <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                  <Target className="h-4 w-4 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* In Progress */}
          <Card className="group hover:shadow-md transition-all duration-200 border-slate-200/60">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-600 mb-1">Andamento</p>
                  <p className="text-xl font-bold text-slate-900">
                    {projects.filter(p => p.status !== 'concluido').length}
                  </p>
                </div>
                <div className="p-2 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition-colors">
                  <TrendingUp className="h-4 w-4 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Credits - Redesigned Compact */}
          <Card className="group hover:shadow-md transition-all duration-200 border-slate-200/60">
            <CardContent className="p-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-slate-600">Créditos</p>
                  <Coins className="h-4 w-4 text-emerald-600" />
                </div>
                <CompactCreditStatus />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <Card className="bg-gradient-to-r from-emerald-500 via-blue-500 to-purple-500 p-1 rounded-xl shadow-xl">
            <div className="bg-white rounded-lg p-6">
              <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
                <div className="text-center lg:text-left">
                  <h3 className="text-2xl font-bold text-slate-800 mb-2">
                    Pronto para criar algo incrível?
                  </h3>
                  <p className="text-slate-600">
                    Inicie um novo projeto e deixe a IA criar um site profissional para você
                  </p>
                </div>
                <Button
                  onClick={() => setCreateModalOpen(true)}
                  size="lg"
                  className="bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white font-bold px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                >
                  <Sparkles className="h-5 w-5 mr-2" />
                  Criar Novo Projeto
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Filters and Search */}
        <div className="mb-6">
          <Card className="p-4">
            <div className="flex flex-col lg:flex-row gap-4 items-center">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Buscar por nome do projeto ou cliente..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 border-slate-200 focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full lg:w-48 border-slate-200">
                  <SelectValue placeholder="Filtrar por status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-slate-400"></div>
                      Todos os status
                    </div>
                  </SelectItem>
                  <SelectItem value="briefing">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-yellow-400"></div>
                      Em briefing
                    </div>
                  </SelectItem>
                  <SelectItem value="conteudo">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-400"></div>
                      Em geração de conteúdo
                    </div>
                  </SelectItem>
                  <SelectItem value="prompt">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-purple-400"></div>
                      Em geração de prompt
                    </div>
                  </SelectItem>
                  <SelectItem value="concluido">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-400"></div>
                      Concluído
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <span className="font-medium">{filteredProjects.length}</span>
                <span>de {projects.length} projetos</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Projects Grid */}
        <div className="mb-8">
          {projectsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <Card key={i} className="border border-slate-200">
                  <CardContent className="p-6">
                    <div className="animate-pulse space-y-4">
                      <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                      <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                      <div className="h-2 bg-slate-200 rounded"></div>
                      <div className="h-8 bg-slate-200 rounded"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {/* Create New Project Card */}
              <Card 
                className="border-2 border-dashed border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50/50 transition-all duration-300 cursor-pointer group"
                onClick={() => setCreateModalOpen(true)}
              >
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-emerald-200 transition-colors">
                    <Plus className="w-8 h-8 text-emerald-600" />
                  </div>
                  <h3 className="font-semibold text-slate-800 mb-2">Criar Novo Projeto</h3>
                  <p className="text-sm text-slate-600">Comece um novo projeto do zero</p>
                </CardContent>
              </Card>

              {/* Project Cards */}
              {filteredProjects.map(project => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-64 h-48 mx-auto mb-8 bg-gradient-to-br from-emerald-50 to-blue-100 rounded-2xl flex items-center justify-center">
                <FolderOpen className="w-24 h-24 text-emerald-400" />
              </div>
              <h3 className="text-2xl font-semibold text-slate-800 mb-4">
                {searchTerm || statusFilter !== "all" ? "Nenhum projeto encontrado" : "Crie seu primeiro projeto"}
              </h3>
              <p className="text-slate-600 mb-8 max-w-md mx-auto">
                {searchTerm || statusFilter !== "all" 
                  ? "Tente ajustar os filtros para encontrar o que você procura."
                  : "Transforme dados da sua empresa em sites profissionais usando o poder da inteligência artificial"
                }
              </p>
              {(!searchTerm && statusFilter === "all") && (
                <Button 
                  onClick={() => setCreateModalOpen(true)}
                  className="bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Criar Primeiro Projeto
                </Button>
              )}
            </div>
          )}
        </div>
      </main>

      <CreateProjectModal 
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
      />
    </div>
  );
}