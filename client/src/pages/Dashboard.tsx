import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useProjects } from "@/hooks/useProjects";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/layout/Header";
import StatsGrid from "@/components/projects/StatsGrid";
import ProjectCard from "@/components/projects/ProjectCard";
import CreateProjectModal from "@/components/projects/CreateProjectModal";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, FolderOpen } from "lucide-react";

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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando...</p>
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
    <div className="min-h-screen bg-gray-50">
      <Header onNewProject={() => setCreateModalOpen(true)} />
      
      <main className="max-w-7xl mx-auto p-6">
        {/* Stats grid com status de créditos */}
        <div className="mb-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border p-4">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Total de projetos: <span className="font-semibold text-gray-900">{projects.length}</span>
                </div>
                <div className="text-sm text-gray-600">
                  Concluídos: <span className="font-semibold text-green-600">
                    {projects.filter(p => p.status === 'concluido').length}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div>
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg shadow-sm border border-blue-200 p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">✨</span>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900">Créditos IA</div>
                  <div className="text-xs text-gray-600">Sistema inteligente ativo</div>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-600">Status:</span>
                  <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">
                    ✓ Funcionando
                  </span>
                </div>
                
                <div className="text-xs text-gray-600 leading-relaxed">
                  Use créditos para gerar conteúdo com IA. O sistema controla automaticamente o uso para garantir qualidade e performance.
                </div>
                
                <div className="mt-3 p-2 bg-white/60 rounded border border-blue-200">
                  <div className="text-xs text-blue-700 font-medium mb-1">💡 Como usar seus créditos:</div>
                  <div className="text-xs text-blue-600 space-y-1">
                    <div className="flex justify-between">
                      <span>• Gerar conteúdo</span>
                      <span className="font-medium">1 crédito</span>
                    </div>
                    <div className="flex justify-between">
                      <span>• Criar estratégias</span>
                      <span className="font-medium">5 créditos</span>
                    </div>
                    <div className="flex justify-between">
                      <span>• Fazer propostas</span>
                      <span className="font-medium">2 créditos</span>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-blue-500 italic">
                    💫 Cada operação cria conteúdo profissional com IA
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mb-6">
          <div className="bg-white rounded-lg shadow-sm border p-4" style={{ display: 'none' }}>
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Total de projetos: <span className="font-semibold text-gray-900">{projects.length}</span>
              </div>
              <div className="text-sm text-gray-600">
                Concluídos: <span className="font-semibold text-green-600">
                  {projects.filter(p => p.status === 'concluido').length}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Meus Projetos</h2>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
                <Input
                  placeholder="Buscar projetos..."
                  className="pl-10 w-64"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filtrar por status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os status</SelectItem>
                  <SelectItem value="briefing">Briefing</SelectItem>
                  <SelectItem value="conteudo">Conteúdo</SelectItem>
                  <SelectItem value="template">Template</SelectItem>
                  <SelectItem value="prompt">Prompt</SelectItem>
                  <SelectItem value="concluido">Concluídos</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {projectsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <Card key={i} className="border border-gray-200">
                  <CardContent className="p-6">
                    <div className="animate-pulse space-y-4">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      <div className="h-2 bg-gray-200 rounded"></div>
                      <div className="h-8 bg-gray-200 rounded"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {/* Create New Project Card */}
              <Card 
                className="border-2 border-dashed border-gray-200 hover:border-primary/30 hover:bg-primary/5 transition-colors cursor-pointer group"
                onClick={() => setCreateModalOpen(true)}
              >
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
                    <Plus className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Criar Novo Projeto</h3>
                  <p className="text-sm text-gray-500">Comece um novo projeto do zero</p>
                </CardContent>
              </Card>

              {/* Project Cards */}
              {filteredProjects.map(project => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-64 h-48 mx-auto mb-8 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl flex items-center justify-center">
                <FolderOpen className="w-24 h-24 text-blue-400" />
              </div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-4">
                {searchTerm || statusFilter !== "all" ? "Nenhum projeto encontrado" : "Crie seu primeiro projeto"}
              </h3>
              <p className="text-gray-600 mb-8 max-w-md mx-auto">
                {searchTerm || statusFilter !== "all" 
                  ? "Tente ajustar os filtros para encontrar o que você procura."
                  : "Transforme dados da sua empresa em sites profissionais usando o poder da inteligência artificial"
                }
              </p>
              {(!searchTerm && statusFilter === "all") && (
                <Button 
                  onClick={() => setCreateModalOpen(true)}
                  className="bg-gradient-to-r from-primary to-primary-600 text-white hover:opacity-90"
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
