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
          
          // Generate robust, strategic business descriptions based on deep market analysis
          const segmentDescriptions = {
            'Medicina e Saúde': `A ${companyName || 'nossa empresa'} representa um marco na medicina moderna em ${location || 'nossa região'}, combinando expertise clínica de décadas com tecnologia de ponta para transformar vidas através do cuidado humanizado. Nossa abordagem multidisciplinar e protocolos de excelência garantem diagnósticos precisos e tratamentos personalizados que superam expectativas, estabelecendo novos padrões de qualidade no setor de saúde. Com profissionais altamente qualificados e infraestrutura de última geração, oferecemos uma experiência médica diferenciada que prioriza o bem-estar integral de cada paciente.`,
            'Tecnologia': `A ${companyName || 'nossa empresa'} é líder em inovação tecnológica em ${location || 'nossa região'}, desenvolvendo soluções disruptivas que revolucionam a forma como empresas operam e crescem no mercado digital. Nossa expertise em transformação digital, aliada a uma visão estratégica de futuro, permite criar sistemas robustos e escaláveis que otimizam processos, reduzem custos e maximizam resultados. Com uma equipe de especialistas em tecnologias emergentes, entregamos projetos que não apenas atendem às necessidades atuais, mas antecipam tendências e posicionam nossos clientes na vanguarda da inovação.`,
            'Educação': `A ${companyName || 'nossa instituição'} revoluciona o ensino em ${location || 'nossa região'} através de metodologias pedagógicas inovadoras que preparam profissionais para os desafios do futuro. Nossa abordagem educacional combina teoria aplicada com prática intensiva, criando um ambiente de aprendizado dinâmico e estimulante. Com corpo docente altamente qualificado e infraestrutura tecnológica avançada, oferecemos programas educacionais que desenvolvem competências técnicas e habilidades comportamentais essenciais para o sucesso profissional em um mercado cada vez mais competitivo.`,
            'Advocacia e Direito': `O escritório ${companyName || 'nosso escritório'} é referência em excelência jurídica em ${location || 'nossa região'}, oferecendo assessoria legal estratégica que protege interesses e maximiza oportunidades para nossos clientes. Nossa equipe de advogados especialistas combina profundo conhecimento técnico com visão de negócios, desenvolvendo soluções jurídicas inovadoras e eficazes. Com histórico comprovado de sucessos em casos complexos e relacionamento próximo com clientes, garantimos segurança jurídica e resultados excepcionais em todas as áreas do direito.`,
            'Arquitetura e Design': `O ${companyName || 'nosso estúdio'} transforma sonhos em realidade através de projetos arquitetônicos únicos que redefinem espaços e experiências em ${location || 'nossa região'}. Nossa filosofia de design integra funcionalidade, sustentabilidade e estética, criando ambientes que inspiram e agregam valor. Com expertise em tendências globais e conhecimento profundo das necessidades locais, desenvolvemos projetos personalizados que refletem a identidade de cada cliente enquanto otimizam recursos e maximizam potencial dos espaços.`,
            'Marketing e Publicidade': `A agência ${companyName || 'nossa agência'} é catalisadora de crescimento para marcas em ${location || 'nossa região'}, desenvolvendo estratégias de marketing disruptivas que geram resultados mensuráveis e impacto duradouro. Nossa abordagem data-driven combina criatividade estratégica com análise profunda de mercado, criando campanhas que conectam marcas ao seu público-alvo de forma autêntica e persuasiva. Com expertise em todas as plataformas digitais e tradicionais, transformamos investimentos em marketing em crescimento sustentável e ROI comprovado.`,
            'Consultoria Empresarial': `A ${companyName || 'nossa consultoria'} é parceira estratégica de empresas visionárias em ${location || 'nossa região'}, transformando desafios complexos em oportunidades de crescimento exponencial. Nossa metodologia proprietária combina análise profunda de mercado com implementação prática de soluções customizadas, gerando resultados tangíveis e sustentáveis. Com expertise em otimização de processos, gestão estratégica e inovação organizacional, impulsionamos empresas a alcançarem seu máximo potencial competitivo.`,
            'Alimentação e Gastronomia': `O ${companyName || 'nosso estabelecimento'} redefine a experiência gastronômica em ${location || 'nossa região'}, criando momentos únicos através de sabores autênticos e atendimento excepcional. Nossa culinária combina técnicas tradicionais com inovação contemporânea, utilizando ingredientes premium cuidadosamente selecionados para criar pratos que despertam sentidos e criam memórias afetivas. Com ambiente acolhedor e serviço impecável, oferecemos uma experiência completa que supera expectativas e fideliza clientes.`,
            'Beleza e Estética': `O ${companyName || 'nosso centro'} é santuário de transformação e autoestima em ${location || 'nossa região'}, oferecendo tratamentos estéticos de vanguarda que realçam a beleza natural e renovam a confiança. Nossa abordagem holística combina técnicas avançadas com atendimento personalizado, criando experiências transformadoras que vão além da estética. Com profissionais especializados e equipamentos de última geração, proporcionamos resultados excepcionais que elevam autoestima e qualidade de vida.`,
            'Fitness e Esportes': `O ${companyName || 'nosso centro'} é epicentro de transformação física e mental em ${location || 'nossa região'}, desenvolvendo programas de treinamento personalizados que superam limites e conquistam objetivos. Nossa metodologia científica combina exercícios funcionais com acompanhamento nutricional e motivacional, criando jornadas de transformação sustentáveis e duradouras. Com equipamentos de ponta e equipe multidisciplinar, oferecemos uma experiência completa de wellness que transforma vidas através do movimento.`
          };
          
          generatedContent = segmentDescriptions[segment as keyof typeof segmentDescriptions] || 
            `A ${companyName || 'nossa empresa'} é uma empresa do segmento de ${segment || 'diversos setores'} localizada em ${location || 'nossa região'}, especializada em oferecer soluções de qualidade para seus clientes, com atendimento personalizado e foco na excelência.`;
          break;
          
        case 'site_objectives':
          const siteContext = context || {};
          const { companyName: company, segment: seg, siteType: type, location: loc, businessDescription } = siteContext;
          
          const objectiveTemplates = {
            'corporativo': `Consolidar o branding da ${company || 'empresa'} como referência no mercado de ${seg || 'atuação'} em ${loc || 'nossa região'}, apresentando produtos e serviços de forma estratégica que destaque diferenciais competitivos e benefícios únicos. Gerar interesse qualificado em prospects ideais, criando jornadas de conversão otimizadas que direcionem leads para contato via WhatsApp, facilitando relacionamento próximo e personalizado que resulte em vendas efetivas e fidelização de clientes.`,
            'servicos': `Posicionar a ${company || 'empresa'} como autoridade no segmento de ${seg || 'serviços'}, apresentando portfólio de soluções de forma convincente que evidencie expertise, resultados comprovados e benefícios tangíveis para o cliente. Desenvolver confiança através de cases de sucesso e depoimentos, criando fluxos de conversão estratégicos que despertem interesse e direcionem prospects qualificados para contato via WhatsApp, maximizando oportunidades de negócio e construindo relacionamentos duradouros.`,
            'curso_online': `Estabelecer a ${company || 'plataforma'} como referência em educação de qualidade no segmento de ${seg || 'ensino'}, apresentando cursos e metodologias de forma envolvente que destaque benefícios de carreira, oportunidades de crescimento e diferenciais pedagógicos. Criar jornadas educacionais atrativas que despertem interesse genuíno no aprendizado, direcionando futuros alunos para contato via WhatsApp onde possam esclarecer dúvidas, conhecer detalhes dos programas e realizar matrículas com confiança total.`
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
