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
          
          <div className="flex items-center space-x-2">
            <div className="text-sm text-gray-500 font-medium">
              Etapa {currentStep}/4
            </div>
            <div className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full font-medium">
              {Math.round((currentStep / 4) * 100)}%
            </div>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2 relative overflow-hidden mb-2">
          <div 
            className="h-full bg-gradient-to-r from-primary to-primary-600 rounded-full transition-all duration-500"
            style={{ width: `${getProgressPercentage(currentStep)}%` }}
          />
        </div>
        
        {/* Progress Labels with Icons */}
        <div className="flex justify-between text-xs mt-2">
          {stepLabels.map((label, index) => (
            <div key={label} className="flex items-center space-x-1">
              <div className={`w-3 h-3 rounded-full flex items-center justify-center text-xs ${
                index + 1 === currentStep 
                  ? 'bg-primary text-white' 
                  : index + 1 < currentStep 
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-300 text-gray-500'
              }`}>
                {index + 1 < currentStep ? '✓' : index + 1}
              </div>
              <span className={`${
                index + 1 === currentStep 
                  ? 'font-medium text-primary' 
                  : index + 1 < currentStep 
                    ? 'text-green-600 font-medium'
                    : 'text-gray-500'
              }`}>
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}
