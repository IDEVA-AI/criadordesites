import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ProjectCard from "@/components/projects/ProjectCard";
import { Plus, Search, FolderPlus, AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { Project } from "@/types/project";

interface ProjectCardProps {
  project: Project;
}

interface ProjectsSectionProps {
  projects: Project[];
  isLoading: boolean;
  error: any;
  onCreateProject: () => void;
}

function CreateProjectCard({ onCreateProject }: { onCreateProject: () => void }) {
  return (
    <Card className="border-2 border-dashed border-slate-300 hover:border-blue-400 transition-all duration-200 hover:shadow-lg group cursor-pointer">
      <CardContent 
        className="p-8 flex flex-col items-center justify-center text-center min-h-[280px]"
        onClick={onCreateProject}
      >
        <div className="w-16 h-16 bg-blue-100 group-hover:bg-blue-200 rounded-full flex items-center justify-center mb-4 transition-colors">
          <Plus className="w-8 h-8 text-blue-600" />
        </div>
        
        <h3 className="text-lg font-semibold text-slate-900 mb-2">
          Criar Novo Projeto
        </h3>
        
        <p className="text-slate-600 mb-6 leading-relaxed">
          Inicie um novo projeto e deixe nossa IA criar um site profissional para você
        </p>
        
        <Button className="bg-blue-600 hover:bg-blue-700">
          Começar Agora
        </Button>
      </CardContent>
    </Card>
  );
}

function EmptyState({ onCreateProject }: { onCreateProject: () => void }) {
  return (
    <div className="text-center py-16">
      <div className="w-24 h-24 mx-auto mb-6 text-slate-300">
        <FolderPlus className="w-full h-full" />
      </div>
      
      <h3 className="text-xl font-semibold text-slate-900 mb-3">
        Nenhum projeto ainda
      </h3>
      
      <p className="text-slate-600 mb-8 max-w-md mx-auto leading-relaxed">
        Comece criando seu primeiro site com IA. É rápido, fácil e personalizado para seu negócio.
      </p>
      
      <Button size="lg" onClick={onCreateProject} className="bg-blue-600 hover:bg-blue-700">
        <Plus className="w-5 h-5 mr-2" />
        Criar Primeiro Projeto
      </Button>
    </div>
  );
}

function ErrorState() {
  return (
    <Alert variant="destructive" className="max-w-md mx-auto">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>Erro ao carregar projetos</AlertTitle>
      <AlertDescription>
        Tente novamente em alguns instantes. Se o problema persistir, entre em contato com o suporte.
      </AlertDescription>
    </Alert>
  );
}

export default function ProjectsSection({ 
  projects, 
  isLoading, 
  error, 
  onCreateProject 
}: ProjectsSectionProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Filter projects based on search and status
  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.clientName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || project.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (error) {
    return <ErrorState />;
  }

  return (
    <section>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900 mb-2">
            Seus Projetos
          </h2>
          <p className="text-slate-600">
            Gerencie e acompanhe o progresso dos seus sites
          </p>
        </div>
        
        <Button onClick={onCreateProject} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" />
          Novo Projeto
        </Button>
      </div>

      {/* Search and Filter Bar */}
      {projects.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input
              placeholder="Buscar projetos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="briefing">Briefing</SelectItem>
              <SelectItem value="conteudo">Conteúdo</SelectItem>
              <SelectItem value="prompt">Prompt</SelectItem>
              <SelectItem value="concluido">Concluído</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Projects Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-slate-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-slate-200 rounded w-1/2 mb-4"></div>
                <div className="h-20 bg-slate-200 rounded mb-4"></div>
                <div className="h-8 bg-slate-200 rounded w-1/3"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : projects.length === 0 ? (
        <EmptyState onCreateProject={onCreateProject} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <CreateProjectCard onCreateProject={onCreateProject} />
          
          {filteredProjects.map((project, index) => (
            <div key={project.id} className="slide-up" style={{ "--index": index + 2 } as any}>
              <ProjectCard project={project} />
            </div>
          ))}
        </div>
      )}

      {/* No Results State */}
      {!isLoading && projects.length > 0 && filteredProjects.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 text-slate-300">
            <Search className="w-full h-full" />
          </div>
          <h3 className="text-lg font-medium text-slate-900 mb-2">
            Nenhum projeto encontrado
          </h3>
          <p className="text-slate-500">
            Tente ajustar os filtros ou termos de busca
          </p>
        </div>
      )}
    </section>
  );
}