import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import type { Project } from "@/types/project";

interface ProjectHeaderProps {
  project: Project;
  currentStep: number;
}

export default function ProjectHeader({ project, currentStep }: ProjectHeaderProps) {
  const [, setLocation] = useLocation();

  const getProgressPercentage = (step: number) => {
    return (step / 4) * 100;
  };

  const stepLabels = ['Briefing', 'Conteúdo', 'Prompt', 'Concluído'];

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-5xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              onClick={() => setLocation('/')}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-800"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Dashboard</span>
            </Button>
          </div>
          
          <div className="text-center flex-1">
            <h1 className="text-xl font-semibold text-gray-900">{project.name}</h1>
            <p className="text-sm text-gray-500">{project.clientName}</p>
          </div>
          
          <div className="text-sm text-gray-500 font-medium">
            Etapa {currentStep}/4
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2 relative overflow-hidden mb-2">
          <div 
            className="h-full bg-gradient-to-r from-primary to-primary-600 rounded-full transition-all duration-500"
            style={{ width: `${getProgressPercentage(currentStep)}%` }}
          />
        </div>
        
        {/* Progress Labels */}
        <div className="flex justify-between text-xs">
          {stepLabels.map((label, index) => (
            <span 
              key={label}
              className={`${
                index + 1 === currentStep 
                  ? 'font-medium text-primary' 
                  : index + 1 < currentStep 
                    ? 'text-green-600 font-medium'
                    : 'text-gray-500'
              }`}
            >
              {label}
            </span>
          ))}
        </div>
      </div>
    </header>
  );
}
