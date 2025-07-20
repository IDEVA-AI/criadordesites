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
          const { companyName: company, segment: seg, siteType: type, location: loc, businessDescription: businessDesc } = siteContext;
          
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
          const contentContext = context || {};
          const { sectionKey = 'home', companyName: companyN, segment: segmentN, siteType: siteTypeN, businessDescription: businessDesc2 } = contentContext;
          
          // Generate personalized content based on company context and section
          const generateSectionContent = (section: string, company: string, segment: string, siteType: string, description: string) => {
            const templates = {
              home: {
                corporativo: `Bem-vindos à ${company}! Somos uma empresa líder no segmento de ${segment}, oferecendo soluções inovadoras e personalizadas que transformam negócios e geram resultados excepcionais. ${description ? description.substring(0, 200) + '...' : 'Nossa equipe experiente está pronta para superar suas expectativas.'} Entre em contato via WhatsApp e descubra como podemos impulsionar seu sucesso.`,
                servicos: `Olá! Sou ${company?.split(' ')[0] || 'um profissional'} especializado em ${segment}, oferecendo serviços personalizados que fazem a diferença. ${description ? description.substring(0, 200) + '...' : 'Com experiência comprovada no mercado, desenvolvo soluções que atendem exatamente suas necessidades.'} Vamos conversar no WhatsApp e descobrir como posso ajudar você a alcançar seus objetivos.`,
                curso_online: `Transforme sua carreira com o curso da ${company}! Se você busca crescer no segmento de ${segment}, este é o programa completo que vai levar suas habilidades ao próximo nível. ${description ? description.substring(0, 200) + '...' : 'Metodologia prática, conteúdo atualizado e suporte completo para seu sucesso.'} Clique no WhatsApp e garante sua vaga com desconto especial!`
              },
              sobre: {
                corporativo: `A ${company} nasceu da paixão por ${segment} e do desejo de fazer a diferença no mercado. ${description || 'Somos uma empresa comprometida com a excelência e inovação, construindo soluções que realmente impactam nossos clientes.'} Nossa trajetória é marcada por resultados excepcionais e relacionamentos duradouros. Hoje, nos orgulhamos de ser referência em qualidade e confiabilidade, sempre priorizando o sucesso de quem confia em nosso trabalho.`,
                servicos: `Minha jornada no segmento de ${segment} começou com o objetivo de oferecer serviços que realmente fazem a diferença. ${description || 'Sou um profissional dedicado, sempre buscando formas inovadoras de atender às necessidades dos meus clientes.'} Ao longo dos anos, desenvolvi uma metodologia única que combina expertise técnica com atendimento personalizado. Cada projeto é uma oportunidade de superar expectativas e construir relacionamentos sólidos baseados em resultados.`,
                curso_online: `O curso da ${company} foi criado por quem realmente entende de ${segment} e sabe o que o mercado precisa. ${description || 'Nossa metodologia é baseada em anos de experiência prática e resultados comprovados.'} Desenvolvemos um programa completo que combina teoria aplicada com exercícios práticos, garantindo que você saia preparado para os desafios reais do mercado. Nosso compromisso é com sua transformação profissional.`
              },
              servicos: {
                corporativo: `A ${company} oferece um portfólio completo de soluções em ${segment}, desenvolvido para atender às mais diversas necessidades do mercado. Nossos serviços são resultado de anos de experiência e constante inovação, garantindo qualidade excepcional e resultados mensuráveis. Cada projeto recebe atenção personalizada de nossa equipe especializada, assegurando que suas expectativas não apenas sejam atendidas, mas superadas. Entre em contato via WhatsApp e descubra como nossas soluções podem impulsionar seu negócio.`,
                servicos: `Como especialista em ${segment}, ofereço uma gama abrangente de serviços personalizados para atender suas necessidades específicas. Minha abordagem combina técnica apurada com atenção aos detalhes, garantindo resultados que fazem a diferença. Cada cliente recebe um atendimento único, com soluções desenvolvidas especialmente para seus objetivos. Trabalho com transparência total, prazos definidos e foco no seu sucesso. Vamos conversar no WhatsApp e planejar como posso ajudar você.`,
                curso_online: `O programa da ${company} está estruturado em módulos práticos que cobrem todos os aspectos essenciais de ${segment}. Você terá acesso a conteúdos exclusivos, exercícios aplicados e mentorias personalizadas que aceleram seu aprendizado. Nosso método é baseado na prática real do mercado, garantindo que você desenvolva habilidades imediatamente aplicáveis. Além do conteúdo técnico, você recebe orientação sobre como posicionar-se no mercado e conquistar seus primeiros clientes.`
              },
              contato: {
                corporativo: `Pronto para transformar seu negócio com as soluções da ${company}? Nossa equipe especializada em ${segment} está aguardando sua mensagem no WhatsApp. Oferecemos atendimento personalizado, orçamentos sem compromisso e propostas desenvolvidas especialmente para suas necessidades. Não perca mais tempo com soluções genéricas - venha descobrir como nossa expertise pode fazer a diferença no seu projeto. Clique no botão e vamos conversar agora mesmo!`,
                servicos: `Vamos conversar sobre seu projeto? Como especialista em ${segment}, estou pronto para entender suas necessidades e desenvolver a solução perfeita para você. Meu atendimento é 100% personalizado e focado no seu sucesso. Entre em contato via WhatsApp agora mesmo - respondo rapidamente e com proposta sob medida. Não deixe para depois, sua transformação começa com uma simples mensagem!`,
                curso_online: `Sua transformação profissional está a um clique de distância! Entre em contato via WhatsApp agora e garante sua vaga no curso de ${segment} da ${company}. Nossa equipe está pronta para esclarecer todas suas dúvidas, apresentar o programa completo e oferecer condições especiais. Vagas limitadas e descontos por tempo limitado. Não perca esta oportunidade única de alavancar sua carreira!`
              },
              diferenciais: {
                corporativo: `O que torna a ${company} única no mercado de ${segment}? Nossa abordagem diferenciada combina inovação com resultados comprovados. Oferecemos atendimento personalizado, soluções customizadas e um time de especialistas dedicados ao seu sucesso. Trabalhamos com transparência total, prazos realistas e foco em ROI. Além disso, nossa metodologia exclusiva garante entregas que superam expectativas. Escolha a ${company} e experimente a diferença de trabalhar com quem realmente se importa com seu resultado.`,
                servicos: `Por que escolher meus serviços de ${segment}? Porque você merece um profissional que entende suas necessidades e vai além do básico. Minha metodologia personalizada, atenção aos detalhes e compromisso com prazos fazem toda a diferença. Ofereço acompanhamento completo, suporte contínuo e garantia de satisfação. Cada projeto é tratado como único, com soluções desenvolvidas especialmente para seus objetivos. Experimente trabalhar com quem coloca seu sucesso em primeiro lugar.`,
                curso_online: `O que faz o curso da ${company} ser diferente? Nossa metodologia exclusiva combina teoria com prática real de mercado. Você terá acesso direto aos instrutores, suporte individualizado e uma comunidade engajada de alunos. Nosso conteúdo é constantemente atualizado e focado em resultados práticos. Além disso, oferecemos certificado reconhecido, networking qualificado e suporte na colocação profissional. Investir na ${company} é investir no seu futuro.`
              }
            };
            
            const sectionTemplates = templates[section as 'home' | 'sobre' | 'servicos' | 'contato' | 'diferenciais'];
            return sectionTemplates?.[siteType as 'corporativo' | 'servicos' | 'curso_online'] || 
                   `Conteúdo personalizado da ${company} sobre ${segment}. Entre em contato via WhatsApp e saiba mais sobre nossos serviços especializados.`;
          };
          
          generatedContent = generateSectionContent(sectionKey, companyN || 'nossa empresa', segmentN || 'nossos serviços', siteTypeN || 'corporativo', businessDesc2 || '');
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
