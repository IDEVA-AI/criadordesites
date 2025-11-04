import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreVertical, Edit, Trash, Eye, FileText, Palette, Rocket, CheckCircle, Building, Zap } from "lucide-react";
import { useLocation } from "wouter";
import { useDeleteProject } from "@/hooks/useProjects";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { Project } from "@/types/project";

interface ProjectCardProps {
  project: Project;
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const [, setLocation] = useLocation();
  const deleteProject = useDeleteProject();

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      'briefing': { label: 'Briefing', variant: 'secondary' as const, className: 'bg-yellow-50 text-yellow-700 border-yellow-200', icon: FileText },
      'conteudo': { label: 'Conteúdo', variant: 'default' as const, className: 'bg-blue-50 text-blue-700 border-blue-200', icon: Edit },
      'template': { label: 'Template', variant: 'outline' as const, className: 'bg-purple-50 text-purple-700 border-purple-200', icon: Palette },
      'prompt': { label: 'Prompt', variant: 'secondary' as const, className: 'bg-orange-50 text-orange-700 border-orange-200', icon: Rocket },
      'concluido': { label: 'Concluído', variant: 'default' as const, className: 'bg-green-50 text-green-700 border-green-200', icon: CheckCircle }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.briefing;
    const IconComponent = config.icon;
    return (
      <Badge variant={config.variant} className={config.className}>
        <IconComponent className="w-3 h-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const getSiteTypeBadge = (siteType: string) => {
    const typeConfig = {
      'corporativo': { label: 'Corporativo', className: 'bg-blue-50 text-blue-700 border-blue-200', icon: Building },
      'servicos': { label: 'Serviços', className: 'bg-purple-50 text-purple-700 border-purple-200', icon: Zap },
      'curso_online': { label: 'Curso Online', className: 'bg-green-50 text-green-700 border-green-200', icon: Building }
    };
    
    const config = typeConfig[siteType as keyof typeof typeConfig] || typeConfig.corporativo;
    const IconComponent = config.icon;
    return (
      <Badge variant="outline" className={config.className}>
        <IconComponent className="w-3 h-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const getProgressPercentage = (step: number) => {
    return (step / 3) * 100;
  };

  const handleEdit = () => {
    setLocation(`/projeto/${project.id}/editar`);
  };

  const handleContinue = () => {
    const stepRoutes = {
      1: 'briefing',
      2: 'conteudo', 
      3: 'prompt'  // Prompt é o último passo
    };
    
    const route = stepRoutes[project.currentStep as keyof typeof stepRoutes] || 'briefing';
    setLocation(`/projeto/${project.id}/${route}`);
  };

  const handleViewPrompt = () => {
    setLocation(`/projeto/${project.id}/prompt`);
  };

  const handleDelete = () => {
    if (window.confirm('Tem certeza que deseja deletar este projeto?')) {
      deleteProject.mutate(project.id);
    }
  };

  const isCompleted = project.status === 'concluido';

  return (
    <Card className="border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-1">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-1">{project.name}</h3>
            <p className="text-sm text-gray-500">{project.clientName}</p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleEdit}>
                <Edit className="mr-2 h-4 w-4" />
                Editar
              </DropdownMenuItem>
              {isCompleted && (
                <DropdownMenuItem onClick={handleViewPrompt}>
                  <Eye className="mr-2 h-4 w-4" />
                  Ver Prompt
                </DropdownMenuItem>
              )}
              <DropdownMenuItem 
                onClick={handleDelete} 
                className="text-red-600 focus:text-red-600"
              >
                <Trash className="mr-2 h-4 w-4" />
                Deletar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        <div className="flex items-center space-x-2 mb-4">
          {getSiteTypeBadge(project.siteType)}
          {getStatusBadge(project.status)}
        </div>
        
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Progresso</span>
            <span className="text-sm text-gray-500">{project.currentStep}/3</span>
          </div>
          <Progress 
            value={getProgressPercentage(project.currentStep)} 
            className={`h-2 ${isCompleted ? '[&>div]:bg-green-500' : ''}`}
          />
        </div>
        
        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
          <span>Criado {formatDistanceToNow(new Date(project.createdAt), { addSuffix: true, locale: ptBR })}</span>
          <span>Atualizado {formatDistanceToNow(new Date(project.updatedAt), { addSuffix: true, locale: ptBR })}</span>
        </div>
        
        <div className="flex space-x-2">
          <Button 
            onClick={isCompleted ? handleViewPrompt : handleContinue}
            className="flex-1 bg-gradient-to-r from-primary to-primary-600 text-white hover:opacity-90 transition-opacity"
          >
            {isCompleted ? 'Ver Prompt' : 'Continuar'}
          </Button>
          <Button variant="outline" onClick={handleEdit}>
            <Edit className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
