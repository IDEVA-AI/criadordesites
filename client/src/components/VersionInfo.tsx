import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Info, Clock, Star, Code2 } from "lucide-react";
import versionData from "../../../version.json";

export function VersionInfo() {
  const [open, setOpen] = useState(false);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getEnvironmentColor = (env: string) => {
    switch (env) {
      case 'production': return 'bg-green-100 text-green-800 border-green-200';
      case 'staging': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'development': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="h-8 px-2 text-xs">
          <Info className="h-3 w-3 mr-1" />
          v{versionData.version}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Code2 className="h-5 w-5" />
            Informações da Versão
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Versão Atual */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 p-4 rounded-lg border">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-lg font-semibold">{versionData.name}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Codinome: <span className="font-medium">{versionData.codename}</span>
                </p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  v{versionData.version}
                </div>
                <Badge className={getEnvironmentColor(versionData.environment)}>
                  {versionData.environment}
                </Badge>
              </div>
            </div>
            
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Clock className="h-4 w-4" />
              Lançado em {formatDate(versionData.releaseDate)}
            </div>
          </div>

          {/* Funcionalidades */}
          <div>
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <Star className="h-4 w-4" />
              Funcionalidades Principais
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {versionData.features.map((feature, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Changelog */}
          <div>
            <h4 className="font-semibold mb-3">Histórico de Versões</h4>
            <div className="space-y-3">
              {Object.entries(versionData.changelog).map(([version, info]) => (
                <div key={version} className="border-l-2 border-blue-200 pl-4 pb-3">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-medium">v{version}</span>
                    <Badge variant="outline" className="text-xs">
                      {info.type}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {formatDate(info.date)}
                    </span>
                  </div>
                  <ul className="space-y-1">
                    {info.changes.map((change, index) => (
                      <li key={index} className="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-2">
                        <span className="text-green-500 mt-1">•</span>
                        <span>{change}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}