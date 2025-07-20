export interface Project {
  id: number;
  alunoId: number;
  name: string;
  clientName: string;
  companyName: string;
  siteType: 'corporativo' | 'servicos' | 'curso_online';
  segment: string;
  location: string;
  email?: string;
  whatsapp: string;
  businessDescription?: string;
  siteObjectives?: string;
  status: 'briefing' | 'conteudo' | 'template' | 'prompt' | 'concluido';
  currentStep: 1 | 2 | 3 | 4;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface Briefing {
  id: number;
  projectId: number;
  siteObjective?: string;
  targetAudience?: string;
  differentials?: string;
  preferredColors?: string;
  visualStyle?: string;
  features?: string;
  references?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContentSection {
  id: number;
  projectId: number;
  sectionKey: string;
  sectionName: string;
  content?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Template {
  id: number;
  projectId: number;
  layout: any;
  colors: any;
  typography: any;
  features: any;
  createdAt: string;
  updatedAt: string;
}

export interface Prompt {
  id: number;
  projectId: number;
  content: string;
  characterCount: number;
  generated: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectData {
  name: string;
  clientName: string;
  companyName: string;
  siteType: 'corporativo' | 'servicos' | 'curso_online';
  segment: string;
  location: string;
  email?: string;
  whatsapp: string;
  businessDescription?: string;
  siteObjectives?: string;
}

export const SITE_TYPES = [
  {
    id: 'corporativo',
    title: 'Site para uma Empresa',
    subtitle: '[institucional]',
    description: 'Site institucional para apresentar a empresa, seus serviços e gerar credibilidade.',
    icon: 'building',
    sections: ['home', 'sobre', 'diferenciais', 'servicos', 'depoimentos', 'contato']
  },
  {
    id: 'servicos',
    title: 'Site para um Profissional',
    subtitle: '[prestação de serviço]',
    description: 'Site pessoal para profissionais autônomos, freelancers e prestadores de serviços.',
    icon: 'user',
    sections: ['home', 'sobre-mim', 'servicos', 'portfolio', 'depoimentos', 'contato']
  },
  {
    id: 'curso_online',
    title: 'Site para Curso Online',
    subtitle: '[landing page]',
    description: 'Landing page otimizada para vender cursos online e capturar leads qualificados.',
    icon: 'graduation-cap',
    sections: ['problema', 'solucao', 'beneficios', 'conteudo', 'instrutor', 'oferta']
  }
] as const;

export const SEGMENTS = [
  'Marketing Digital',
  'Medicina e Saúde',
  'Nutrição',
  'Personal Trainer',
  'Psicologia',
  'Restaurante',
  'Serviços Automotivos',
  'Turismo',
  'Veterinária e Pet Shop',
  'Consultoria',
  'Educação',
  'Tecnologia',
  'Outro'
] as const;
