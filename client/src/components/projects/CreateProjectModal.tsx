import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { Building, User, GraduationCap, Zap } from "lucide-react";
import { useCreateProject } from "@/hooks/useProjects";
import { useLocation } from "wouter";
import { SITE_TYPES, SEGMENTS, type CreateProjectData } from "@/types/project";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface CreateProjectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function CreateProjectModal({ open, onOpenChange }: CreateProjectModalProps) {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedSiteType, setSelectedSiteType] = useState<string>("");
  const [projectData, setProjectData] = useState<Partial<CreateProjectData>>({});
  
  const createProject = useCreateProject();

  const generateAI = useMutation({
    mutationFn: async (data: { type: string; context?: any }) => {
      const response = await apiRequest("POST", "/api/ai/generate", data);
      return response.json();
    }
  });

  const handleSiteTypeSelect = (siteType: string) => {
    setSelectedSiteType(siteType);
    setProjectData(prev => ({ ...prev, siteType: siteType as any }));
  };

  const handleNext = () => {
    if (currentStep === 1 && selectedSiteType) {
      setCurrentStep(2);
    } else if (currentStep === 2) {
      handleCreateProject();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleCreateProject = async () => {
    if (!projectData.name || !projectData.clientName || !projectData.companyName || 
        !projectData.segment || !projectData.location || !projectData.whatsapp) {
      return;
    }

    try {
      const newProject = await createProject.mutateAsync(projectData as CreateProjectData);
      onOpenChange(false);
      resetModal();
      setLocation(`/projeto/${newProject.id}/briefing`);
    } catch (error) {
      console.error("Error creating project:", error);
    }
  };

  const resetModal = () => {
    setCurrentStep(1);
    setSelectedSiteType("");
    setProjectData({});
  };

  const handleGenerateBusinessDescription = async () => {
    try {
      const result = await generateAI.mutateAsync({ 
        type: 'business_description', 
        context: { segment: projectData.segment } 
      });
      setProjectData(prev => ({ ...prev, businessDescription: result.content }));
    } catch (error) {
      console.error("Error generating business description:", error);
    }
  };

  const handleGenerateSiteObjectives = async () => {
    try {
      const result = await generateAI.mutateAsync({ 
        type: 'site_objectives', 
        context: { siteType: selectedSiteType, segment: projectData.segment } 
      });
      setProjectData(prev => ({ ...prev, siteObjectives: result.content }));
    } catch (error) {
      console.error("Error generating site objectives:", error);
    }
  };

  const getIcon = (iconName: string) => {
    const icons = {
      building: Building,
      user: User,
      'graduation-cap': GraduationCap
    };
    return icons[iconName as keyof typeof icons] || Building;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Criar Novo Projeto</DialogTitle>
        </DialogHeader>

        {/* Step Indicator */}
        <div className="px-6 py-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep >= 1 ? 'bg-primary text-white' : 'bg-gray-300 text-gray-500'
              }`}>
                1
              </div>
              <span className={`text-sm font-medium ${currentStep >= 1 ? 'text-gray-900' : 'text-gray-500'}`}>
                Tipo do Site
              </span>
            </div>
            <div className="w-12 h-px bg-gray-300"></div>
            <div className="flex items-center space-x-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep >= 2 ? 'bg-primary text-white' : 'bg-gray-300 text-gray-500'
              }`}>
                2
              </div>
              <span className={`text-sm ${currentStep >= 2 ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
                Dados da Empresa
              </span>
            </div>
          </div>
        </div>

        {/* Step 1: Site Type Selection */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Selecione o tipo de site</h4>
              <p className="text-gray-600">Escolha a categoria que melhor descreve o projeto</p>
            </div>

            <div className="space-y-4">
              {SITE_TYPES.map((siteType) => {
                const Icon = getIcon(siteType.icon);
                const isSelected = selectedSiteType === siteType.id;
                
                return (
                  <Card 
                    key={siteType.id}
                    className={`cursor-pointer transition-all duration-200 ${
                      isSelected 
                        ? 'border-primary bg-primary/5 shadow-md' 
                        : 'border-gray-200 hover:border-primary/30 hover:bg-primary/5'
                    }`}
                    onClick={() => handleSiteTypeSelect(siteType.id)}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start space-x-4">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                          siteType.id === 'corporativo' ? 'bg-blue-50' :
                          siteType.id === 'servicos' ? 'bg-purple-50' : 'bg-green-50'
                        }`}>
                          <Icon className={`w-6 h-6 ${
                            siteType.id === 'corporativo' ? 'text-blue-600' :
                            siteType.id === 'servicos' ? 'text-purple-600' : 'text-green-600'
                          }`} />
                        </div>
                        <div className="flex-1">
                          <h5 className="font-semibold text-gray-900 mb-1">{siteType.title}</h5>
                          <p className="text-sm text-gray-600 mb-2">{siteType.subtitle}</p>
                          <p className="text-gray-600 mb-3">{siteType.description}</p>
                          <div className="flex flex-wrap gap-1">
                            {siteType.sections.slice(0, 4).map(section => (
                              <Badge key={section} variant="secondary" className="text-xs">
                                {section.charAt(0).toUpperCase() + section.slice(1)}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2: Company Data */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Dados da Empresa</h4>
              <p className="text-gray-600">Preencha as informações básicas do seu projeto</p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="projectName">Nome do Projeto *</Label>
                  <Input
                    id="projectName"
                    placeholder="Ex: Site Clínica Bem Estar"
                    value={projectData.name || ""}
                    onChange={(e) => setProjectData(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="clientName">Nome do Cliente *</Label>
                  <Input
                    id="clientName"
                    placeholder="Ex: Dr. Ana Carvalho"
                    value={projectData.clientName || ""}
                    onChange={(e) => setProjectData(prev => ({ ...prev, clientName: e.target.value }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="companyName">Nome da Empresa *</Label>
                  <Input
                    id="companyName"
                    placeholder="Ex: Clínica Bem Estar"
                    value={projectData.companyName || ""}
                    onChange={(e) => setProjectData(prev => ({ ...prev, companyName: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="segment">Segmento *</Label>
                  <Select value={projectData.segment || ""} onValueChange={(value) => setProjectData(prev => ({ ...prev, segment: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o segmento" />
                    </SelectTrigger>
                    <SelectContent>
                      {SEGMENTS.map(segment => (
                        <SelectItem key={segment} value={segment}>{segment}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="location">Localização *</Label>
                  <Input
                    id="location"
                    placeholder="Ex: São Paulo, SP"
                    value={projectData.location || ""}
                    onChange={(e) => setProjectData(prev => ({ ...prev, location: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="whatsapp">WhatsApp *</Label>
                  <Input
                    id="whatsapp"
                    placeholder="(11) 99999-9999"
                    value={projectData.whatsapp || ""}
                    onChange={(e) => setProjectData(prev => ({ ...prev, whatsapp: e.target.value }))}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="contato@empresa.com"
                  value={projectData.email || ""}
                  onChange={(e) => setProjectData(prev => ({ ...prev, email: e.target.value }))}
                />
              </div>

              <div>
                <Label htmlFor="businessDescription">Descrição do Negócio *</Label>
                <div className="relative">
                  <Textarea
                    id="businessDescription"
                    placeholder="Descreva brevemente o negócio, seus principais serviços e diferenciais..."
                    rows={3}
                    value={projectData.businessDescription || ""}
                    onChange={(e) => setProjectData(prev => ({ ...prev, businessDescription: e.target.value }))}
                  />
                  <Button
                    type="button"
                    size="sm"
                    className="absolute bottom-3 right-3 h-7 bg-gradient-to-r from-purple-500 to-blue-500 hover:opacity-90"
                    onClick={handleGenerateBusinessDescription}
                    disabled={generateAI.isPending}
                  >
                    {generateAI.isPending ? (
                      <Spinner size="sm" className="mr-1" />
                    ) : (
                      <Zap className="w-3 h-3 mr-1" />
                    )}
                    Gerar com IA
                  </Button>
                </div>
              </div>

              <div>
                <Label htmlFor="siteObjectives">Objetivos do Site *</Label>
                <div className="relative">
                  <Textarea
                    id="siteObjectives"
                    placeholder="Ex: Gerar leads qualificados, aumentar credibilidade, apresentar serviços..."
                    rows={3}
                    value={projectData.siteObjectives || ""}
                    onChange={(e) => setProjectData(prev => ({ ...prev, siteObjectives: e.target.value }))}
                  />
                  <Button
                    type="button"
                    size="sm"
                    className="absolute bottom-3 right-3 h-7 bg-gradient-to-r from-purple-500 to-blue-500 hover:opacity-90"
                    onClick={handleGenerateSiteObjectives}
                    disabled={generateAI.isPending}
                  >
                    {generateAI.isPending ? (
                      <Spinner size="sm" className="mr-1" />
                    ) : (
                      <Zap className="w-3 h-3 mr-1" />
                    )}
                    Gerar com IA
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-6 border-t">
          {currentStep > 1 ? (
            <Button variant="outline" onClick={handleBack}>
              ← Voltar
            </Button>
          ) : (
            <div />
          )}
          
          <div className="flex space-x-3">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleNext}
              disabled={
                (currentStep === 1 && !selectedSiteType) ||
                (currentStep === 2 && (!projectData.name || !projectData.clientName || !projectData.companyName || 
                  !projectData.segment || !projectData.location || !projectData.whatsapp)) ||
                createProject.isPending
              }
              className="bg-gradient-to-r from-primary to-primary-600 text-white hover:opacity-90"
            >
              {createProject.isPending ? (
                <>
                  <Spinner size="sm" className="mr-2" />
                  Criando...
                </>
              ) : (
                currentStep === 2 ? 'Criar Projeto' : 'Continuar'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
