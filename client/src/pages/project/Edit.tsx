import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useProject, useUpdateProject } from "@/hooks/useProjects";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { ArrowLeft, Save, Database, FileText, Edit, Code } from "lucide-react";
import { SITE_TYPES, SEGMENTS } from "@/types/project";
import { useToast } from "@/hooks/use-toast";

export default function EditProject() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const projectId = parseInt(id!);
  const { project, isLoading: projectLoading } = useProject(projectId);
  
  const updateProject = useUpdateProject();
  
  const [activeTab, setActiveTab] = useState("dados");
  const [customSegment, setCustomSegment] = useState("");
  
  // Project basic data state
  const [projectData, setProjectData] = useState({
    companyName: "",
    segment: "",
    location: "",
    email: "",
    whatsapp: "",
    businessSummary: "",
    businessProposal: "",
    businessDescription: "",
    siteObjectives: "",
  });
  
  // Update state when project loads
  useEffect(() => {
    if (project) {
      setProjectData({
        companyName: project.companyName || "",
        segment: project.segment || "",
        location: project.location || "",
        email: project.email || "",
        whatsapp: project.whatsapp || "",
        businessSummary: (project as any).businessSummary || "",
        businessProposal: (project as any).businessProposal || "",
        businessDescription: project.businessDescription || "",
        siteObjectives: project.siteObjectives || "",
      });
      
      // Check if segment is custom
      if (project.segment && !SEGMENTS.includes(project.segment as any)) {
        setCustomSegment(project.segment);
        setProjectData(prev => ({ ...prev, segment: "Outro" }));
      }
    }
  }, [project]);

  const handleSaveBasicData = async () => {
    try {
      const finalSegment = projectData.segment === "Outro" ? customSegment : projectData.segment;
      
      await updateProject.mutateAsync({
        id: projectId,
        data: {
          companyName: projectData.companyName,
          segment: finalSegment,
          location: projectData.location,
          email: projectData.email,
          whatsapp: projectData.whatsapp,
          businessDescription: projectData.businessDescription,
          siteObjectives: projectData.siteObjectives,
        } as any
      });
      
      toast({
        title: "Dados salvos!",
        description: "As informações básicas do projeto foram atualizadas.",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível salvar os dados.",
        variant: "destructive",
      });
    }
  };

  if (projectLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-center text-gray-500">Projeto não encontrado.</p>
      </div>
    );
  }

  const siteType = SITE_TYPES.find(st => st.id === project.siteType);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => setLocation("/dashboard")}
            className="mb-4"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar para Dashboard
          </Button>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900" data-testid="text-project-name">
                Editar Projeto: {project.name}
              </h1>
              <p className="text-gray-600 mt-1" data-testid="text-project-client">
                {project.clientName} • {siteType?.title}
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-white border border-gray-200">
            <TabsTrigger value="dados" data-testid="tab-dados">
              <Database className="w-4 h-4 mr-2" />
              Dados Básicos
            </TabsTrigger>
            <TabsTrigger value="briefing" data-testid="tab-briefing">
              <FileText className="w-4 h-4 mr-2" />
              Briefing
            </TabsTrigger>
            <TabsTrigger value="conteudo" data-testid="tab-conteudo">
              <Edit className="w-4 h-4 mr-2" />
              Conteúdo
            </TabsTrigger>
            <TabsTrigger value="prompt" data-testid="tab-prompt">
              <Code className="w-4 h-4 mr-2" />
              Prompt
            </TabsTrigger>
          </TabsList>

          {/* Dados Básicos Tab */}
          <TabsContent value="dados" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Informações Básicas do Projeto</CardTitle>
                <CardDescription>
                  Edite os dados fundamentais que foram preenchidos na criação do projeto
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Step 1: Site Type (Read-only) */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Tipo do Site</h3>
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="font-medium text-gray-900">{siteType?.title}</p>
                    <p className="text-sm text-gray-600 mt-1">{siteType?.description}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      O tipo do site não pode ser alterado após a criação.
                    </p>
                  </div>
                </div>

                {/* Step 2: Company Data */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Dados da Empresa</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="companyName">Nome da Empresa *</Label>
                      <Input
                        id="companyName"
                        value={projectData.companyName}
                        onChange={(e) => setProjectData(prev => ({ ...prev, companyName: e.target.value }))}
                        data-testid="input-company-name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="segment">Segmento *</Label>
                      <Select 
                        value={projectData.segment} 
                        onValueChange={(value) => {
                          setProjectData(prev => ({ ...prev, segment: value }));
                          if (value !== "Outro") {
                            setCustomSegment("");
                          }
                        }}
                      >
                        <SelectTrigger data-testid="select-segment">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {SEGMENTS.map(segment => (
                            <SelectItem key={segment} value={segment}>{segment}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      
                      {projectData.segment === "Outro" && (
                        <div className="mt-3">
                          <Label htmlFor="customSegment">Especifique o segmento *</Label>
                          <Input
                            id="customSegment"
                            value={customSegment}
                            onChange={(e) => setCustomSegment(e.target.value)}
                            data-testid="input-custom-segment"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div>
                      <Label htmlFor="location">Endereço *</Label>
                      <Input
                        id="location"
                        value={projectData.location}
                        onChange={(e) => setProjectData(prev => ({ ...prev, location: e.target.value }))}
                        data-testid="input-location"
                      />
                    </div>
                    <div>
                      <Label htmlFor="whatsapp">WhatsApp *</Label>
                      <Input
                        id="whatsapp"
                        value={projectData.whatsapp}
                        onChange={(e) => setProjectData(prev => ({ ...prev, whatsapp: e.target.value }))}
                        data-testid="input-whatsapp"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <Label htmlFor="email">E-mail</Label>
                    <Input
                      id="email"
                      type="email"
                      value={projectData.email}
                      onChange={(e) => setProjectData(prev => ({ ...prev, email: e.target.value }))}
                      data-testid="input-email"
                    />
                  </div>

                  <div className="mt-4">
                    <Label htmlFor="businessSummary">Resumo do Negócio</Label>
                    <Textarea
                      id="businessSummary"
                      rows={4}
                      value={projectData.businessSummary}
                      onChange={(e) => setProjectData(prev => ({ ...prev, businessSummary: e.target.value }))}
                      data-testid="textarea-business-summary"
                    />
                  </div>
                </div>

                {/* Step 3: Descriptions and Objectives */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Descrição & Objetivos</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="businessProposal">Proposta do Negócio</Label>
                      <Textarea
                        id="businessProposal"
                        rows={3}
                        value={projectData.businessProposal}
                        onChange={(e) => setProjectData(prev => ({ ...prev, businessProposal: e.target.value }))}
                        data-testid="textarea-business-proposal"
                      />
                    </div>

                    <div>
                      <Label htmlFor="businessDescription">Descrição Detalhada do Negócio</Label>
                      <Textarea
                        id="businessDescription"
                        rows={5}
                        value={projectData.businessDescription}
                        onChange={(e) => setProjectData(prev => ({ ...prev, businessDescription: e.target.value }))}
                        data-testid="textarea-business-description"
                      />
                    </div>

                    <div>
                      <Label htmlFor="siteObjectives">Objetivos do Site</Label>
                      <Textarea
                        id="siteObjectives"
                        rows={5}
                        value={projectData.siteObjectives}
                        onChange={(e) => setProjectData(prev => ({ ...prev, siteObjectives: e.target.value }))}
                        data-testid="textarea-site-objectives"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-4 border-t">
                  <Button
                    onClick={handleSaveBasicData}
                    disabled={updateProject.isPending}
                    data-testid="button-save-basic-data"
                  >
                    {updateProject.isPending ? (
                      <>
                        <Spinner size="sm" className="mr-2" />
                        Salvando...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Salvar Dados Básicos
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Briefing Tab */}
          <TabsContent value="briefing">
            <Card>
              <CardHeader>
                <CardTitle>Briefing do Projeto</CardTitle>
                <CardDescription>
                  Acesse e edite o briefing completo do projeto
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={() => setLocation(`/projeto/${projectId}/briefing`)}
                  className="w-full"
                  data-testid="button-go-to-briefing"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Ir para Briefing Completo
                </Button>
                
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">
                    Acesse o briefing completo para editar informações estratégicas, variáveis de negócio e configurações visuais.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Content Tab */}
          <TabsContent value="conteudo">
            <Card>
              <CardHeader>
                <CardTitle>Conteúdo das Seções</CardTitle>
                <CardDescription>
                  Acesse e edite o conteúdo de cada seção do site
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={() => setLocation(`/projeto/${projectId}/conteudo`)}
                  className="w-full"
                  data-testid="button-go-to-content"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Ir para Edição de Conteúdo
                </Button>
                
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">
                    Edite o conteúdo de cada seção do site: Home, Sobre, Serviços, Depoimentos e muito mais.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Prompt Tab */}
          <TabsContent value="prompt">
            <Card>
              <CardHeader>
                <CardTitle>Prompt Final</CardTitle>
                <CardDescription>
                  Visualize e edite o prompt gerado para o projeto
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={() => setLocation(`/projeto/${projectId}/prompt`)}
                  className="w-full"
                  data-testid="button-go-to-prompt"
                >
                  <Code className="w-4 h-4 mr-2" />
                  Ir para Prompt Completo
                </Button>
                
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">
                    Visualize e edite o prompt final gerado com todas as informações do projeto.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
