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

  // Aluno endpoint for authentication check
  app.get('/api/aluno', authMiddleware, async (req, res) => {
    try {
      const { password, ...alunoWithoutPassword } = req.aluno!;
      res.json(alunoWithoutPassword);
    } catch (error) {
      console.error("Error fetching aluno:", error);
      res.status(500).json({ message: "Falha ao buscar aluno" });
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
        return res.status(404).json({ message: "Projeto não encontrado" });
      }
      
      const sections = await storage.getContentSections(projectId);
      res.json(sections);
    } catch (error) {
      console.error("Error fetching content:", error);
      res.status(500).json({ message: "Falha ao buscar conteúdo" });
    }
  });

  app.post('/api/projects/:id/content', authMiddleware, async (req, res) => {
    try {
      const alunoId = req.aluno!.id;
      const projectId = parseInt(req.params.id);
      
      console.log(`Saving content section for project ${projectId}:`, req.body);
      
      // Verify project ownership
      const project = await storage.getProject(projectId, alunoId);
      if (!project) {
        return res.status(404).json({ message: "Projeto não encontrado" });
      }
      
      const sectionData = insertContentSectionSchema.parse({ ...req.body, projectId });
      console.log(`Parsed section data:`, sectionData);
      
      const section = await storage.upsertContentSection(sectionData);
      console.log(`Saved section result:`, section);
      
      res.json(section);
    } catch (error) {
      console.error("Error saving content section:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
      }
      res.status(500).json({ message: "Falha ao salvar seção de conteúdo" });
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
        return res.status(404).json({ message: "Projeto não encontrado" });
      }
      
      const template = await storage.getTemplate(projectId);
      res.json(template);
    } catch (error) {
      console.error("Error fetching template:", error);
      res.status(500).json({ message: "Falha ao buscar template" });
    }
  });

  app.post('/api/projects/:id/template', authMiddleware, async (req, res) => {
    try {
      const alunoId = req.aluno!.id;
      const projectId = parseInt(req.params.id);
      
      // Verify project ownership
      const project = await storage.getProject(projectId, alunoId);
      if (!project) {
        return res.status(404).json({ message: "Projeto não encontrado" });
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
      res.status(400).json({ message: "Falha ao salvar template" });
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
        return res.status(404).json({ message: "Projeto não encontrado" });
      }
      
      const prompt = await storage.getPrompt(projectId);
      res.json(prompt);
    } catch (error) {
      console.error("Error fetching prompt:", error);
      res.status(500).json({ message: "Falha ao buscar prompt" });
    }
  });

  app.post('/api/projects/:id/prompt', authMiddleware, async (req, res) => {
    try {
      const alunoId = req.aluno!.id;
      const projectId = parseInt(req.params.id);
      
      // Verify project ownership
      const project = await storage.getProject(projectId, alunoId);
      if (!project) {
        return res.status(404).json({ message: "Projeto não encontrado" });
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
      res.status(400).json({ message: "Falha ao salvar prompt" });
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
          
          // Use the structured prompt format for business description
          const businessPrompt = `Você é um especialista em marketing digital e copywriting. Crie uma descrição profissional e atrativa para a empresa "${companyName || 'nossa empresa'}".

INFORMAÇÕES DA EMPRESA:
- [Nome da Empresa]: ${companyName || 'Nossa Empresa'}
- [Segmento]: ${segment || 'Diversos Setores'}
- [Localização]: ${location || 'Nossa Região'}
- [Tipo de site]: ${siteType === 'corporativo' ? 'Site corporativo' : siteType === 'servicos' ? 'Site de serviços' : siteType === 'curso_online' ? 'Site de curso online' : 'Site corporativo'}

INSTRUÇÕES:
0. [Busque as informações gerais do segmento e os dados da empresa para gerar]
1. Escreva entre 80-120 palavras
2. Use linguagem profissional mas acessível
3. Destaque os principais serviços/produtos
4. Mencione diferenciais competitivos
5. Inclua benefícios para o cliente
6. Use tom confiante e credível
7. NÃO use frases clichês como "excelência" ou "qualidade superior"
8. Seja específico sobre o que a empresa oferece`;
          
          // Generate content following the structured prompt guidelines
          const generateBusinessDescription = (name: string, segment: string, location: string, siteType: string) => {
            const segmentServices: Record<string, string> = {
              'Veterinária e Pet Shop': 'serviços veterinários completos, produtos premium para pets, grooming especializado e acessórios exclusivos',
              'Tecnologia': 'desenvolvimento de software, consultoria em TI, soluções digitais personalizadas e automação de processos',
              'Medicina e Saúde': 'consultas especializadas, exames diagnósticos avançados, tratamentos personalizados e acompanhamento médico integral',
              'Educação': 'cursos especializados, metodologias inovadoras de ensino, certificações reconhecidas e desenvolvimento profissional',
              'Advocacia e Direito': 'consultoria jurídica especializada, representação legal, elaboração de contratos e assessoria empresarial',
              'Marketing e Publicidade': 'estratégias digitais personalizadas, campanhas publicitárias, branding e gestão de redes sociais',
              'Arquitetura e Design': 'projetos arquitetônicos únicos, design de interiores, consultoria em construção e reformas personalizadas'
            };
            
            const segmentDifferentials: Record<string, string> = {
              'Veterinária e Pet Shop': 'atendimento 24h, profissionais especializados, equipamentos modernos e amor genuíno pelos animais',
              'Tecnologia': 'metodologias ágeis, suporte técnico contínuo, soluções escaláveis e experiência em projetos complexos',
              'Medicina e Saúde': 'tecnologia de ponta, equipe multidisciplinar, atendimento humanizado e protocolos rigorosos de segurança',
              'Educação': 'professores qualificados, conteúdo atualizado, suporte individualizado e networking profissional',
              'Advocacia e Direito': 'experiência comprovada, atendimento personalizado, estratégias eficazes e transparência total',
              'Marketing e Publicidade': 'resultados mensuráveis, criatividade estratégica, análise de dados e ROI comprovado',
              'Arquitetura e Design': 'projetos sustentáveis, atenção aos detalhes, prazos cumpridos e orçamentos transparentes'
            };
            
            const services = segmentServices[segment] || 'soluções personalizadas e serviços especializados';
            const differentials = segmentDifferentials[segment] || 'atendimento personalizado, qualidade comprovada e compromisso com resultados';
            
            return `A ${name} atua no mercado de ${segment} em ${location}, oferecendo ${services}. Nossos diferenciais incluem ${differentials}, garantindo que cada cliente receba a atenção e o resultado que merece. Com foco em inovação e satisfação do cliente, construímos relacionamentos duradouros baseados em confiança, transparência e resultados consistentes que superam expectativas.`;
          };
          
          generatedContent = generateBusinessDescription(
            companyName || 'nossa empresa', 
            segment || 'diversos setores', 
            location || 'nossa região', 
            siteType || 'corporativo'
          );
          break;
          
        case 'site_objectives':
          const siteContext = context || {};
          const { companyName: company, segment: seg, siteType: type, location: loc, businessDescription: businessDesc } = siteContext;
          
          // Use the structured prompt format for site objectives
          const objectivesPrompt = `Você é um consultor de estratégia digital. Defina os objetivos principais que o site da empresa "${company || 'nossa empresa'}" deve alcançar.

INFORMAÇÕES DA EMPRESA:
- [Nome da Empresa]: ${company || 'Nossa Empresa'}
- [Segmento]: ${seg || 'Diversos Setores'}
- [Localização]: ${loc || 'Nossa Região'}
- [Tipo de site]: ${type === 'corporativo' ? 'Site corporativo' : type === 'servicos' ? 'Site de serviços' : type === 'curso_online' ? 'Site de curso online' : 'Site corporativo'}

INSTRUÇÕES:
0. [Busque os dados e descrição do negócio para gerar]
1. Escreva entre 60-100 palavras
2. Foque em objetivos práticos e mensuráveis
3. Priorize: Apresentação da marca, facilitar contato via whatsapp, mostrar credibilidade
4. Mencione integração com WhatsApp se aplicável
5. Use linguagem direta e orientada a resultados
6. Gere insights
7. Evite gerar formulários`;
          
          // Generate objectives following the structured prompt guidelines
          const generateSiteObjectives = (name: string, segment: string, siteType: string, location: string) => {
            const typeObjectives = {
              'corporativo': `Apresentar a marca ${name} como referência no mercado de ${segment}, destacando credibilidade e expertise. Facilitar contato direto via WhatsApp para consultas e orçamentos. Demonstrar resultados através de cases e depoimentos que comprovem nossa capacidade de entregar soluções eficazes.`,
              'servicos': `Posicionar ${name} como especialista confiável em ${segment}, mostrando portfólio e metodologia de trabalho. Gerar leads qualificados através de WhatsApp para conversas personalizadas. Construir autoridade no mercado através de conteúdo relevante e resultados comprovados.`,
              'curso_online': `Estabelecer ${name} como plataforma educacional de referência em ${segment}. Atrair estudantes interessados através de conteúdo de valor e depoimentos. Facilitar matrículas e esclarecimentos via WhatsApp, criando relacionamento próximo com futuros alunos.`
            };
            
            return typeObjectives[siteType as keyof typeof typeObjectives] || 
              `Fortalecer presença digital da ${name}, gerar leads qualificados no segmento de ${segment} e facilitar contato via WhatsApp para conversões efetivas.`;
          };
          
          generatedContent = generateSiteObjectives(
            company || 'nossa empresa', 
            seg || 'atuação', 
            type || 'corporativo',
            loc || 'nossa região'
          );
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
