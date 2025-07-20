import { Card, CardContent } from "@/components/ui/card";
import { FolderOpen, CheckCircle, Clock, FileText } from "lucide-react";
import type { Project } from "@/types/project";

interface StatsGridProps {
  projects: Project[];
}

export default function StatsGrid({ projects }: StatsGridProps) {
  const totalProjects = projects.length;
  const completedProjects = projects.filter(p => p.status === 'concluido').length;
  const inProgressProjects = projects.filter(p => ['conteudo', 'template', 'prompt'].includes(p.status)).length;
  const draftProjects = projects.filter(p => p.status === 'briefing').length;

  const stats = [
    {
      title: "Total de Projetos",
      value: totalProjects,
      icon: FolderOpen,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600"
    },
    {
      title: "Concluídos",
      value: completedProjects,
      icon: CheckCircle,
      iconBg: "bg-green-50",
      iconColor: "text-green-600"
    },
    {
      title: "Em Andamento",
      value: inProgressProjects,
      icon: Clock,
      iconBg: "bg-yellow-50",
      iconColor: "text-yellow-600"
    },
    {
      title: "Rascunhos",
      value: draftProjects,
      icon: FileText,
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      {stats.map((stat, index) => (
        <Card key={index} className="border border-gray-200 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${stat.iconBg}`}>
                <stat.icon className={`w-6 h-6 ${stat.iconColor}`} />
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</div>
            <div className="text-sm text-gray-500">{stat.title}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
