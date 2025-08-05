import { Card, CardContent } from "@/components/ui/card";
import { CompactCreditStatus } from "@/components/ModernCreditStatus";
import { FolderOpen, CheckCircle, Clock, CreditCard } from "lucide-react";
import type { Project } from "@/types/project";

interface StatsGridProps {
  projects: Project[];
  isLoading?: boolean;
}

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: 'blue' | 'green' | 'purple' | 'gray';
  subtitle?: string;
  children?: React.ReactNode;
}

function StatCard({ title, value, icon, color, subtitle, children }: StatCardProps) {
  const colorClasses = {
    blue: "bg-blue-100 text-blue-600 group-hover:bg-blue-200",
    green: "bg-emerald-100 text-emerald-600 group-hover:bg-emerald-200", 
    purple: "bg-violet-100 text-violet-600 group-hover:bg-violet-200",
    gray: "bg-slate-100 text-slate-600 group-hover:bg-slate-200"
  };

  return (
    <Card className="group hover:shadow-lg transition-all duration-200 hover:-translate-y-1 border-slate-200/60">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex-1">
            <p className="text-sm font-medium text-slate-600 mb-1">{title}</p>
            {children ? children : (
              <>
                <p className="text-2xl font-bold text-slate-900">{value}</p>
                {subtitle && (
                  <p className="text-xs text-slate-500 mt-1">{subtitle}</p>
                )}
              </>
            )}
          </div>
          <div className={`p-3 rounded-xl transition-colors ${colorClasses[color]}`}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function StatCardSkeleton() {
  return (
    <Card className="animate-pulse">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="h-4 bg-slate-200 rounded w-16 mb-2"></div>
            <div className="h-8 bg-slate-200 rounded w-12"></div>
          </div>
          <div className="w-12 h-12 bg-slate-200 rounded-xl"></div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function StatsGrid({ projects, isLoading }: StatsGridProps) {
  if (isLoading) {
    return (
      <section className="mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
      </section>
    );
  }

  const totalProjects = projects.length;
  const completedProjects = projects.filter(p => p.status === 'concluido').length;
  const inProgressProjects = projects.filter(p => p.status !== 'concluido').length;

  return (
    <section className="mb-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total de Projetos"
          value={totalProjects}
          icon={<FolderOpen className="h-6 w-6" />}
          color="blue"
          subtitle="Todos os projetos"
        />
        
        <StatCard
          title="Concluídos"
          value={completedProjects}
          icon={<CheckCircle className="h-6 w-6" />}
          color="green"
          subtitle="Prontos para usar"
        />
        
        <StatCard
          title="Em Andamento"
          value={inProgressProjects}
          icon={<Clock className="h-6 w-6" />}
          color="purple"
          subtitle="Em desenvolvimento"
        />
        
        <StatCard
          title="Créditos"
          value=""
          icon={<CreditCard className="h-6 w-6" />}
          color="gray"
        >
          <CompactCreditStatus />
        </StatCard>
      </div>
    </section>
  );
}