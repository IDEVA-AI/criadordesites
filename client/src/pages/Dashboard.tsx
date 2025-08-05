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
import { Plus, Search, FolderOpen, Sparkles, TrendingUp, Target, Zap } from "lucide-react";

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
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 via-blue-600 to-purple-600 bg-clip-text text-transparent">
              Criador de Sites IA
            </h1>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Transforme suas ideias em sites profissionais com o poder da inteligência artificial. 
              Crie, personalize e publique em minutos.
            </p>
          </div>
        </div>

        {/* Stats and Credits Grid */}
        <div className="mb-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Stats */}
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200/50 hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-500 rounded-lg">
                    <FolderOpen className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-emerald-700">Total de Projetos</p>
                    <p className="text-2xl font-bold text-emerald-900">{projects.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200/50 hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500 rounded-lg">
                    <Target className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-blue-700">Concluídos</p>
                    <p className="text-2xl font-bold text-blue-900">
                      {projects.filter(p => p.status === 'concluido').length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200/50 hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-500 rounded-lg">
                    <TrendingUp className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-purple-700">Em Andamento</p>
                    <p className="text-2xl font-bold text-purple-900">
                      {projects.filter(p => p.status !== 'concluido').length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Credit Status */}
          <div className="flex justify-center">
            <CompactCreditStatus />
          </div>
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