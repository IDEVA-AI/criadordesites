import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { authMiddleware, generateToken } from "./auth";
import cookieParser from "cookie-parser";
import { 
  loginSchema,
  registerSchema,
  insertProjectSchema, 
  insertBriefingSchema, 
  insertContentSectionSchema,
  insertTemplateSchema,
  insertPromptSchema 
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Add cookie parser
  app.use(cookieParser());

  // Auth routes
  app.post('/api/auth/register', async (req, res) => {
    try {
      const data = registerSchema.parse(req.body);
      
      // Check if user already exists
      const existing = await storage.getAlunoByEmail(data.email);
      if (existing) {
        return res.status(400).json({ message: "Email já está em uso" });
      }

      const aluno = await storage.registerAluno(data);
      const token = generateToken(aluno.id);
      
      // Set token in cookie
      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });

      // Return aluno without password
      const { password, ...alunoWithoutPassword } = aluno;
      res.json({ aluno: alunoWithoutPassword, token });
    } catch (error) {
      console.error("Registration error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
      }
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const data = loginSchema.parse(req.body);
      const aluno = await storage.loginAluno(data);
      
      if (!aluno) {
        return res.status(401).json({ message: "Email ou senha incorretos" });
      }

      const token = generateToken(aluno.id);
      
      // Set token in cookie
      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });

      // Return aluno without password
      const { password, ...alunoWithoutPassword } = aluno;
      res.json({ aluno: alunoWithoutPassword, token });
    } catch (error) {
      console.error("Login error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
      }
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    res.clearCookie('token');
    res.json({ message: "Logout realizado com sucesso" });
  });

  app.get('/api/auth/user', authMiddleware, async (req, res) => {
    try {
      const { password, ...alunoWithoutPassword } = req.aluno!;
      res.json(alunoWithoutPassword);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Falha ao buscar usuário" });
    }
  });

  // Project routes
  app.get('/api/projects', authMiddleware, async (req, res) => {
    try {
      const alunoId = req.aluno!.id;
      const projects = await storage.getAlunoProjects(alunoId);
      res.json(projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ message: "Falha ao buscar projetos" });
    }
  });

  app.post('/api/projects', authMiddleware, async (req, res) => {
    try {
      const alunoId = req.aluno!.id;
      const projectData = insertProjectSchema.parse({ ...req.body, alunoId });
      const project = await storage.createProject(projectData);
      res.json(project);
    } catch (error) {
      console.error("Error creating project:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
      }
      res.status(400).json({ message: "Falha ao criar projeto" });
    }
  });

  app.get('/api/projects/:id', authMiddleware, async (req, res) => {
    try {
      const alunoId = req.aluno!.id;
      const projectId = parseInt(req.params.id);
      const project = await storage.getProject(projectId, alunoId);
      
      if (!project) {
        return res.status(404).json({ message: "Projeto não encontrado" });
      }
      
      res.json(project);
    } catch (error) {
      console.error("Error fetching project:", error);
      res.status(500).json({ message: "Falha ao buscar projeto" });
    }
  });

  app.patch('/api/projects/:id', authMiddleware, async (req, res) => {
    try {
      const alunoId = req.aluno!.id;
      const projectId = parseInt(req.params.id);
      const project = await storage.updateProject(projectId, alunoId, req.body);
      
      if (!project) {
        return res.status(404).json({ message: "Projeto não encontrado" });
      }
      
      res.json(project);
    } catch (error) {
      console.error("Error updating project:", error);
      res.status(500).json({ message: "Falha ao atualizar projeto" });
    }
  });

  app.delete('/api/projects/:id', authMiddleware, async (req, res) => {
    try {
      const alunoId = req.aluno!.id;
      const projectId = parseInt(req.params.id);
      const deleted = await storage.deleteProject(projectId, alunoId);
      
      if (!deleted) {
        return res.status(404).json({ message: "Projeto não encontrado" });
      }
      
      res.json({ message: "Projeto deletado com sucesso" });
    } catch (error) {
      console.error("Error deleting project:", error);
      res.status(500).json({ message: "Falha ao deletar projeto" });
    }
  });

  // Briefing routes
  app.get('/api/projects/:id/briefing', authMiddleware, async (req, res) => {
    try {
      const alunoId = req.aluno!.id;
      const projectId = parseInt(req.params.id);
      
      // Verify project ownership
      const project = await storage.getProject(projectId, alunoId);
      if (!project) {
        return res.status(404).json({ message: "Projeto não encontrado" });
      }
      
      const briefing = await storage.getBriefing(projectId);
      res.json(briefing);
    } catch (error) {
      console.error("Error fetching briefing:", error);
      res.status(500).json({ message: "Falha ao buscar briefing" });
    }
  });

  app.post('/api/projects/:id/briefing', authMiddleware, async (req, res) => {
    try {
      const alunoId = req.aluno!.id;
      const projectId = parseInt(req.params.id);
      
      // Verify project ownership
      const project = await storage.getProject(projectId, alunoId);
      if (!project) {
        return res.status(404).json({ message: "Projeto não encontrado" });
      }
      
      const briefingData = insertBriefingSchema.parse({ ...req.body, projectId });
      const briefing = await storage.upsertBriefing(briefingData);
      
      // Update project status if moving to next step
      if (project.currentStep === 1) {
        await storage.updateProject(projectId, alunoId, { 
          currentStep: 2, 
          status: 'conteudo' 
        });
      }
      
      res.json(briefing);
    } catch (error) {
      console.error("Error saving briefing:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
      }
      res.status(400).json({ message: "Falha ao salvar briefing" });
    }
  });

  // Content sections routes
  app.get('/api/projects/:id/content', authMiddleware, async (req, res) => {
    try {
      const alunoId = req.aluno!.id;
      const projectId = parseInt(req.params.id);
      
      // Verify project ownership
      const project = await storage.getProject(projectId, alunoId);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      const sections = await storage.getContentSections(projectId);
      res.json(sections);
    } catch (error) {
      console.error("Error fetching content:", error);
      res.status(500).json({ message: "Failed to fetch content" });
    }
  });

  app.post('/api/projects/:id/content', authMiddleware, async (req, res) => {
    try {
      const alunoId = req.aluno!.id;
      const projectId = parseInt(req.params.id);
      
      // Verify project ownership
      const project = await storage.getProject(projectId, alunoId);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      const sectionData = insertContentSectionSchema.parse({ ...req.body, projectId });
      const section = await storage.upsertContentSection(sectionData);
      
      res.json(section);
    } catch (error) {
      console.error("Error saving content section:", error);
      res.status(400).json({ message: "Failed to save content section" });
    }
  });

  // Template routes
  app.get('/api/projects/:id/template', authMiddleware, async (req, res) => {
    try {
      const alunoId = req.aluno!.id;
      const projectId = parseInt(req.params.id);
      
      // Verify project ownership
      const project = await storage.getProject(projectId, alunoId);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      const template = await storage.getTemplate(projectId);
      res.json(template);
    } catch (error) {
      console.error("Error fetching template:", error);
      res.status(500).json({ message: "Failed to fetch template" });
    }
  });

  app.post('/api/projects/:id/template', authMiddleware, async (req, res) => {
    try {
      const alunoId = req.aluno!.id;
      const projectId = parseInt(req.params.id);
      
      // Verify project ownership
      const project = await storage.getProject(projectId, alunoId);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      const templateData = insertTemplateSchema.parse({ ...req.body, projectId });
      const template = await storage.upsertTemplate(templateData);
      
      // Update project status if moving to next step
      if (project.currentStep === 3) {
        await storage.updateProject(projectId, alunoId, { 
          currentStep: 4, 
          status: 'prompt' 
        });
      }
      
      res.json(template);
    } catch (error) {
      console.error("Error saving template:", error);
      res.status(400).json({ message: "Failed to save template" });
    }
  });

  // Prompt routes
  app.get('/api/projects/:id/prompt', authMiddleware, async (req, res) => {
    try {
      const alunoId = req.aluno!.id;
      const projectId = parseInt(req.params.id);
      
      // Verify project ownership
      const project = await storage.getProject(projectId, alunoId);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      const prompt = await storage.getPrompt(projectId);
      res.json(prompt);
    } catch (error) {
      console.error("Error fetching prompt:", error);
      res.status(500).json({ message: "Failed to fetch prompt" });
    }
  });

  app.post('/api/projects/:id/prompt', authMiddleware, async (req, res) => {
    try {
      const alunoId = req.aluno!.id;
      const projectId = parseInt(req.params.id);
      
      // Verify project ownership
      const project = await storage.getProject(projectId, alunoId);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      const promptData = insertPromptSchema.parse({ ...req.body, projectId });
      const prompt = await storage.upsertPrompt(promptData);
      
      // Update project to completed
      await storage.updateProject(projectId, alunoId, { 
        status: 'concluido',
        completedAt: new Date()
      });
      
      res.json(prompt);
    } catch (error) {
      console.error("Error saving prompt:", error);
      res.status(400).json({ message: "Failed to save prompt" });
    }
  });

  // AI Generation endpoint (mock for now)
  app.post('/api/ai/generate', authMiddleware, async (req, res) => {
    try {
      const { type, context } = req.body;
      
      // Simulate AI processing time
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      let generatedContent = '';
      
      switch (type) {
        case 'business_description':
          const { companyName, segment, location, siteType } = context || {};
          
          // Customize content based on segment and context
          const segmentDescriptions = {
            'Medicina e Saúde': `A ${companyName || 'nossa empresa'} é uma ${siteType === 'corporativo' ? 'clínica médica' : siteType === 'servicos' ? 'prestadora de serviços de saúde' : 'instituição de saúde'} localizada em ${location || 'nossa região'}, especializada em oferecer cuidados médicos de excelência com atendimento humanizado e tecnologia de ponta.`,
            'Tecnologia': `A ${companyName || 'nossa empresa'} é uma ${siteType === 'corporativo' ? 'empresa de tecnologia' : siteType === 'servicos' ? 'prestadora de serviços tecnológicos' : 'plataforma tecnológica'} sediada em ${location || 'nossa região'}, focada em desenvolver soluções inovadoras que transformam negócios e facilitam a vida das pessoas.`,
            'Educação': `A ${companyName || 'nossa instituição'} é uma ${siteType === 'curso_online' ? 'plataforma de ensino online' : siteType === 'corporativo' ? 'instituição educacional' : 'prestadora de serviços educacionais'} localizada em ${location || 'nossa região'}, dedicada a formar profissionais qualificados através de metodologias modernas e conteúdo atualizado.`,
            'Advocacia e Direito': `O ${companyName || 'nosso escritório'} é um escritório de advocacia localizado em ${location || 'nossa região'}, especializado em oferecer assessoria jurídica completa com excelência técnica, ética profissional e atendimento personalizado aos nossos clientes.`,
            'Arquitetura e Design': `A ${companyName || 'nossa empresa'} é um ${siteType === 'corporativo' ? 'escritório de arquitetura' : 'estúdio de design'} localizado em ${location || 'nossa região'}, especializado em criar projetos únicos que combinam funcionalidade, estética e sustentabilidade.`,
            'Marketing e Publicidade': `A ${companyName || 'nossa agência'} é uma agência de marketing localizada em ${location || 'nossa região'}, especializada em estratégias digitais inovadoras que aumentam a visibilidade e resultados dos nossos clientes.`,
            'Consultoria Empresarial': `A ${companyName || 'nossa consultoria'} é uma empresa de consultoria empresarial sediada em ${location || 'nossa região'}, focada em otimizar processos, aumentar eficiência e impulsionar o crescimento sustentável dos negócios.`,
            'Alimentação e Gastronomia': `O ${companyName || 'nosso estabelecimento'} é um ${siteType === 'corporativo' ? 'restaurante' : 'negócio gastronômico'} localizado em ${location || 'nossa região'}, especializado em oferecer experiências culinárias únicas com ingredientes de qualidade.`,
            'Beleza e Estética': `O ${companyName || 'nosso espaço'} é um ${siteType === 'corporativo' ? 'centro de estética' : 'salão de beleza'} localizado em ${location || 'nossa região'}, especializado em tratamentos e serviços que realçam a beleza natural de nossos clientes.`,
            'Fitness e Esportes': `A ${companyName || 'nossa academia'} é um ${siteType === 'corporativo' ? 'centro de treinamento' : 'espaço fitness'} localizado em ${location || 'nossa região'}, dedicado a promover saúde e bem-estar através de exercícios e acompanhamento profissional.`
          };
          
          generatedContent = segmentDescriptions[segment as keyof typeof segmentDescriptions] || 
            `A ${companyName || 'nossa empresa'} é uma empresa do segmento de ${segment || 'diversos setores'} localizada em ${location || 'nossa região'}, especializada em oferecer soluções de qualidade para seus clientes, com atendimento personalizado e foco na excelência.`;
          break;
          
        case 'site_objectives':
          const siteContext = context || {};
          const { companyName: company, segment: seg, siteType: type, location: loc, businessDescription } = siteContext;
          
          const objectiveTemplates = {
            'corporativo': `Fortalecer a presença digital da ${company || 'empresa'}, gerar leads qualificados, aumentar a credibilidade no mercado de ${seg || 'atuação'} em ${loc || 'nossa região'} e facilitar o contato com potenciais clientes.`,
            'servicos': `Apresentar os serviços da ${company || 'empresa'} de forma profissional, captar novos clientes interessados em ${seg || 'nossos serviços'}, demonstrar expertise e facilitar agendamentos e orçamentos.`,
            'curso_online': `Promover os cursos e programas educacionais, captar novos alunos interessados em ${seg || 'educação'}, demonstrar a qualidade do ensino e facilitar matrículas online.`
          };
          
          generatedContent = objectiveTemplates[type as keyof typeof objectiveTemplates] || 
            `Gerar leads qualificados, aumentar a credibilidade da ${company || 'empresa'} no mercado de ${seg || 'atuação'}, apresentar os serviços de forma profissional e facilitar o contato com potenciais clientes através de uma presença digital forte e confiável.`;
          break;
        case 'briefing':
          const briefingData = {
            siteObjective: 'Gerar leads qualificados e aumentar a visibilidade da marca no mercado digital.',
            targetAudience: 'Empresas de médio porte e profissionais que buscam soluções de qualidade.',
            differentials: 'Atendimento personalizado, experiência consolidada no mercado e soluções inovadoras.',
            preferredColors: 'Azul corporativo, branco e cinza',
            visualStyle: 'Moderno, profissional e clean',
            features: 'Formulário de contato, integração WhatsApp, galeria de serviços',
            references: 'Sites corporativos modernos com design limpo e funcional'
          };
          return res.json({ content: briefingData });
        case 'content_section':
          const sectionTemplates: Record<string, string> = {
            home: 'Bem-vindos à nossa empresa! Oferecemos soluções inovadoras e personalizadas para atender às suas necessidades. Nossa equipe experiente está pronta para transformar suas ideias em realidade.',
            sobre: 'Somos uma empresa comprometida com a excelência e a inovação. Com anos de experiência no mercado, desenvolvemos soluções que fazem a diferença na vida dos nossos clientes.',
            servicos: 'Nossos serviços são desenvolvidos com foco na qualidade e na satisfação do cliente. Oferecemos soluções completas e personalizadas para cada necessidade específica.',
            contato: 'Entre em contato conosco e descubra como podemos ajudar seu negócio a crescer. Nossa equipe está pronta para atender você com excelência e agilidade.'
          };
          const sectionKey = context?.sectionKey || 'home';
          generatedContent = sectionTemplates[sectionKey] || 'Conteúdo gerado pela IA baseado no contexto fornecido.';
          break;
        default:
          generatedContent = 'Conteúdo gerado pela inteligência artificial.';
      }
      
      res.json({ content: generatedContent });
    } catch (error) {
      console.error("Error generating AI content:", error);
      res.status(500).json({ message: "Failed to generate content" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
