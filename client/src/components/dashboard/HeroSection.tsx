import { Button } from "@/components/ui/button";
import { Plus, Sparkles } from "lucide-react";

interface HeroSectionProps {
  onCreateProject: () => void;
}

export default function HeroSection({ onCreateProject }: HeroSectionProps) {
  return (
    <section className="mb-8">
      <div className="bg-gradient-to-r from-blue-50 to-violet-50 rounded-xl border border-blue-200/50 p-6 md:p-8">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-6 w-6 text-blue-600" />
            <span className="text-sm font-medium text-blue-700 bg-blue-100 px-2 py-1 rounded-full">
              IA Avançada
            </span>
          </div>
          
          <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 mb-3 leading-tight">
            Pronto para criar algo incrível?
          </h1>
          
          <p className="text-slate-600 text-base md:text-lg mb-6 leading-relaxed">
            Inicie um novo projeto e deixe nossa IA criar um site profissional personalizado para seu negócio em minutos.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <Button 
              size="lg" 
              onClick={onCreateProject}
              className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <Plus className="w-5 h-5 mr-2" />
              Criar Novo Projeto
            </Button>
            
            <Button 
              variant="outline" 
              size="lg"
              className="border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              Ver Exemplos
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}