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

  insertPromptSchema 
} from "@shared/schema";
import { z } from "zod";
import OpenAI from "openai";
import { adminService } from "./adminService";
import { requireCredits, consumeCredits, getUserCreditStatus, addCreditsToUser } from "./creditMiddleware";
import { registerPartnershipRoutes } from "./partnershipRoutes";

// OpenAI client will be initialized dynamically via adminService

export async function registerRoutes(app: Express): Promise<Server> {
  // Add cookie parser
  app.use(cookieParser());

  // Register partnership routes
  registerPartnershipRoutes(app);

  // Auth routes
  app.post('/api/auth/register', async (req, res) => {
    try {
      const data = registerSchema.parse(req.body);
      
      // Validate the registration code
      const VALID_CODE = "ALUNOTGS@2";
      if (data.validationCode !== VALID_CODE) {
        return res.status(400).json({ 
          message: 'Código de validação inválido. Entre em contato com o administrador para obter o código correto.' 
        });
      }
      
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

  app.post('/api/projects/:id/prompt', authMiddleware, requireCredits('business_analysis'), async (req, res) => {
    try {
      const alunoId = req.aluno!.id;
      const projectId = parseInt(req.params.id);
      
      // Verify project ownership
      const project = await storage.getProject(projectId, alunoId);
      if (!project) {
        return res.status(404).json({ message: "Projeto não encontrado" });
      }
      
      // Calculate character count automatically
      const { content, promptLight, businessContext, promptType } = req.body;
      const promptData = {
        projectId,
        content,
        promptLight: promptLight || null,
        businessContext: businessContext || null,
        promptType: promptType || 'complete',
        characterCount: content ? content.length : 0,
        generated: true
      };
      
      const prompt = await storage.upsertPrompt(promptData);
      
      // Consume credits for prompt generation and business analysis
      await consumeCredits(alunoId, 'business_analysis', projectId, 0, {
        promptType,
        characterCount: promptData.characterCount,
        projectName: project.name
      });
      
      // Update project to completed with step 3 (final step)
      await storage.updateProject(projectId, alunoId, { 
        status: 'concluido',
        currentStep: 3,
        completedAt: new Date()
      });
      
      res.json(prompt);
    } catch (error) {
      console.error("Error saving prompt:", error);
      res.status(400).json({ message: "Falha ao salvar prompt" });
    }
  });



  // Strategic Variables Generation endpoint
  app.post('/api/projects/:id/generate-strategic-variables', authMiddleware, requireCredits('strategic_variables'), async (req, res) => {
    try {
      const alunoId = req.aluno!.id;
      const projectId = parseInt(req.params.id);
      
      // Verify project ownership
      const project = await storage.getProject(projectId, alunoId);
      if (!project) {
        return res.status(404).json({ message: "Projeto não encontrado" });
      }
      
      // Simulate AI processing time
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Generate strategic variables based on project data
      const generateStrategicVariables = (projectData: any) => {
        const { name, segment, location, businessSummary, businessProposal, businessDescription, siteObjectives } = projectData;
        
        // Base variables for different segments
        const segmentVariables: Record<string, any> = {
          'Veterinária e Pet Shop': {
            what_i_offer: `Serviços veterinários especializados e produtos de qualidade para pets em ${location}`,
            business_sector: 'Saúde Animal e Pet Care',
            competitive_differential: 'Atendimento personalizado com foco no bem-estar animal e orientação aos tutores',
            target_audience: 'Tutores de pets que buscam cuidados de qualidade para seus animais de estimação',
            audience_challenges: 'Dificuldade em encontrar veterinários de confiança, preocupação com a saúde dos pets, falta de orientação sobre cuidados preventivos',
            audience_aspirations: 'Garantir vida longa e saudável para seus pets, ter um veterinário de confiança, acesso a produtos de qualidade',
            brand_voice: 'Cuidadoso, profissional e empático, com linguagem acessível mas técnica quando necessário',
            strategic_objective: 'Ser a referência em cuidados veterinários na região, reconhecida pela qualidade e carinho com os animais',
            core_philosophy: 'Cada animal merece cuidados de excelência e tutores bem orientados fazem a diferença na saúde dos pets',
            delivery_model: 'Consultas presenciais com acompanhamento preventivo, orientação personalizada e produtos selecionados',
            social_proof: 'Anos de experiência, casos de sucesso em tratamentos, depoimentos de tutores satisfeitos',
            non_negotiable_values: 'Nunca comprometemos a qualidade do atendimento por questões comerciais ou pressa',
            market_context: 'Crescimento do mercado pet e humanização dos animais aumenta demanda por serviços especializados',
            final_promise: 'Transformar a relação entre tutores e pets através de cuidados veterinários de excelência',
            // Novas variáveis dinâmicas
            common_objections: 'Preocupação com custos de tratamento, receio de procedimentos desnecessários, desconfiança em estabelecimentos novos',
            desired_emotion: 'Tranquilidade e confiança no cuidado dos pets',
            third_service: 'Cirurgias especializadas e procedimentos de emergência',
            average_ticket: 'Sob consulta',
            accent_color: '#2d8a3e'
          },
          'Tecnologia': {
            what_i_offer: `Soluções tecnológicas e desenvolvimento de software para empresas em ${location}`,
            business_sector: 'Tecnologia da Informação e Desenvolvimento de Software',
            competitive_differential: 'Soluções personalizadas com foco em resultados práticos e ROI comprovado',
            target_audience: 'Empresas que precisam otimizar processos através da tecnologia',
            audience_challenges: 'Sistemas desatualizados, processos manuais ineficientes, falta de integração entre ferramentas',
            audience_aspirations: 'Automatizar processos, aumentar produtividade, ter sistemas confiáveis e escaláveis',
            brand_voice: 'Técnico mas acessível, focado em resultados práticos e inovação',
            strategic_objective: 'Ser o parceiro tecnológico de referência para empresas que querem crescer com eficiência',
            core_philosophy: 'Tecnologia deve simplificar, não complicar - cada solução deve gerar valor real',
            delivery_model: 'Análise detalhada, desenvolvimento ágil, implementação acompanhada e suporte contínuo',
            social_proof: 'Projetos entregues, economia gerada para clientes, cases de sucesso documentados',
            non_negotiable_values: 'Não entregamos soluções que não agregam valor real ou que não podemos suportar adequadamente',
            market_context: 'Transformação digital acelerada pós-pandemia aumenta demanda por soluções tecnológicas',
            final_promise: 'Transformar desafios empresariais em oportunidades através da tecnologia',
            // Novas variáveis dinâmicas
            common_objections: 'Alto investimento inicial, receio de mudanças nos processos, dúvidas sobre retorno do investimento',
            desired_emotion: 'Confiança na evolução tecnológica do negócio',
            third_service: 'Consultoria em transformação digital',
            average_ticket: 'R$ 5.000-50.000 por projeto',
            accent_color: '#1e40af'
          },
          'Serviços Automotivos': {
            what_i_offer: `Serviços automotivos especializados e peças de qualidade para veículos em ${location}`,
            business_sector: 'Setor Automotivo e Manutenção Veicular',
            competitive_differential: 'Diagnóstico preciso, serviços técnicos especializados e peças originais',
            target_audience: 'Proprietários de veículos que buscam manutenção de qualidade e confiabilidade',
            audience_challenges: 'Medo de ser enganado em oficinas, falta de transparência nos orçamentos, baixa qualidade dos serviços',
            audience_aspirations: 'Ter um veículo sempre funcionando, economia com manutenção preventiva, confiança no serviço prestado',
            brand_voice: 'Técnico mas didático, transparente e confiável',
            strategic_objective: 'Ser a oficina de referência na região, reconhecida pela honestidade e qualidade técnica',
            core_philosophy: 'Transparência total e qualidade técnica são fundamentais para a confiança do cliente',
            delivery_model: 'Diagnóstico gratuito, orçamento detalhado, execução com peças de qualidade e garantia',
            social_proof: 'Anos de experiência, mecânicos certificados, depoimentos de clientes satisfeitos',
            non_negotiable_values: 'Nunca enganamos clientes ou usamos peças de baixa qualidade',
            market_context: 'Crescimento da frota de veículos aumenta demanda por serviços automotivos confiáveis',
            final_promise: 'Manter seu veículo sempre funcionando com segurança e economia',
            // Novas variáveis dinâmicas
            common_objections: 'Medo de ser enganado, preocupação com custos altos, desconfiança na qualidade das peças',
            desired_emotion: 'Segurança e tranquilidade com o veículo',
            third_service: 'Vistoria técnica e laudo especializado',
            average_ticket: 'R$ 200-800 por serviço',
            accent_color: '#dc2626'
          },
          'Marketing Digital': {
            what_i_offer: `Estratégias de marketing digital e gestão de campanhas para empresas em ${location}`,
            business_sector: 'Marketing Digital e Publicidade Online',
            competitive_differential: 'Estratégias baseadas em dados reais e foco em ROI mensurável',
            target_audience: 'Empresas que precisam aumentar vendas através do marketing digital',
            audience_challenges: 'Baixo retorno em campanhas, dificuldade para alcançar público-alvo, concorrência acirrada online',
            audience_aspirations: 'Aumentar vendas, fortalecer marca online, gerar leads qualificados consistentemente',
            brand_voice: 'Estratégico, orientado por dados e focado em resultados',
            strategic_objective: 'Ser a agência de marketing digital que mais gera resultados reais para clientes',
            core_philosophy: 'Marketing eficaz é baseado em dados, estratégia e execução consistente',
            delivery_model: 'Auditoria completa, estratégia personalizada, execução acompanhada e otimização contínua',
            social_proof: 'Cases de sucesso, crescimento comprovado de clientes, certificações em plataformas',
            non_negotiable_values: 'Não prometemos resultados irreais ou usamos técnicas antiéticas',
            market_context: 'Digitalização acelerada torna marketing online essencial para qualquer negócio',
            final_promise: 'Transformar investimento em marketing em crescimento real e sustentável do negócio',
            // Novas variáveis dinâmicas
            common_objections: 'Desconfiança em agências, experiências ruins anteriores, dúvidas sobre ROI',
            desired_emotion: 'Confiança no crescimento do negócio',
            third_service: 'Auditoria completa de marketing digital',
            average_ticket: 'R$ 2.000-15.000 mensais',
            accent_color: '#7c3aed'
          },
          'Medicina e Saúde': {
            what_i_offer: `Atendimento médico especializado e cuidados de saúde em ${location}`,
            business_sector: 'Medicina e Cuidados de Saúde',
            competitive_differential: 'Atendimento humanizado com tempo adequado para cada paciente',
            target_audience: 'Pessoas que buscam cuidados médicos de qualidade e atendimento diferenciado',
            audience_challenges: 'Dificuldade para conseguir consultas, atendimento impessoal, falta de tempo com médico',
            audience_aspirations: 'Ter saúde plena, atendimento de qualidade, médico de confiança disponível',
            brand_voice: 'Empático, científico e acolhedor',
            strategic_objective: 'Ser referência em cuidados médicos humanizados e de excelência na região',
            core_philosophy: 'Cada paciente merece atenção individualizada e cuidados de primeira qualidade',
            delivery_model: 'Consultas sem pressa, diagnóstico preciso, acompanhamento personalizado',
            social_proof: 'Especialização reconhecida, cases de sucesso, depoimentos de pacientes',
            non_negotiable_values: 'Nunca comprometemos o tempo de consulta ou a qualidade do atendimento',
            market_context: 'Crescente busca por atendimento médico humanizado e personalizado',
            final_promise: 'Proporcionar saúde plena através de cuidados médicos de excelência',
            // Novas variáveis dinâmicas
            common_objections: 'Dificuldade para marcar consultas, preocupação com custos, receio de diagnósticos',
            desired_emotion: 'Confiança e bem-estar com a saúde',
            third_service: 'Medicina preventiva e check-ups completos',
            average_ticket: 'R$ 200-600 por consulta',
            accent_color: '#059669'
          },
          'Nutrição': {
            what_i_offer: `Consultas nutricionais personalizadas e planejamento alimentar em ${location}`,
            business_sector: 'Nutrição e Saúde Alimentar',
            competitive_differential: 'Planos alimentares personalizados baseados no estilo de vida real do paciente',
            target_audience: 'Pessoas que buscam melhorar saúde e qualidade de vida através da alimentação',
            audience_challenges: 'Dietas restritivas que não funcionam, falta de conhecimento sobre alimentação saudável',
            audience_aspirations: 'Emagrecer de forma saudável, ter mais energia, desenvolver hábitos alimentares sustentáveis',
            brand_voice: 'Acolhedor, científico e motivador',
            strategic_objective: 'Ser a nutricionista que mais transforma vidas através da alimentação consciente',
            core_philosophy: 'Alimentação saudável deve ser prazerosa e sustentável a longo prazo',
            delivery_model: 'Avaliação completa, plano personalizado, acompanhamento semanal e ajustes constantes',
            social_proof: 'Transformações reais de pacientes, especialização reconhecida, métodos comprovados',
            non_negotiable_values: 'Não prescrevemos dietas milagrosas ou métodos insustentáveis',
            market_context: 'Crescente conscientização sobre importância da alimentação para saúde e bem-estar',
            final_promise: 'Transformar sua relação com a comida e alcançar seus objetivos de saúde',
            // Novas variáveis dinâmicas
            common_objections: 'Dietas muito restritivas, medo de não conseguir seguir o plano, preocupação com custos',
            desired_emotion: 'Confiança na mudança de hábitos alimentares',
            third_service: 'Consultoria nutricional para empresas',
            average_ticket: 'R$ 150-400 por consulta',
            accent_color: '#f59e0b'
          },
          'Personal Trainer': {
            what_i_offer: `Treinamento personalizado e acompanhamento fitness em ${location}`,
            business_sector: 'Fitness e Condicionamento Físico',
            competitive_differential: 'Treinos 100% personalizados baseados na condição física e objetivos individuais',
            target_audience: 'Pessoas que querem melhorar forma física com acompanhamento profissional',
            audience_challenges: 'Falta de motivação, não saber treinar corretamente, medo de se machucar',
            audience_aspirations: 'Ter corpo saudável, ganhar força e resistência, desenvolver disciplina nos treinos',
            brand_voice: 'Motivador, técnico e encorajador',
            strategic_objective: 'Ser o personal trainer que mais ajuda pessoas a alcançar seus objetivos fitness',
            core_philosophy: 'Todo corpo tem potencial - é preciso treino inteligente e consistência',
            delivery_model: 'Avaliação física completa, treino personalizado, acompanhamento constante e motivação',
            social_proof: 'Transformações reais de alunos, certificações técnicas, metodologia comprovada',
            non_negotiable_values: 'Nunca colocamos alunos em risco ou prometemos resultados impossíveis',
            market_context: 'Crescente busca por qualidade de vida e saúde física impulsiona mercado fitness',
            final_promise: 'Transformar seu corpo e mente através do treinamento inteligente e consistente',
            // Novas variáveis dinâmicas
            common_objections: 'Falta de tempo para treinar, receio de não conseguir acompanhar, preocupação com lesões',
            desired_emotion: 'Motivação e confiança no próprio potencial',
            third_service: 'Avaliação física completa e bioimpedância',
            average_ticket: 'R$ 200-600 por mês',
            accent_color: '#ea580c'
          },
          'Psicologia': {
            what_i_offer: `Atendimento psicológico especializado e suporte emocional em ${location}`,
            business_sector: 'Psicologia e Saúde Mental',
            competitive_differential: 'Abordagem humanizada com técnicas terapêuticas atualizadas e acolhimento genuíno',
            target_audience: 'Pessoas que buscam bem-estar emocional e desenvolvimento pessoal',
            audience_challenges: 'Ansiedade, depressão, dificuldades de relacionamento, falta de autoconhecimento',
            audience_aspirations: 'Ter equilíbrio emocional, relacionamentos saudáveis, autoconhecimento e qualidade de vida',
            brand_voice: 'Acolhedor, empático e profissional',
            strategic_objective: 'Ser referência em cuidados psicológicos que realmente transformam vidas',
            core_philosophy: 'Cada pessoa possui recursos internos que podem ser desenvolvidos para o bem-estar',
            delivery_model: 'Acolhimento inicial, plano terapêutico personalizado, sessões regulares com acompanhamento',
            social_proof: 'Especialização reconhecida, casos de sucesso, formação continuada',
            non_negotiable_values: 'Nunca comprometemos sigilo profissional ou julgamos nossos pacientes',
            market_context: 'Crescente consciência sobre importância da saúde mental aumenta procura por terapia',
            final_promise: 'Desenvolver seu potencial emocional para uma vida mais plena e equilibrada',
            // Novas variáveis dinâmicas
            common_objections: 'Receio de julgamento, dúvidas sobre eficácia da terapia, preocupação com sigilo',
            desired_emotion: 'Acolhimento e esperança de mudança',
            third_service: 'Terapia de casal e orientação familiar',
            average_ticket: 'R$ 150-300 por sessão',
            accent_color: '#8b5cf6'
          },
          'Restaurante': {
            what_i_offer: `Experiência gastronômica única com pratos especiais em ${location}`,
            business_sector: 'Gastronomia e Alimentação',
            competitive_differential: 'Receitas exclusivas com ingredientes selecionados e atendimento personalizado',
            target_audience: 'Pessoas que buscam experiências gastronômicas especiais e momentos únicos',
            audience_challenges: 'Dificuldade para encontrar comida de qualidade, falta de opções diferenciadas na região',
            audience_aspirations: 'Viver experiências gastronômicas memoráveis, encontrar sabores únicos, ter momentos especiais',
            brand_voice: 'Acolhedor, sofisticado e apaixonado por gastronomia',
            strategic_objective: 'Ser o restaurante mais lembrado pela qualidade dos pratos e experiência proporcionada',
            core_philosophy: 'Boa comida une pessoas e cria memórias que duram para sempre',
            delivery_model: 'Ingredientes frescos, preparo artesanal, apresentação cuidadosa e atendimento atencioso',
            social_proof: 'Avaliações positivas, clientes fiéis, reconhecimento gastronômico local',
            non_negotiable_values: 'Nunca comprometemos qualidade dos ingredientes ou frescor dos pratos',
            market_context: 'Crescente valorização de experiências gastronômicas diferenciadas e artesanais',
            final_promise: 'Proporcionar experiências gastronômicas inesquecíveis que alimentam corpo e alma',
            // Novas variáveis dinâmicas
            common_objections: 'Preocupação com preços, receio de não gostar dos pratos, dúvidas sobre qualidade',
            desired_emotion: 'Prazer e satisfação gastronômica',
            third_service: 'Eventos gastronômicos e experiências especiais',
            average_ticket: 'R$ 80-200 por pessoa',
            accent_color: '#dc2626'
          },
          'Turismo': {
            what_i_offer: `Experiências turísticas personalizadas e roteiros exclusivos em ${location}`,
            business_sector: 'Turismo e Experiências',
            competitive_differential: 'Roteiros personalizados com experiências autênticas e locais exclusivos',
            target_audience: 'Pessoas que buscam experiências de viagem únicas e autênticas',
            audience_challenges: 'Roteiros genéricos, falta de tempo para planejar, experiências turísticas superficiais',
            audience_aspirations: 'Viver experiências autênticas, conhecer culturas locais, criar memórias especiais',
            brand_voice: 'Aventureiro, conhecedor e inspirador',
            strategic_objective: 'Ser referência em experiências turísticas que realmente conectam pessoas aos destinos',
            core_philosophy: 'Viajar é sobre conexões reais - com lugares, pessoas e culturas autênticas',
            delivery_model: 'Planejamento personalizado, guias especializados, experiências exclusivas e suporte total',
            social_proof: 'Clientes que retornam, avaliações excepcionais, parcerias locais estabelecidas',
            non_negotiable_values: 'Nunca oferecemos experiências superficiais ou exploramos comunidades locais',
            market_context: 'Crescente busca por turismo de experiência e conexão autêntica com destinos',
            final_promise: 'Criar experiências de viagem transformadoras que conectam você aos destinos',
            // Novas variáveis dinâmicas
            common_objections: 'Preocupação com custos de viagem, receio de experiências desorganizadas, falta de confiança',
            desired_emotion: 'Aventura e descoberta autêntica',
            third_service: 'Turismo corporativo e eventos especiais',
            average_ticket: 'R$ 500-2.500 por experiência',
            accent_color: '#0ea5e9'
          },
          'Consultoria': {
            what_i_offer: `Consultoria empresarial especializada e soluções estratégicas para empresas em ${location}`,
            business_sector: 'Consultoria Empresarial e Estratégica',
            competitive_differential: 'Diagnóstico preciso com soluções práticas baseadas em experiência comprovada',
            target_audience: 'Empresários e gestores que enfrentam desafios complexos nos negócios',
            audience_challenges: 'Problemas de gestão, baixa produtividade, falta de estratégia clara, decisões equivocadas',
            audience_aspirations: 'Ter negócio próspero, tomar decisões assertivas, otimizar resultados e crescer sustentavelmente',
            brand_voice: 'Estratégico, experiente e orientado por resultados',
            strategic_objective: 'Ser o consultor de referência para empresas que querem crescer de forma inteligente',
            core_philosophy: 'Problemas complexos exigem análise profunda e soluções práticas e sustentáveis',
            delivery_model: 'Diagnóstico completo, estratégia customizada, implementação acompanhada e medição de resultados',
            social_proof: 'Cases de sucesso comprovados, empresas transformadas, expertise reconhecida no mercado',
            non_negotiable_values: 'Nunca oferecemos soluções genéricas ou prometemos resultados sem base sólida',
            market_context: 'Competitividade crescente exige gestão profissional e estratégias bem estruturadas',
            final_promise: 'Transformar desafios empresariais em oportunidades de crescimento sustentável',
            // Novas variáveis dinâmicas
            common_objections: 'Alto investimento em consultoria, receio de mudanças organizacionais, dúvidas sobre resultados',
            desired_emotion: 'Confiança no crescimento do negócio',
            third_service: 'Mentoria executiva personalizada',
            average_ticket: 'R$ 3.000-20.000 por projeto',
            accent_color: '#0f766e'
          },
          'Educação': {
            what_i_offer: `Cursos especializados e capacitação profissional em ${location}`,
            business_sector: 'Educação e Desenvolvimento Profissional',
            competitive_differential: 'Metodologia prática com conteúdo atualizado e aplicação real no mercado',
            target_audience: 'Profissionais que buscam capacitação e estudantes que querem se destacar',
            audience_challenges: 'Conteúdos desatualizados, falta de aplicação prática, dificuldade para se destacar no mercado',
            audience_aspirations: 'Desenvolver competências relevantes, avançar na carreira, ter conhecimento aplicável',
            brand_voice: 'Didático, atualizado e motivador',
            strategic_objective: 'Ser referência em educação que realmente prepara profissionais para o mercado',
            core_philosophy: 'Educação de qualidade deve ser prática, atual e conectada às necessidades reais',
            delivery_model: 'Conteúdo estruturado, metodologia prática, acompanhamento personalizado e aplicação real',
            social_proof: 'Alunos bem-sucedidos no mercado, cursos reconhecidos, metodologia comprovada',
            non_negotiable_values: 'Nunca oferecemos certificados sem aprendizado real ou conteúdo desatualizado',
            market_context: 'Mercado em constante mudança exige atualização profissional contínua',
            final_promise: 'Desenvolver competências que realmente fazem diferença na sua carreira',
            // Novas variáveis dinâmicas
            common_objections: 'Falta de tempo para estudar, dúvidas sobre qualidade do ensino, preocupação com investimento',
            desired_emotion: 'Confiança no desenvolvimento profissional',
            third_service: 'Mentoria de carreira individualizada',
            average_ticket: 'R$ 300-1.500 por curso',
            accent_color: '#7c2d12'
          }
        };
        
        // Get base variables for segment - if not found in predefined segments, generate with AI for custom segments
        let baseVars = segmentVariables[segment];
        
        if (!baseVars) {
          // For custom segments, generate intelligent variables based on business context
          const generateCustomSegmentVariables = (customSegment: string, businessContext: any) => {
            // Enhanced custom segment variables based on business context analysis
            const segmentLower = customSegment.toLowerCase();
            
            // Analyze segment type to provide better defaults
            let sectorType = 'Serviços Especializados';
            let voiceTone = 'Profissional, confiável e focado em resultados';
            let targetProfile = 'clientes que buscam qualidade e profissionalismo';
            let challenges = 'Dificuldade em encontrar serviços de qualidade e confiança no mercado';
            let aspirations = 'Alcançar seus objetivos com suporte especializado e resultados garantidos';
            let ticketRange = 'Sob consulta';
            let philosophy = 'Qualidade e relacionamento duradouro são fundamentais para o sucesso';
            
            // Specific customization for legal services (Advocacia/Jurídico)
            if (segmentLower.includes('advoca') || segmentLower.includes('jurid') || segmentLower.includes('direito')) {
              sectorType = 'Serviços Jurídicos e Advocacia';
              voiceTone = 'Sério, confiável e técnico, mas acessível ao cliente';
              targetProfile = 'pessoas e empresas que precisam de assessoria jurídica especializada';
              challenges = 'Complexidade dos processos legais, custos advocatícios elevados, dificuldade para encontrar advogados especializados';
              aspirations = 'Resolver questões legais com segurança, ter assessoria jurídica confiável, proteger seus direitos';
              ticketRange = 'R$ 300-2.000 por consulta/procedimento';
              philosophy = 'O direito deve ser acessível e cada cliente merece defesa técnica de excelência';
            }
            // Architecture/Construction
            else if (segmentLower.includes('arquit') || segmentLower.includes('construç') || segmentLower.includes('engenharia')) {
              sectorType = 'Arquitetura e Construção';
              voiceTone = 'Técnico, criativo e orientado por soluções';
              targetProfile = 'proprietários que desejam construir, reformar ou projetar espaços';
              challenges = 'Projetos mal executados, custos que estouram o orçamento, dificuldade para visualizar o resultado';
              aspirations = 'Ter o espaço dos sonhos, projeto executado dentro do prazo e orçamento, valorização do imóvel';
              ticketRange = 'R$ 2.000-50.000 por projeto';
              philosophy = 'Cada espaço deve refletir a personalidade e necessidades de quem o habita';
            }
            // Accounting/Financial
            else if (segmentLower.includes('contab') || segmentLower.includes('financ') || segmentLower.includes('fiscal')) {
              sectorType = 'Contabilidade e Gestão Financeira';
              voiceTone = 'Técnico, preciso e orientado por compliance';
              targetProfile = 'empresários e gestores que precisam de suporte contábil e fiscal';
              challenges = 'Complexidade das obrigações fiscais, medo de multas e autuações, falta de controle financeiro';
              aspirations = 'Estar em dia com todas as obrigações, ter controle financeiro total, focar no core business';
              ticketRange = 'R$ 500-5.000 mensais';
              philosophy = 'Gestão financeira organizada é a base para o crescimento sustentável dos negócios';
            }
            // Add more intelligent defaults based on segment analysis
            
            return {
              what_i_offer: `${businessContext.name || 'Nossa empresa'} é uma empresa especializada em ${sectorType.toLowerCase()}, localizada em ${businessContext.location}, dedicada a oferecer ${businessContext.businessSummary ? 'soluções personalizadas baseadas em nossa expertise' : 'serviços de qualidade e atendimento diferenciado'}.`,
              business_sector: sectorType,
              competitive_differential: 'Atendimento personalizado com foco em resultados e expertise especializada no segmento',
              target_audience: targetProfile.charAt(0).toUpperCase() + targetProfile.slice(1),
              audience_challenges: challenges,
              audience_aspirations: aspirations,
              brand_voice: voiceTone,
              strategic_objective: `Ser referência em ${customSegment.toLowerCase()} na região, reconhecida pela qualidade técnica e atendimento diferenciado`,
              core_philosophy: philosophy,
              delivery_model: 'Atendimento personalizado com acompanhamento próximo e foco na satisfação do cliente',
              social_proof: 'Experiência comprovada no mercado, casos de sucesso e clientes satisfeitos',
              non_negotiable_values: 'Nunca comprometemos a qualidade técnica ou ética profissional por questões comerciais',
              market_context: `Crescimento da demanda por serviços especializados de ${customSegment.toLowerCase()} no mercado atual`,
              final_promise: 'Entregar resultados excepcionais que superam expectativas e geram valor real',
              // Additional strategic variables
              common_objections: 'Preocupação com custos, dúvidas sobre prazo de entrega, receio com a qualidade do serviço',
              desired_emotion: 'Confiança e segurança na escolha profissional',
              third_service: 'Consultoria especializada e orientação estratégica',
              average_ticket: ticketRange,
              accent_color: '#059669' // Default professional green
            };
          };
          
          baseVars = generateCustomSegmentVariables(segment, { 
            name, 
            location, 
            businessSummary, 
            businessProposal, 
            businessDescription 
          });
        }
        
        // Customize based on business summary and proposal if available
        if (businessSummary || businessProposal) {
          const combinedText = (businessSummary + ' ' + businessProposal).toLowerCase();
          
          // Enhance target audience based on content
          if (combinedText.includes('empresa')) {
            baseVars.target_audience = baseVars.target_audience.replace('Clientes', 'Empresas');
          }
          if (combinedText.includes('família')) {
            baseVars.target_audience = baseVars.target_audience.replace('Clientes', 'Famílias');
          }
          if (combinedText.includes('profission')) {
            baseVars.target_audience = baseVars.target_audience.replace('Clientes', 'Profissionais');
          }
          
          // Enhance what_i_offer based on business description
          if (businessDescription && businessDescription.length > 50) {
            const firstSentence = businessDescription.split('.')[0];
            if (firstSentence.length > 20) {
              baseVars.what_i_offer = firstSentence + (firstSentence.endsWith('.') ? '' : '.');
            }
          }
        }
        
        return baseVars;
      };
      
      const strategicVariables = generateStrategicVariables(project);
      
      // Update briefing with strategic variables and auto-generated basic fields
      const briefing = await storage.getBriefing(projectId);
      
      // Generate basic briefing fields from strategic variables
      const siteObjective = `Criar um site de alta conversão para ${project.companyName}, focado em ${strategicVariables.strategic_objective || 'gerar leads qualificados e aumentar vendas'}.`;
      const targetAudience = strategicVariables.target_audience || `Clientes que buscam serviços de ${project.segment} de qualidade`;
      const differentials = strategicVariables.competitive_differential || 'Atendimento personalizado e qualidade superior';
      
      // Auto-populate contact info from project and set default CTAs and pricing  
      const briefingData = {
        projectId,
        ...briefing,
        siteObjective,
        targetAudience,
        differentials,
        strategicVariables,
        // Auto-populate contact information from project
        whatsappNumber: briefing?.whatsappNumber || project.whatsapp || "",
        emailAddress: briefing?.emailAddress || project.email || "",
        companyLocation: briefing?.companyLocation || project.location || "",
        // Auto-generate CTAs 
        cta1: briefing?.cta1 || (project.whatsapp ? "Falar no WhatsApp Agora" : "Entre em Contato"),
        cta2: briefing?.cta2 || "Solicite um Orçamento", 
        cta3: briefing?.cta3 || "Saiba Mais"
      };
      
      // Set default "Sob consulta" for average_ticket if not provided
      if (briefingData.strategicVariables && !briefingData.strategicVariables.average_ticket) {
        briefingData.strategicVariables.average_ticket = "Sob consulta";
      }
      
      await storage.upsertBriefing(briefingData);
      
      // Consume credits for strategic variables generation
      await consumeCredits(alunoId, 'strategic_variables', undefined, 0, {
        projectId,
        variablesGenerated: Object.keys(strategicVariables).length
      });
      
      res.json({ 
        strategicVariables,
        siteObjective,
        targetAudience,
        differentials
      });
    } catch (error) {
      console.error("Error generating strategic variables:", error);
      res.status(500).json({ message: "Falha ao gerar variáveis estratégicas" });
    }
  });

  // AI-Enhanced Content Generation endpoint (with credit control)
  app.post('/api/ai/generate', authMiddleware, requireCredits('content_section'), async (req, res) => {
    try {
      const { type, context } = req.body;
      
      let generatedContent = '';
      
      // Enhanced AI generation for content sections
      const openai = await adminService.getOpenAIClient();
      if (type === 'content_section' && openai && await adminService.isAIEnabled()) {
        try {
          const { 
            sectionKey = 'home', 
            companyName, 
            segment, 
            siteType, 
            businessDescription,
            strategicVariables 
          } = context || {};
          
          const contextInfo = businessDescription ? `\nInformações da empresa: ${businessDescription}` : '';
          const variablesInfo = strategicVariables ? `\nVariáveis estratégicas: ${JSON.stringify(strategicVariables, null, 2)}` : '';
          
          // Get strategic variables for better content generation
          const {
            what_i_offer = '',
            target_audience = '',
            competitive_differential = '',
            brand_voice = '',
            strategic_objective = '',
            core_philosophy = '',
            delivery_model = '',
            final_promise = '',
            common_objections = '',
            desired_emotion = ''
          } = strategicVariables || {};

          const sectionPrompts = {
            home: `BRIEFING COPY: Seção Hero/Home - Primeira Impressão Decisiva

OBJETIVO: Capturar atenção e gerar interesse imediato em ${companyName || 'empresa'} (${segment || 'diversos'})

DADOS ESTRATÉGICOS:
• Oferta Principal: ${what_i_offer}
• Avatar do Cliente: ${target_audience}
• Vantagem Competitiva: ${competitive_differential}
• Personalidade da Marca: ${brand_voice}
• Promessa de Valor: ${final_promise}
• Gatilho Emocional: ${desired_emotion}

ESTRUTURA OBRIGATÓRIA (Hero Section):
1. HEADLINE (1 linha): Promessa clara + benefício específico para ${target_audience}
2. SUBHEADLINE (2-3 linhas): Elabore como entregamos ${final_promise} usando ${competitive_differential}
3. SOCIAL PROOF (1 linha): Credibilidade ou autoridade no ${segment}
4. CTA PRINCIPAL: WhatsApp com urgência suave

TÉCNICAS DE COPYWRITING:
• Inicie com problema/desejo do ${target_audience}
• Use ${brand_voice} consistentemente
• Evoque ${desired_emotion} sutilmente
• Foque em benefícios transformacionais
• Linguagem ativa e direta
• Sem jargões técnicos excessivos

LIMITE: 100-120 palavras total${contextInfo}`,

            sobre: `BRIEFING COPY: Seção Sobre - Construção de Confiança e Autoridade

OBJETIVO: Estabelecer credibilidade e conexão emocional com ${companyName || 'empresa'} (${segment})

ELEMENTOS ESTRATÉGICOS:
• Missão/Filosofia: ${core_philosophy}
• Propósito Maior: ${strategic_objective}  
• Metodologia Única: ${delivery_model}
• Diferenciação: ${competitive_differential}
• Personalidade: ${brand_voice}

ESTRUTURA NARRATIVA (Storytelling):
1. ORIGEM (2-3 linhas): Por que ${companyName} foi criada? Conecte com ${core_philosophy}
2. JORNADA (3-4 linhas): Como desenvolvemos nossa metodologia ${delivery_model} para alcançar ${strategic_objective}
3. DIFERENCIAL (2-3 linhas): O que nos torna únicos no ${segment}: ${competitive_differential}
4. VALORES (2 linhas): Como nossa filosofia impacta nossos clientes
5. CONVITE (1 linha): Chamada suave para conhecer nosso trabalho

TÉCNICAS APLICADAS:
• Storytelling emocional (jornada do fundador/empresa)
• Tom ${brand_voice} consistente
• Foco em propósito, não apenas histórico
• Evidências de expertise sem arrogância
• Humanização da marca
• Evitar ego trip - foque no cliente

LIMITE: 160-180 palavras${contextInfo}`,

            servicos: `BRIEFING COPY: Seção Serviços - Apresentação de Soluções

OBJETIVO: Demonstrar como nossos serviços resolvem problemas específicos de ${target_audience}

PORTFOLIO ESTRATÉGICO:
• Oferta Principal: ${what_i_offer}
• Cliente Ideal: ${target_audience}
• Metodologia: ${delivery_model}
• Tom de Comunicação: ${brand_voice}

ESTRUTURA DE SERVIÇOS (Benefit-Driven):
Para cada serviço principal:
1. NOME DO SERVIÇO (descritivo e orientado a resultado)
2. PROBLEMA QUE RESOLVE (para ${target_audience})
3. COMO ENTREGAMOS (baseado em ${delivery_model})
4. BENEFÍCIO ESPECÍFICO (resultado mensurável/transformação)

DIRETRIZES DE COPY:
• Organizar 3-4 serviços principais de ${what_i_offer}
• Foco em "o que o cliente ganha" vs "o que fazemos"
• Linguagem ${brand_voice} consistente  
• Conectar cada serviço com dores reais de ${target_audience}
• Evitar listas genéricas - seja específico ao ${segment}
• Uso de verbos de ação e resultados concretos
• Hierarquia clara: serviço principal primeiro

FORMATO: Lista estruturada ou cards organizados
LIMITE: 140-160 palavras total${contextInfo}`,

            contato: `BRIEFING COPY: Seção Contato - Eliminação de Atritos e Conversão

OBJETIVO: Facilitar o primeiro contato e eliminar barreiras para conversão

INTELIGÊNCIA DE OBJEÇÕES:
• Resistências Comuns: ${common_objections}
• Promessa de Entrega: ${final_promise}
• Estado Emocional Desejado: ${desired_emotion}
• Personalidade de Comunicação: ${brand_voice}

ARQUITETURA DE CONVERSÃO:
1. TRANQUILIZAÇÃO (1-2 linhas): Remover principais objeções: ${common_objections}
2. FACILIDADE (1 linha): WhatsApp como canal preferencial e simples
3. PROMESSA DE RESPOSTA (1 linha): Tempo específico de retorno
4. REFORÇO DE VALOR (1 linha): Lembrar ${final_promise}
5. CTA FINAL (1 linha): Urgência positiva para ${desired_emotion}

TÉCNICAS DE REDUÇÃO DE ATRITO:
• Tom ${brand_voice} acolhedor e profissional
• Linguagem que transmite disponibilidade
• Quebrar medo de "venda agressiva"
• Foco na consultoria/orientação inicial
• Enfatizar compromisso zero para primeiro contato
• Personalizar para perfil ${target_audience}

EVITAR:
• Formulários complexos
• Linguagem comercial agressiva
• Promessas vagas ou genéricas

LIMITE: 90-110 palavras${contextInfo}`,

            diferenciais: `BRIEFING COPY: Seção Diferenciais - Posicionamento Competitivo

OBJETIVO: Estabelecer supremacia vs concorrência e justificar escolha por ${companyName}

VANTAGENS ESTRATÉGICAS:
• Diferencial Principal: ${competitive_differential}
• Base Filosófica: ${core_philosophy}
• Metodologia Exclusiva: ${delivery_model}
• Personalidade: ${brand_voice}

ESTRUTURA COMPETITIVA (3-4 Diferenciais):
1. DIFERENCIAL PRINCIPAL: ${competitive_differential}
   - Por que isso importa para ${target_audience}?
   - Como isso resolve problemas específicos do ${segment}?

2. METODOLOGIA ÚNICA: Baseado em ${delivery_model}
   - O que outros não fazem
   - Benefício prático para o cliente

3. FILOSOFIA APLICADA: Como ${core_philosophy} se traduz em resultados
   - Impacto tangível na experiência do cliente

4. EXPERTISE SETORIAL: Conhecimento específico do ${segment}
   - Evitar genericidade

COPYWRITING ESTRATÉGICO:
• Tom ${brand_voice} assertivo mas não arrogante
• Foco em benefícios únicos vs características
• Cada diferencial = 1 problema resolvido
• Evidência específica ao ${segment}
• Comparação indireta com mercado
• Linguagem de especialista para ${target_audience}

FORMATO: Lista hierárquica por relevância
LIMITE: 130-150 palavras${contextInfo}`,

            // Seções específicas para diferentes tipos de site
            'sobre-mim': `Crie um texto "Sobre mim" pessoal e convincente para o profissional ${companyName || 'nome'} do segmento ${segment || 'diversos'}.

CONTEXTO ESTRATÉGICO:
- Filosofia pessoal: ${core_philosophy}
- Objetivo estratégico: ${strategic_objective}
- Diferencial competitivo: ${competitive_differential}
- Tom de voz: ${brand_voice}

INSTRUÇÕES:
- Use primeira pessoa (eu/minha)
- Conte história pessoal baseada na filosofia: ${core_philosophy}
- Mostre como o profissional alcança: ${strategic_objective}
- Destaque diferencial pessoal: ${competitive_differential}
- Use tom pessoal mas profissional: ${brand_voice}
- Máximo 160 palavras${contextInfo}`,

            portfolio: `Descreva trabalhos e projetos realizados por ${companyName || 'profissional'} do segmento ${segment || 'diversos'}.

CONTEXTO ESTRATÉGICO:
- O que oferecemos: ${what_i_offer}
- Diferencial competitivo: ${competitive_differential}
- Modelo de entrega: ${delivery_model}

INSTRUÇÕES:
- Mostre exemplos do que oferecemos: ${what_i_offer}
- Destaque nosso diferencial: ${competitive_differential}
- Explique nosso processo: ${delivery_model}
- Use casos de sucesso genéricos mas específicos do segmento
- Inclua resultados mensuráveis
- Máximo 130 palavras${contextInfo}`,

            depoimentos: `BRIEFING COPY: Seção Depoimentos - Prova Social Estratégica

OBJETIVO: Construir confiança através de testemunhos autênticos de ${target_audience}

PERFIL DE EVIDÊNCIA:
• Avatar Específico: ${target_audience}
• Transformação Prometida: ${final_promise}
• Resultado Emocional: ${desired_emotion}
• Objeções Neutralizadas: ${common_objections}

ESTRUTURA DE TESTEMUNHO (2-3 depoimentos):
Para cada depoimento:
1. IDENTIFICAÇÃO: Nome + perfil dentro de ${target_audience}
2. SITUAÇÃO ANTERIOR: Problema/dor específica do ${segment}
3. PROCESSO: Como ${companyName} entregou ${final_promise}
4. RESULTADO: Transformação concreta + emoção ${desired_emotion}
5. RECOMENDAÇÃO: Por que indicaria para outros

ESTRATÉGIAS DE CREDIBILIDADE:
• Nomes brasileiros realistas + iniciais do sobrenome
• Problemas genuínos do ${segment}
• Resultados específicos e mensuráveis
• Linguagem natural (não publicitária)
• Diversidade dentro do ${target_audience}
• Neutralizar ${common_objections} nos relatos
• Tom ${brand_voice} refletido nas palavras dos clientes

EVITAR:
• Testemunhos genéricos ou exagerados
• Linguagem muito técnica ou comercial
• Resultados irreais ou fantásticos

LIMITE: 110-130 palavras total${contextInfo}`,

            // Seções específicas para cursos online
            problema: `BRIEFING COPY: Seção Problema - Agitação e Identificação da Dor

OBJETIVO: Fazer ${target_audience} reconhecer e sentir urgência sobre seu problema atual

PERFIL DE DOR:
• Público Específico: ${target_audience}
• Resistências Identificadas: ${common_objections}
• Estado Emocional Meta: ${desired_emotion}

TÉCNICA PAS (Problem-Agitate-Solution) - FASE 1:
1. IDENTIFICAÇÃO DO PROBLEMA (2-3 linhas):
   - Situação frustrante vivida por ${target_audience}
   - Conectar com realidade específica do ${segment}

2. AGITAÇÃO EMOCIONAL (2-3 linhas):
   - Consequências de não resolver o problema
   - Perdas tangíveis e emocionais
   - Conectar com ${common_objections}

3. CUSTO DA INAÇÃO (1-2 linhas):
   - O que acontece se continuar assim
   - Urgência para ${desired_emotion}

ESTRATÉGIAS PSICOLÓGICAS:
• Linguagem emocional but evitar drama excessivo
• Problemas específicos vs genéricos
• Conectar com experiências reais de ${target_audience}
• Usar "você" para personalizar
• Evocar frustração controlada direcionada para mudança

EVITAR:
• Negatividade excessiva ou ataques
• Problemas irreais ou exagerados
• Foco apenas em características técnicas

LIMITE: 90-110 palavras${contextInfo}`,

            solucao: `BRIEFING COPY: Seção Solução - Apresentação da Oferta como Resposta Direta

OBJETIVO: Posicionar ${companyName || 'o curso'} como a solução perfeita para o problema identificado

ARSENAL DE SOLUÇÃO:
• Oferta Central: ${what_i_offer}
• Vantagem Única: ${competitive_differential}
• Promessa de Transformação: ${final_promise}

TÉCNICA PAS - FASE 3 (Solution):
1. CONEXÃO DIRETA (1 linha):
   - "Para resolver exatamente esse problema, criamos..."
   - Transição natural do problema para solução

2. APRESENTAÇÃO DA OFERTA (2-3 linhas):
   - O que é ${what_i_offer} especificamente
   - Como funciona de forma prática
   - Diferença do que existe no mercado

3. DIFERENCIAL COMPETITIVO (2 linhas):
   - Por que ${competitive_differential} resolve melhor
   - Método/abordagem única no ${segment}

4. PROMESSA DE RESULTADO (1-2 linhas):
   - Transformação garantida: ${final_promise}
   - Estado final alcançado

COPYWRITING ESTRATÉGICO:
• Linguagem de solução (não venda)
• Foco em como resolve vs o que é
• Contrastar com métodos tradicionais
• Evidência de eficácia específica ao ${segment}
• Tom confiante mas não arrogante

LIMITE: 110-130 palavras${contextInfo}`,

            beneficios: `BRIEFING COPY: Seção Benefícios - Transformações e Resultados Específicos

OBJETIVO: Demonstrar valor tangível e emocional para ${target_audience}

MAPA DE TRANSFORMAÇÃO:
• Avatar Específico: ${target_audience}
• Resultado Final: ${final_promise}
• Objetivo Maior: ${strategic_objective}

ESTRUTURA DE BENEFÍCIOS (4-5 itens):
Para cada benefício:
1. TRANSFORMAÇÃO ESPECÍFICA: O que muda na vida/trabalho de ${target_audience}
2. EVIDÊNCIA PRÁTICA: Como isso se manifesta no dia a dia
3. TIMELINE: Quando esperar esse resultado
4. IMPACTO EMOCIONAL: Como isso faz a pessoa se sentir

CATEGORIAS DE BENEFÍCIOS:
• IMEDIATOS (primeiras semanas): Conhecimento/ferramentas básicas
• MÉDIO PRAZO (1-3 meses): Aplicação prática e primeiros resultados
• LONGO PRAZO (3-6 meses): Transformação completa = ${final_promise}
• BENEFÍCIO BÔNUS: Conectado com ${strategic_objective}

TÉCNICAS DE PERSUASÃO:
• Linguagem orientada a resultados
• Benefícios específicos vs genéricos
• Mensuráveis quando possível
• Relevantes para realidade de ${target_audience}
• Conectar transformação individual com impacto maior
• Usar verbos de ação e mudança

FORMATO: Lista hierárquica por impacto
LIMITE: 120-140 palavras${contextInfo}`,

            conteudo: `Descreva o conteúdo programático de ${companyName || 'o curso'} do segmento ${segment || 'diversos'}.

CONTEXTO ESTRATÉGICO:
- O que oferecemos: ${what_i_offer}
- Modelo de entrega: ${delivery_model}
- Objetivo estratégico: ${strategic_objective}

INSTRUÇÕES:
- Base-se no que oferecemos: ${what_i_offer}
- Explique o modelo de entrega: ${delivery_model}
- Mostre como alcança o objetivo: ${strategic_objective}
- Organize em módulos ou etapas claras
- Inclua duração e formato das aulas
- Máximo 140 palavras${contextInfo}`,

            instrutor: `Apresente o instrutor/criador de ${companyName || 'o curso'} do segmento ${segment || 'diversos'}.

CONTEXTO ESTRATÉGICO:
- Filosofia central: ${core_philosophy}
- Diferencial competitivo: ${competitive_differential}
- Tom de voz: ${brand_voice}

INSTRUÇÕES:
- Use primeira pessoa (eu/minha experiência)
- Base-se na filosofia: ${core_philosophy}
- Destaque o diferencial pessoal: ${competitive_differential}
- Use o tom de voz: ${brand_voice}
- Inclua credenciais e experiência relevante
- Transmita autoridade e proximidade
- Máximo 150 palavras${contextInfo}`,

            oferta: `BRIEFING COPY: Seção Oferta - Proposta Irresistível e Urgência Estratégica

OBJETIVO: Converter ${target_audience} através de oferta que remove todas as objeções

PERFIL DE CONVERSÃO:
• Público-Alvo: ${target_audience}
• Bloqueios Identificados: ${common_objections}
• Promessa Central: ${final_promise}
• Estado Emocional Meta: ${desired_emotion}

ARQUITETURA DA OFERTA:
1. RECAPITULAÇÃO (1 linha): Lembrar da transformação ${final_promise}

2. OFERTA PRINCIPAL (2-3 linhas):
   - O que está incluído especificamente
   - Valor percebido vs preço
   - Diferencial único para ${target_audience}

3. NEUTRALIZAÇÃO DE OBJEÇÕES (2-3 linhas):
   - Garantia que elimina ${common_objections}
   - Facilidades de pagamento/acesso
   - Suporte/mentoria incluídos

4. URGÊNCIA ESTRATÉGICA (1-2 linhas):
   - Escassez real ou temporal
   - Consequência de adiar decisão

5. CTA PODEROSO (1 linha):
   - Ação específica + emoção ${desired_emotion}

ELEMENTOS PSICOLÓGICOS:
• Anchor pricing (valor vs investimento)
• Social proof integrada
• Garantia que remove risco
• Urgência autêntica (não artificial)
• Linguagem de oportunidade vs venda

LIMITE: 130-150 palavras${contextInfo}`
          };
          
          const prompt = sectionPrompts[sectionKey as keyof typeof sectionPrompts] || sectionPrompts.home;
          
          const aiConfig = await adminService.getOpenAIConfig();
          const completion = await openai.chat.completions.create({
            model: aiConfig.model,
            messages: [
              {
                role: "system",
                content: `PERFIL PROFISSIONAL: Copywriter Sênior - Especialista em Conversão Digital Brasileira

EXPERTISE CORE:
• 10+ anos em copywriting para mercado brasileiro
• Especialização em psicologia do consumidor e neurociência aplicada
• Master em técnicas de persuasão: PAS, AIDA, Before/After/Bridge
• Profundo conhecimento em segmentação de público-alvo
• Expert em eliminação de objeções e criação de urgência autêntica

METODOLOGIA DE TRABALHO:
• Análise estratégica antes da criação
• Uso das variáveis estratégicas do briefing como DNA do texto
• Copywriting orientado a dados e resultados mensuráveis
• Linguagem natural brasileira (evitar "marketês")
• Foco em transformação emocional do leitor

TÉCNICAS DOMINADAS:
• Storytelling corporativo e pessoal
• Social proof estratégico e autêntico  
• Hierarquia de informações baseada em relevância
• CTAs que geram ação imediata
• Posicionamento competitivo sem ataques
• Benefit-driven content (benefícios vs características)

DIRETRIZES INQUEBRÁVEIS:
• SEMPRE usar as variáveis estratégicas fornecidas
• NUNCA criar conteúdo genérico - sempre específico ao segmento/público
• EVITAR repetições entre seções - cada uma tem propósito único  
• PRIORIZAR clareza e objetividade sem perder persuasão
• MANTER tom de voz consistente com brand_voice definida
• FOCAR em problemas reais e soluções tangíveis

RESULTADO ESPERADO: Textos que conectam emocionalmente, transmitem credibilidade e geram conversão autêntica para o mercado brasileiro.`
              },
              {
                role: "user",
                content: prompt
              }
            ],
            max_tokens: aiConfig.maxTokens,
            temperature: aiConfig.temperature,
          });
          
          generatedContent = completion.choices[0]?.message?.content || '';
          
          // If AI generation succeeded, consume credits and return the result
          if (generatedContent.trim()) {
            await consumeCredits(req.aluno!.id, 'content_section', undefined, completion.usage?.total_tokens || 0, {
              sectionKey: context?.sectionKey,
              model: aiConfig.model,
              tokensUsed: completion.usage?.total_tokens || 0
            });
            return res.json({ content: generatedContent.trim() });
          }
        } catch (aiError) {
          console.log("OpenAI generation failed, falling back to rule-based generation:", aiError);
        }
      }
      
      // Fallback to rule-based generation for all content types
      // Consume credits for fallback generation as well
      if (type === 'content_section') {
        await consumeCredits(req.aluno!.id, 'content_section', undefined, 0, {
          sectionKey: context?.sectionKey,
          fallbackGeneration: true
        });
      }
      
      switch (type) {
        case 'business_proposal':
          const { companyName: propCompany, segment: propSegment, location: propLocation, siteType: propSiteType, businessSummary: propSummary } = context || {};
          
          // Generate business proposition using the Business Proposal Agent
          const generateBusinessProposition = (companyName: string, segment: string, location: string, siteType: string, businessSummary: string) => {
            // Analyze the business summary and generate structured proposition
            // Following the format: "Eu ajudo [Público] que sofrem com [Problema] a [Solução] para que possam [Benefício], sem que [Objeção]."
            
            const segmentMappings: Record<string, {
              publicoAlvo: string;
              problemaComum: string;
              solucaoOfertada: string;
              beneficioEntregue: string;
              objecaoEvitada: string;
            }> = {
              'Veterinária e Pet Shop': {
                publicoAlvo: 'tutores de pets',
                problemaComum: 'dificuldades para encontrar cuidados veterinários de qualidade e produtos confiáveis',
                solucaoOfertada: 'oferecer atendimento veterinário especializado e produtos premium',
                beneficioEntregue: 'garantir a saúde e bem-estar dos seus animais de estimação',
                objecaoEvitada: 'se preocupar com a qualidade do atendimento ou produtos inadequados'
              },
              'Tecnologia': {
                publicoAlvo: 'empresas e empreendedores',
                problemaComum: 'desafios tecnológicos e falta de soluções digitais eficientes',
                solucaoOfertada: 'desenvolver soluções tecnológicas personalizadas',
                beneficioEntregue: 'otimizar processos e aumentar a produtividade',
                objecaoEvitada: 'lidar com sistemas complexos ou investimentos desnecessários'
              },
              'Medicina e Saúde': {
                publicoAlvo: 'pacientes e famílias',
                problemaComum: 'dificuldades para encontrar atendimento médico especializado e humanizado',
                solucaoOfertada: 'fornecer consultas e tratamentos médicos personalizados',
                beneficioEntregue: 'recuperar e manter a saúde com qualidade de vida',
                objecaoEvitada: 'enfrentar filas longas ou atendimento impessoal'
              },
              'Educação': {
                publicoAlvo: 'profissionais e estudantes',
                problemaComum: 'falta de capacitação adequada e oportunidades de desenvolvimento',
                solucaoOfertada: 'oferecer cursos e treinamentos especializados',
                beneficioEntregue: 'adquirir conhecimentos e avançar na carreira',
                objecaoEvitada: 'perder tempo com conteúdos desatualizados ou irrelevantes'
              },
              'Advocacia e Direito': {
                publicoAlvo: 'pessoas físicas e empresas',
                problemaComum: 'questões jurídicas complexas e falta de orientação legal',
                solucaoOfertada: 'fornecer consultoria jurídica especializada',
                beneficioEntregue: 'resolver problemas legais e proteger seus direitos',
                objecaoEvitada: 'enfrentar processos complicados sem apoio adequado'
              },

              'Arquitetura e Design': {
                publicoAlvo: 'proprietários e empresas',
                problemaComum: 'desafios para criar espaços funcionais e esteticamente agradáveis',
                solucaoOfertada: 'desenvolver projetos arquitetônicos e de design personalizados',
                beneficioEntregue: 'transformar ambientes em espaços únicos e funcionais',
                objecaoEvitada: 'lidar com projetos que não atendem às expectativas ou necessidades'
              },
              'Serviços Automotivos': {
                publicoAlvo: 'proprietários de veículos e empresas',
                problemaComum: 'problemas mecânicos e falta de manutenção adequada dos veículos',
                solucaoOfertada: 'oferecer serviços automotivos especializados e peças de qualidade',
                beneficioEntregue: 'manter seus veículos funcionando perfeitamente e com segurança',
                objecaoEvitada: 'se preocupar com quebras inesperadas ou serviços de baixa qualidade'
              },
              'Marketing Digital': {
                publicoAlvo: 'empresas e empreendedores',
                problemaComum: 'dificuldades para alcançar o público-alvo e gerar resultados online',
                solucaoOfertada: 'criar estratégias de marketing digital personalizadas',
                beneficioEntregue: 'aumentar visibilidade online e gerar mais vendas',
                objecaoEvitada: 'desperdiçar investimento em campanhas ineficazes'
              },
              'Nutrição': {
                publicoAlvo: 'pessoas que buscam saúde e bem-estar',
                problemaComum: 'dificuldades para manter uma alimentação saudável e equilibrada',
                solucaoOfertada: 'fornecer orientação nutricional personalizada',
                beneficioEntregue: 'alcançar seus objetivos de saúde através da alimentação',
                objecaoEvitada: 'seguir dietas restritivas ou inadequadas'
              },
              'Personal Trainer': {
                publicoAlvo: 'pessoas que querem melhorar a forma física',
                problemaComum: 'falta de motivação e conhecimento para exercitar-se adequadamente',
                solucaoOfertada: 'oferecer treinamento personalizado e acompanhamento',
                beneficioEntregue: 'alcançar seus objetivos fitness com segurança',
                objecaoEvitada: 'se machucar ou desistir por falta de orientação'
              },
              'Psicologia': {
                publicoAlvo: 'pessoas que buscam bem-estar mental',
                problemaComum: 'dificuldades emocionais e falta de apoio psicológico',
                solucaoOfertada: 'fornecer atendimento psicológico especializado',
                beneficioEntregue: 'desenvolver ferramentas para lidar com desafios emocionais',
                objecaoEvitada: 'carregar problemas sozinho ou buscar soluções inadequadas'
              },
              'Restaurante': {
                publicoAlvo: 'pessoas que buscam experiências gastronômicas',
                problemaComum: 'dificuldade para encontrar refeições saborosas e de qualidade',
                solucaoOfertada: 'oferecer pratos deliciosos e experiência gastronômica única',
                beneficioEntregue: 'desfrutar de momentos especiais com comida de qualidade',
                objecaoEvitada: 'se preocupar com a qualidade da comida ou atendimento'
              },
              'Turismo': {
                publicoAlvo: 'pessoas que desejam viajar e conhecer novos lugares',
                problemaComum: 'dificuldades para planejar viagens e encontrar experiências autênticas',
                solucaoOfertada: 'criar roteiros personalizados e experiências turísticas únicas',
                beneficioEntregue: 'viver viagens inesquecíveis com tranquilidade',
                objecaoEvitada: 'perder tempo com planejamento ou ter experiências frustrantes'
              },
              'Consultoria': {
                publicoAlvo: 'empresas e profissionais',
                problemaComum: 'desafios complexos e falta de expertise específica',
                solucaoOfertada: 'fornecer consultoria especializada e soluções estratégicas',
                beneficioEntregue: 'resolver problemas e otimizar resultados',
                objecaoEvitada: 'tomar decisões equivocadas por falta de conhecimento'
              }
            };

            const mapping = segmentMappings[segment] || {
              publicoAlvo: 'clientes',
              problemaComum: 'necessidades não atendidas no mercado',
              solucaoOfertada: 'fornecer soluções personalizadas',
              beneficioEntregue: 'alcançar seus objetivos',
              objecaoEvitada: 'se preocupar com resultados insatisfatórios'
            };

            // Priority 1: Check segment first to ensure correct category
            if (segment === 'Serviços Automotivos') {
              return `Eu ajudo proprietários de veículos que sofrem com problemas mecânicos e falta de manutenção adequada a receber serviços automotivos especializados e peças de qualidade, para que possam manter seus veículos funcionando perfeitamente e com segurança, sem que se preocupem com quebras inesperadas ou serviços de baixa qualidade.`;
            }
            
            if (segment === 'Marketing Digital') {
              return `Eu ajudo empresas que sofrem com dificuldades para alcançar o público-alvo online a criar estratégias de marketing digital personalizadas, para que possam aumentar visibilidade e gerar mais vendas, sem que desperdicem investimento em campanhas ineficazes.`;
            }
            
            if (segment === 'Medicina e Saúde') {
              return `Eu ajudo pacientes que sofrem com dificuldades para encontrar atendimento médico especializado a receber consultas e tratamentos personalizados, para que possam recuperar e manter a saúde, sem que enfrentem filas longas ou atendimento impessoal.`;
            }
            
            if (segment === 'Veterinária e Pet Shop') {
              return `Eu ajudo tutores de pets que sofrem com dificuldades para encontrar cuidados veterinários de qualidade a garantir atendimento especializado e produtos confiáveis, para que possam manter a saúde e bem-estar dos seus animais, sem que se preocupem com a qualidade do atendimento.`;
            }
            
            if (segment === 'Tecnologia') {
              return `Eu ajudo empresas que sofrem com desafios tecnológicos a implementar soluções digitais eficientes, para que possam otimizar processos e aumentar produtividade, sem que lidem com sistemas complexos.`;
            }

            if (segment === 'Nutrição') {
              return `Eu ajudo pessoas que sofrem com dificuldades para manter uma alimentação saudável a receber orientação nutricional personalizada, para que possam alcançar seus objetivos de saúde através da alimentação, sem que sigam dietas restritivas inadequadas.`;
            }

            if (segment === 'Personal Trainer') {
              return `Eu ajudo pessoas que sofrem com falta de motivação para exercitar-se a receber treinamento personalizado e acompanhamento, para que possam alcançar seus objetivos fitness com segurança, sem que se machuquem ou desistam por falta de orientação.`;
            }

            if (segment === 'Psicologia') {
              return `Eu ajudo pessoas que sofrem com dificuldades emocionais a receber atendimento psicológico especializado, para que possam desenvolver ferramentas para lidar com desafios emocionais, sem que carreguem problemas sozinhas.`;
            }

            if (segment === 'Restaurante') {
              return `Eu ajudo pessoas que sofrem com dificuldade para encontrar refeições saborosas a desfrutar de pratos deliciosos e experiência gastronômica única, para que possam viver momentos especiais com comida de qualidade, sem que se preocupem com a qualidade da comida.`;
            }

            if (segment === 'Turismo') {
              return `Eu ajudo pessoas que sofrem com dificuldades para planejar viagens a criar roteiros personalizados e experiências únicas, para que possam viver viagens inesquecíveis com tranquilidade, sem que percam tempo com planejamento frustrante.`;
            }

            if (segment === 'Consultoria') {
              return `Eu ajudo empresas que sofrem com desafios complexos e falta de expertise a receber consultoria especializada e soluções estratégicas, para que possam resolver problemas e otimizar resultados, sem que tomem decisões equivocadas.`;
            }

            if (segment === 'Educação') {
              return `Eu ajudo profissionais que sofrem com falta de capacitação adequada a adquirir conhecimentos através de cursos especializados, para que possam avançar na carreira, sem que percam tempo com conteúdos desatualizados.`;
            }
            
            // Priority 2: If businessSummary contains specific information, try to adapt the mapping
            if (businessSummary && businessSummary.length > 10) {
              // Customize based on business summary content
              const summaryLower = businessSummary.toLowerCase();
              
              if (summaryLower.includes('pet') || summaryLower.includes('animal') || summaryLower.includes('veterinár')) {
                return `Eu ajudo tutores de pets que sofrem com dificuldades para encontrar cuidados veterinários de qualidade a garantir atendimento especializado e produtos confiáveis, para que possam manter a saúde e bem-estar dos seus animais, sem que se preocupem com a qualidade do atendimento.`;
              }
              
              if (summaryLower.includes('tecnologia') || summaryLower.includes('software') || summaryLower.includes('digital')) {
                return `Eu ajudo empresas que sofrem com desafios tecnológicos a implementar soluções digitais eficientes, para que possam otimizar processos e aumentar produtividade, sem que lidem com sistemas complexos.`;
              }
              
              if (summaryLower.includes('saúde') || summaryLower.includes('médic') || summaryLower.includes('clínic')) {
                return `Eu ajudo pacientes que sofrem com dificuldades para encontrar atendimento médico especializado a receber consultas e tratamentos personalizados, para que possam recuperar e manter a saúde, sem que enfrentem filas longas ou atendimento impessoal.`;
              }
              
              if (summaryLower.includes('educação') || summaryLower.includes('curso') || summaryLower.includes('ensino')) {
                return `Eu ajudo profissionais que sofrem com falta de capacitação adequada a adquirir conhecimentos através de cursos especializados, para que possam avançar na carreira, sem que percam tempo com conteúdos desatualizados.`;
              }
              
              if (summaryLower.includes('automotiv') || summaryLower.includes('carro') || summaryLower.includes('veículo') || summaryLower.includes('mecânic') || summaryLower.includes('suspensão') || summaryLower.includes('alinhamento') || summaryLower.includes('auto peça') || summaryLower.includes('automecânica') || summaryLower.includes('premier')) {
                return `Eu ajudo proprietários de veículos que sofrem com problemas mecânicos e falta de manutenção adequada a receber serviços automotivos especializados e peças de qualidade, para que possam manter seus veículos funcionando perfeitamente e com segurança, sem que se preocupem com quebras inesperadas ou serviços de baixa qualidade.`;
              }
              
              if (summaryLower.includes('marketing') || summaryLower.includes('digital') || summaryLower.includes('publicidade')) {
                return `Eu ajudo empresas que sofrem com dificuldades para alcançar o público-alvo online a criar estratégias de marketing digital personalizadas, para que possam aumentar visibilidade e gerar mais vendas, sem que desperdicem investimento em campanhas ineficazes.`;
              }
              
              if (summaryLower.includes('nutrição') || summaryLower.includes('nutric') || summaryLower.includes('alimentação')) {
                return `Eu ajudo pessoas que sofrem com dificuldades para manter uma alimentação saudável a receber orientação nutricional personalizada, para que possam alcançar seus objetivos de saúde através da alimentação, sem que sigam dietas restritivas inadequadas.`;
              }
              
              if (summaryLower.includes('personal') || summaryLower.includes('fitness') || summaryLower.includes('exercício')) {
                return `Eu ajudo pessoas que sofrem com falta de motivação para exercitar-se a receber treinamento personalizado e acompanhamento, para que possam alcançar seus objetivos fitness com segurança, sem que se machuquem ou desistam por falta de orientação.`;
              }
              
              if (summaryLower.includes('psicolog') || summaryLower.includes('terapia') || summaryLower.includes('mental')) {
                return `Eu ajudo pessoas que sofrem com dificuldades emocionais a receber atendimento psicológico especializado, para que possam desenvolver ferramentas para lidar com desafios emocionais, sem que carreguem problemas sozinhas.`;
              }
              
              if (summaryLower.includes('restaurante') || summaryLower.includes('gastronomia') || summaryLower.includes('comida')) {
                return `Eu ajudo pessoas que sofrem com dificuldade para encontrar refeições saborosas a desfrutar de pratos deliciosos e experiência gastronômica única, para que possam viver momentos especiais com comida de qualidade, sem que se preocupem com a qualidade da comida.`;
              }
              
              if (summaryLower.includes('turismo') || summaryLower.includes('viagem') || summaryLower.includes('roteiro')) {
                return `Eu ajudo pessoas que sofrem com dificuldades para planejar viagens a criar roteiros personalizados e experiências únicas, para que possam viver viagens inesquecíveis com tranquilidade, sem que percam tempo com planejamento frustrante.`;
              }
              
              if (summaryLower.includes('consultoria') || summaryLower.includes('consultor') || summaryLower.includes('estratégia')) {
                return `Eu ajudo empresas que sofrem com desafios complexos e falta de expertise a receber consultoria especializada e soluções estratégicas, para que possam resolver problemas e otimizar resultados, sem que tomem decisões equivocadas.`;
              }
            }

            return `Eu ajudo ${mapping.publicoAlvo} que sofrem com ${mapping.problemaComum} a ${mapping.solucaoOfertada}, para que possam ${mapping.beneficioEntregue}, sem que ${mapping.objecaoEvitada}.`;
          };
          
          generatedContent = generateBusinessProposition(
            propCompany || 'nossa empresa',
            propSegment || 'Diversos Setores',
            propLocation || 'nossa região',
            propSiteType || 'corporativo',
            propSummary || ''
          );
          break;
          
        case 'business_description':
          const { companyName, segment, location, siteType, businessSummary, businessProposal } = context || {};
          
          // Generate detailed business description using previous agent data
          const generateDetailedDescription = (name: string, segment: string, location: string, siteType: string, summary: string, proposal: string) => {
            const segmentDetails: Record<string, string> = {
              'Veterinária e Pet Shop': `A ${name} é uma clínica veterinária completa localizada em ${location}, dedicada ao cuidado integral de animais de estimação. Oferecemos consultas veterinárias especializadas, exames diagnósticos modernos, cirurgias, vacinação e tratamentos preventivos. Nossa equipe de profissionais qualificados utiliza tecnologia de ponta para garantir o melhor atendimento. Além dos serviços clínicos, contamos com uma pet shop completa com produtos premium, rações especializadas, medicamentos e acessórios para pets.`,
              'Tecnologia': `A ${name} é uma empresa de tecnologia sediada em ${location}, especializada em desenvolvimento de soluções digitais inovadoras. Oferecemos serviços de desenvolvimento de software personalizado, consultoria em TI, automação de processos e transformação digital. Nossa equipe técnica experiente trabalha com as mais modernas tecnologias para entregar soluções eficientes e escaláveis que atendem às necessidades específicas de cada cliente.`,
              'Medicina e Saúde': `A ${name} é uma clínica médica localizada em ${location}, focada em oferecer atendimento médico especializado e humanizado. Contamos com profissionais qualificados, equipamentos modernos e uma abordagem integral da saúde. Nossos serviços incluem consultas especializadas, exames diagnósticos, tratamentos personalizados e acompanhamento médico contínuo, sempre priorizando o bem-estar e a qualidade de vida dos nossos pacientes.`,
              'Educação': `A ${name} é uma instituição educacional situada em ${location}, comprometida com a excelência no ensino e desenvolvimento profissional. Oferecemos cursos especializados, treinamentos corporativos e programas de capacitação com metodologias inovadoras. Nossa equipe de educadores experientes proporciona um ambiente de aprendizado dinâmico, focado no desenvolvimento de competências práticas e conhecimentos atualizados para o mercado de trabalho.`
            };
            
            const baseDescription = segmentDetails[segment] || `A ${name} é uma empresa líder em ${segment}, localizada em ${location}, dedicada a oferecer soluções de qualidade e atendimento personalizado.`;
            
            // Enhance with business summary if available
            if (summary && summary.length > 20) {
              return `${baseDescription} ${summary} Nossa missão é entregar resultados excepcionais e construir relacionamentos duradouros com nossos clientes através de transparência, inovação e compromisso com a qualidade.`;
            }
            
            return baseDescription;
          };
          
          generatedContent = generateDetailedDescription(
            companyName || 'nossa empresa',
            segment || 'Diversos Setores', 
            location || 'nossa região',
            siteType || 'corporativo',
            businessSummary || '',
            businessProposal || ''
          );
          break;
          
        case 'site_objectives':
          const siteContext = context || {};
          const { companyName: company, segment: seg, siteType: type, location: loc, businessSummary: businessSum, businessProposal: businessProp, businessDescription: businessDesc } = siteContext;
          
          // Use the structured prompt format for site objectives
          const objectivesPrompt = `Você é um consultor de estratégia digital. Defina os objetivos principais que o site da empresa "${company || 'nossa empresa'}" deve alcançar.

INFORMAÇÕES DA EMPRESA:
- [Nome da Empresa]: ${company || 'Nossa Empresa'}
- [Segmento]: ${seg || 'Diversos Setores'}
- [Localização]: ${loc || 'Nossa Região'}
- [Tipo de site]: ${type === 'corporativo' ? 'Site corporativo' : type === 'servicos' ? 'Site de serviços' : type === 'curso_online' ? 'Site de curso online' : 'Site corporativo'}
- [Resumo do Negócio]: ${businessSum || 'Informações não fornecidas'}
- [Proposta do Negócio]: ${businessProp || 'Não disponível'}
- [Descrição Completa]: ${businessDesc || 'Não disponível'}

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
          
        case 'company_analysis':
          const analysisContext = context || {};
          const {
            companyName: analysisCompany,
            segment: analysisSegment,
            location: analysisLocation,
            siteType: analysisSiteType,
            businessSummary: analysisSummary,
            businessProposal: analysisProposal,
            businessDescription: analysisDescription,
            siteObjectives: analysisObjectives,
            whatsapp: analysisWhatsapp
          } = analysisContext;

          // Generate comprehensive company analysis
          const generateCompanyAnalysis = (
            companyName: string,
            segment: string,
            location: string,
            siteType: string,
            businessSummary: string,
            businessProposal: string,
            businessDescription: string,
            siteObjectives: string,
            whatsapp: string
          ) => {
            // Analyze communication personality based on all inputs
            let personalidadeComunicacao = "profissional";
            let nivelFormalidade = "equilibrado";
            let focoPrincipal = "servicos";
            
            // Determine communication style from content
            const allContent = `${businessSummary} ${businessProposal} ${businessDescription} ${siteObjectives}`.toLowerCase();
            
            if (allContent.includes("acolhedor") || allContent.includes("carinho") || allContent.includes("família")) {
              personalidadeComunicacao = "calorosa";
            } else if (allContent.includes("técnic") || allContent.includes("especializ") || allContent.includes("tecnologia")) {
              personalidadeComunicacao = "tecnica";
            } else if (allContent.includes("próxim") || allContent.includes("amig") || allContent.includes("pessoal")) {
              personalidadeComunicacao = "amigavel";
            }

            // Determine formality level
            if (allContent.includes("inovador") || allContent.includes("jovem") || allContent.includes("dinâmic")) {
              nivelFormalidade = "casual";
            } else if (allContent.includes("corporativ") || allContent.includes("empresarial") || allContent.includes("institucional")) {
              nivelFormalidade = "formal";
            }

            // Determine main focus
            if (allContent.includes("produto") || allContent.includes("venda") || allContent.includes("mercadoria")) {
              focoPrincipal = "produtos";
            } else if (allContent.includes("conhecimento") || allContent.includes("expertise") || allContent.includes("especialista")) {
              focoPrincipal = "expertise";
            } else if (allContent.includes("atendimento") || allContent.includes("relacionamento") || allContent.includes("cuidado")) {
              focoPrincipal = "atendimento";
            }

            // Analyze differential type
            let tipoDiferencial = "especializacao";
            let mensagemDiferencial = "Nossa expertise e compromisso com a qualidade";
            let provaDiferencial = "metodologia_unica";

            if (allContent.includes("anos") || allContent.includes("experiência") || allContent.includes("tradição")) {
              tipoDiferencial = "experiencia";
              provaDiferencial = "tempo_mercado";
            } else if (allContent.includes("localiz") || allContent.includes("região") || allContent.includes("próxim")) {
              tipoDiferencial = "localizacao";
            } else if (allContent.includes("preço") || allContent.includes("custo") || allContent.includes("econômic")) {
              tipoDiferencial = "preco";
            } else if (allContent.includes("atend") || allContent.includes("personaliz") || allContent.includes("cuid")) {
              tipoDiferencial = "atendimento";
            }

            // Extract key differential message from proposal
            if (businessProposal && businessProposal.includes("para que possam")) {
              const beneficioMatch = businessProposal.match(/para que possam ([^,]+)/);
              if (beneficioMatch) {
                mensagemDiferencial = beneficioMatch[1].trim();
              }
            }

            // Determine contact motivation
            let motivacaoContato = "orcamento";
            let urgenciaContato = "media";
            let tomConvite = "profissional";

            if (siteType === "curso_online") {
              motivacaoContato = "consulta";
              tomConvite = "educativo";
            } else if (allContent.includes("emergênc") || allContent.includes("urgent") || allContent.includes("ráp")) {
              urgenciaContato = "alta";
              tomConvite = "urgente";
            } else if (allContent.includes("consulta") || allContent.includes("orientação")) {
              motivacaoContato = "consulta";
              tomConvite = "convidativo";
            } else if (allContent.includes("agend") || allContent.includes("horário")) {
              motivacaoContato = "agendamento";
            }

            // Define necessary sections based on site type and objectives
            let secoesNecessarias = ["Home", "Sobre", "Contato"];
            if (siteType === "servicos" || focoPrincipal === "servicos") {
              secoesNecessarias.push("Serviços");
            } else if (siteType === "curso_online") {
              secoesNecessarias.push("Cursos", "Depoimentos");
            } else if (focoPrincipal === "produtos") {
              secoesNecessarias.push("Produtos");
            }

            if (allContent.includes("case") || allContent.includes("portfólio") || allContent.includes("trabalho")) {
              secoesNecessarias.push("Portfólio");
            }

            // Determine visual emphasis
            let enfaseVisual = "profissionalismo";
            if (allContent.includes("confiança") || allContent.includes("credibilidade") || allContent.includes("referência")) {
              enfaseVisual = "credibilidade";
            } else if (allContent.includes("moderno") || allContent.includes("inovador") || allContent.includes("tecnológic")) {
              enfaseVisual = "modernidade";
            } else if (allContent.includes("próxim") || allContent.includes("familiar") || allContent.includes("acolhe")) {
              enfaseVisual = "proximidade";
            }

            // Generate main CTA from objectives
            let callToActionPrincipal = `Entre em contato via WhatsApp`;
            if (siteObjectives.includes("orçamento")) {
              callToActionPrincipal = "Solicite seu orçamento gratuito";
            } else if (siteObjectives.includes("consulta")) {
              callToActionPrincipal = "Agende sua consulta";
            } else if (siteObjectives.includes("matrícula")) {
              callToActionPrincipal = "Faça sua matrícula";
            }

            return {
              apresentacao_empresa: {
                nome_tratado: companyName || "Nossa Empresa",
                personalidade_comunicacao: personalidadeComunicacao,
                nivel_formalidade: nivelFormalidade,
                foco_principal: focoPrincipal
              },
              diferencial_principal: {
                tipo_diferencial: tipoDiferencial,
                mensagem_diferencial: mensagemDiferencial,
                prova_diferencial: provaDiferencial
              },
              facilitacao_contato: {
                motivacao_contato: motivacaoContato,
                urgencia_contato: urgenciaContato,
                tom_convite: tomConvite
              },
              estrutura_site: {
                secoes_necessarias: secoesNecessarias,
                enfase_visual: enfaseVisual,
                call_to_action_principal: callToActionPrincipal
              }
            };
          };

          const analysis = generateCompanyAnalysis(
            analysisCompany || "Nossa Empresa",
            analysisSegment || "Diversos Setores",
            analysisLocation || "Nossa Região",
            analysisSiteType || "corporativo",
            analysisSummary || "",
            analysisProposal || "",
            analysisDescription || "",
            analysisObjectives || "",
            analysisWhatsapp || ""
          );

          generatedContent = JSON.stringify(analysis, null, 2);
          break;

        case 'business_summary':
          const summaryContext = context || {};
          const {
            companyName: summaryCompany,
            segment: summarySegment,
            location: summaryLocation,
            siteType: summarySiteType,
            userInput: summaryUserInput
          } = summaryContext;

          // Generate enhanced business summary combining user input with company data
          const generateBusinessSummary = (
            companyName: string,
            segment: string,
            location: string,
            siteType: string,
            userInput: string
          ) => {
            // Base context from company data
            const baseContext = `A ${companyName} é uma empresa do segmento ${segment}, localizada em ${location}`;
            
            // Site type context
            let typeContext = "";
            if (siteType === "corporativo") {
              typeContext = ", focada em estabelecer presença digital sólida e profissional";
            } else if (siteType === "servicos") {
              typeContext = ", especializada em prestação de serviços de qualidade";
            } else if (siteType === "curso_online") {
              typeContext = ", dedicada ao ensino e capacitação profissional";
            }

            // If user provided input, enhance it with context
            if (userInput && userInput.trim().length > 10) {
              return `${baseContext}${typeContext}. ${userInput} Nossa atuação se baseia em oferecer soluções personalizadas que atendem às necessidades específicas de nossos clientes, sempre priorizando qualidade, eficiência e resultados sustentáveis.`;
            }

            // If no user input, generate based on segment and type
            const segmentDescriptions = {
              'Saúde e Bem-estar': 'Comprometida com o cuidado e bem-estar de nossos pacientes, oferecemos serviços especializados com equipe qualificada e tecnologia de ponta.',
              'Tecnologia': 'Desenvolvemos soluções tecnológicas inovadoras que transformam negócios e otimizam processos, sempre na vanguarda das tendências do mercado.',
              'Educação': 'Dedicada à formação e desenvolvimento profissional, oferecemos programas educacionais de excelência com metodologias modernas e práticas.',
              'Consultoria': 'Fornecemos consultoria estratégica personalizada, ajudando empresas a alcançar seus objetivos através de análises precisas e soluções eficazes.',
              'Advocacia': 'Prestamos serviços jurídicos especializados com ética, transparência e compromisso total com os interesses de nossos clientes.',
              'Arquitetura': 'Criamos projetos arquitetônicos únicos que aliam funcionalidade, estética e sustentabilidade, transformando espaços em ambientes inspiradores.',
              'Marketing': 'Desenvolvemos estratégias de marketing integradas que conectam marcas aos seus públicos, gerando engajamento e resultados mensuráveis.',
              'E-commerce': 'Facilitamos vendas online através de plataformas otimizadas e estratégias digitais que maximizam conversões e experiência do cliente.',
              'Alimentação': 'Oferecemos produtos e serviços alimentícios de qualidade superior, priorizando sabor, nutrição e satisfação dos nossos clientes.',
              'Diversos Setores': 'Atuamos com versatilidade e expertise em múltiplas áreas, adaptando nossas soluções às necessidades específicas de cada cliente.'
            };

            const segmentDescription = segmentDescriptions[segment as keyof typeof segmentDescriptions] || 
              'Oferecemos soluções de qualidade e atendimento personalizado em nossa área de atuação.';

            return `${baseContext}${typeContext}. ${segmentDescription} Nossa missão é entregar valor excepcional através de serviços diferenciados e relacionamentos duradouros com nossos clientes.`;
          };

          generatedContent = generateBusinessSummary(
            summaryCompany || "Nossa Empresa",
            summarySegment || "Diversos Setores",
            summaryLocation || "Nossa Região",
            summarySiteType || "corporativo",
            summaryUserInput || ""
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
          const { 
            sectionKey = 'home', 
            companyName: companyN, 
            segment: segmentN, 
            siteType: siteTypeN, 
            businessDescription: businessDesc2,
            strategicVariables 
          } = contentContext;
          
          // Generate personalized content based on strategic variables and company context
          const generateSectionContent = (section: string, company: string, segment: string, siteType: string, description: string, variables: any) => {
            // Extract strategic variables for enhanced content generation
            const whatOffer = variables?.what_i_offer || `soluções de ${segment}`;
            const competitive = variables?.competitive_differential || 'atendimento personalizado e qualidade excepcional';
            const targetAudience = variables?.target_audience || 'clientes que buscam excelência';
            const challenges = variables?.audience_challenges || 'necessidades específicas do mercado';
            const aspirations = variables?.audience_aspirations || 'alcançar seus objetivos';
            const brandVoice = variables?.brand_voice || 'profissional e acolhedor';
            const strategicObjective = variables?.strategic_objective || 'gerar resultados excepcionais';
            const philosophy = variables?.core_philosophy || 'compromisso com a excelência';
            const deliveryModel = variables?.delivery_model || 'atendimento personalizado';
            const socialProof = variables?.social_proof || 'experiência comprovada no mercado';
            const values = variables?.non_negotiable_values || 'qualidade e transparência';
            const marketContext = variables?.market_context || 'mercado competitivo atual';
            const finalPromise = variables?.final_promise || 'resultados que superam expectativas';

            const templates = {
              home: {
                corporativo: `Bem-vindos à ${company}! ${competitive}. ${socialProof}. Entre em contato via WhatsApp.`,
                servicos: `${company} | Especialista em ${whatOffer}. ${competitive}. ${socialProof}. Vamos conversar no WhatsApp!`,
                curso_online: `Transforme sua carreira! ${whatOffer} com metodologia exclusiva. ${competitive}. ${socialProof}. Clique no WhatsApp e garanta sua vaga!`
              },
              sobre: {
                corporativo: `A ${company} é uma empresa consolidada no setor. Nossa história: ${socialProof}. Trabalhamos com base em ${philosophy} e ${values}. Nossa missão é ${finalPromise}.`,
                servicos: `Profissional especializado em ${whatOffer}. Experiência: ${socialProof}. Trabalho baseado em ${philosophy} e ${values}. Cada projeto é desenvolvido para garantir ${finalPromise}.`,
                curso_online: `Programa educacional especializado em ${whatOffer}. Nossa metodologia: ${competitive}. Histórico: ${socialProof}. Objetivo: ${finalPromise} para cada aluno.`
              },
              servicos: {
                corporativo: `Nossos Serviços: ${whatOffer}. Metodologia: ${deliveryModel} com ${competitive}. ${socialProof}. Entre em contato via WhatsApp.`,
                servicos: `Serviços: ${whatOffer} com ${competitive}. Metodologia: ${deliveryModel} personalizado. ${socialProof}. Vamos conversar no WhatsApp!`,
                curso_online: `Programa: ${whatOffer} com metodologia prática. Diferenciais: ${competitive}. ${socialProof}. Matricule-se via WhatsApp!`
              },
              contato: {
                corporativo: `Entre em contato com a ${company}! ${socialProof}. Clique no WhatsApp e vamos conversar agora mesmo!`,
                servicos: `Vamos conversar? Especializado em ${whatOffer}. ${socialProof}. Entre em contato via WhatsApp!`,
                curso_online: `Matricule-se agora! Programa: ${whatOffer}. ${socialProof}. Entre em contato via WhatsApp!`
              },
              diferenciais: {
                corporativo: `Nossos Diferenciais: ${competitive}. Valores: ${values}. ${socialProof}. Nossa missão: ${finalPromise}.`,
                servicos: `Meus Diferenciais: ${competitive}. Especialidade: ${whatOffer} personalizado. ${socialProof}. Valores: ${values}.`,
                curso_online: `Diferenciais do Programa: ${competitive}. Especialização: ${whatOffer}. ${socialProof}. Garantia: ${finalPromise}.`
              }
            };
            
            const sectionTemplates = templates[section as 'home' | 'sobre' | 'servicos' | 'contato' | 'diferenciais'];
            return sectionTemplates?.[siteType as 'corporativo' | 'servicos' | 'curso_online'] || 
                   `Conteúdo personalizado da ${company} sobre ${segment}. Entre em contato via WhatsApp e saiba mais sobre nossos serviços especializados.`;
          };
          
          generatedContent = generateSectionContent(sectionKey, companyN || 'nossa empresa', segmentN || 'nossos serviços', siteTypeN || 'corporativo', businessDesc2 || '', strategicVariables);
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

  // Template Structure Routes
  app.get('/api/templates/:templateType', async (req, res) => {
    try {
      const templateType = req.params.templateType;
      const template = await storage.getTemplateStructure(templateType);
      
      if (!template) {
        return res.status(404).json({ message: "Template não encontrado" });
      }
      
      res.json(template);
    } catch (error) {
      console.error("Error fetching template:", error);
      res.status(500).json({ message: "Falha ao buscar template" });
    }
  });

  app.get('/api/templates', async (req, res) => {
    try {
      const templates = await storage.getActiveTemplates();
      res.json(templates);
    } catch (error) {
      console.error("Error fetching templates:", error);
      res.status(500).json({ message: "Falha ao buscar templates" });
    }
  });

  // New route to get template by template_type field (more precise)
  app.get('/api/templates/by-type/:templateType', async (req, res) => {
    try {
      const { templateType } = req.params;
      
      const template = await storage.getTemplateByTemplateType(templateType);
      if (!template) {
        return res.status(404).json({ message: "Template não encontrado" });
      }
      
      res.json(template);
    } catch (error) {
      console.error("Error fetching template by type:", error);
      res.status(500).json({ message: "Falha ao buscar template" });
    }
  });

  // Profile and Settings Routes
  app.put('/api/aluno/profile', authMiddleware, async (req, res) => {
    try {
      const { name, email, profilePhotoUrl } = req.body;
      const alunoId = req.aluno!.id;

      if (!name || !email) {
        return res.status(400).json({ message: "Nome e email são obrigatórios" });
      }

      const updatedAluno = await storage.updateAlunoProfile(alunoId, { name, email, profilePhotoUrl });
      res.json(updatedAluno);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Erro ao atualizar perfil" });
    }
  });

  app.put('/api/aluno/change-password', authMiddleware, async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      const alunoId = req.aluno!.id;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Senhas atual e nova são obrigatórias" });
      }

      const success = await storage.changeAlunoPassword(alunoId, currentPassword, newPassword);
      if (!success) {
        return res.status(400).json({ message: "Senha atual incorreta" });
      }

      res.json({ message: "Senha alterada com sucesso" });
    } catch (error) {
      console.error("Error changing password:", error);
      res.status(500).json({ message: "Erro ao alterar senha" });
    }
  });

  app.put('/api/aluno/preferences', authMiddleware, async (req, res) => {
    try {
      const preferences = req.body;
      const alunoId = req.aluno!.id;

      // For now, just return success as preferences are handled client-side
      // In the future, we could store preferences in the database
      res.json({ message: "Preferências salvas com sucesso", preferences });
    } catch (error) {
      console.error("Error updating preferences:", error);
      res.status(500).json({ message: "Erro ao atualizar preferências" });
    }
  });

  // Object Storage Routes for Profile Photos
  app.get('/objects/:objectPath(*)', authMiddleware, async (req, res) => {
    const { ObjectStorageService, ObjectNotFoundError } = await import('./objectStorage');
    const objectStorageService = new ObjectStorageService();
    
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId: req.aluno!.id.toString(),
      });
      
      if (!canAccess) {
        return res.sendStatus(401);
      }
      
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  app.post('/api/objects/upload', authMiddleware, async (req, res) => {
    const { ObjectStorageService } = await import('./objectStorage');
    const objectStorageService = new ObjectStorageService();
    
    try {
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  app.put('/api/profile-photo', authMiddleware, async (req, res) => {
    const { ObjectStorageService } = await import('./objectStorage');
    
    if (!req.body.photoURL) {
      return res.status(400).json({ error: "photoURL is required" });
    }

    const userId = req.aluno!.id.toString();

    try {
      const objectStorageService = new ObjectStorageService();
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        req.body.photoURL,
        {
          owner: userId,
          visibility: "public", // Profile photos are public
        },
      );

      // Update user's profile photo URL in database
      const updatedAluno = await storage.updateAlunoProfile(req.aluno!.id, { 
        name: req.aluno!.name, 
        email: req.aluno!.email,
        profilePhotoUrl: objectPath 
      });

      res.status(200).json({
        objectPath: objectPath,
        aluno: updatedAluno
      });
    } catch (error) {
      console.error("Error setting profile photo:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Credit Management Routes

  app.post('/api/credits/add', authMiddleware, async (req, res) => {
    try {
      const { credits, description } = req.body;
      
      if (!credits || credits <= 0) {
        return res.status(400).json({ message: "Quantidade de créditos inválida" });
      }

      await addCreditsToUser(req.aluno!.id, credits, description || 'Créditos adicionados manualmente');
      const updatedStatus = await getUserCreditStatus(req.aluno!.id);
      
      res.json({ 
        message: `${credits} créditos adicionados com sucesso`,
        creditStatus: updatedStatus
      });
    } catch (error) {
      console.error("Error adding credits:", error);
      res.status(500).json({ message: "Falha ao adicionar créditos" });
    }
  });

  // Administrative Routes (basic implementation)
  app.get('/api/admin/settings', authMiddleware, async (req, res) => {
    try {
      // Basic check for admin permissions (in production, implement proper admin roles)
      if (req.aluno!.email !== 'agensy4b@gmail.com') {
        return res.status(403).json({ message: "Acesso negado" });
      }

      const settings = await adminService.getAllSettings();
      res.json(settings);
    } catch (error) {
      console.error("Error fetching admin settings:", error);
      res.status(500).json({ message: "Falha ao buscar configurações administrativas" });
    }
  });

  app.post('/api/admin/settings', authMiddleware, async (req, res) => {
    try {
      // Basic check for admin permissions
      if (req.aluno!.email !== 'agensy4b@gmail.com') {
        return res.status(403).json({ message: "Acesso negado" });
      }

      const { key, value, category } = req.body;
      
      if (!key || value === undefined) {
        return res.status(400).json({ message: "Chave e valor são obrigatórios" });
      }

      await adminService.updateSetting(key, value, category || 'general');
      
      res.json({ 
        message: "Configuração atualizada com sucesso",
        setting: { key, value, category }
      });
    } catch (error) {
      console.error("Error updating admin setting:", error);
      res.status(500).json({ message: "Falha ao atualizar configuração" });
    }
  });

  // LLM Provider routes temporarily disabled due to missing methods

  // Credit Usage Analytics (for admin)
  app.get('/api/admin/credits/analytics', authMiddleware, async (req, res) => {
    try {
      if (req.aluno!.email !== 'agensy4b@gmail.com') {
        return res.status(403).json({ message: "Acesso negado" });
      }

      // Basic analytics implementation
      const analytics = await storage.getCreditAnalytics();
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching credit analytics:", error);
      res.status(500).json({ message: "Falha ao buscar analytics de créditos" });
    }
  });

  // Monthly limits endpoint
  app.get('/api/monthly-limits/status', authMiddleware, async (req, res) => {
    try {
      if (!req.aluno || !req.aluno.id) {
        return res.status(401).json({ message: 'Usuário não autenticado' });
      }
      const alunoId = req.aluno.id;
      const currentDate = new Date();
      const currentMonth = `${currentDate.getFullYear()}-${(currentDate.getMonth() + 1).toString().padStart(2, '0')}`;
      
      // Get user's project count for current month
      const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const projectCount = await storage.getProjectCountByMonth(alunoId, startOfMonth);
      
      // Calculate reset date (first day of next month)
      const resetDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
      
      const freeProjectsLimit = 5; // 5 free projects per month
      const projectsRemaining = Math.max(0, freeProjectsLimit - projectCount);
      
      res.json({
        currentMonth,
        projectsCreated: projectCount,
        projectsRemaining,
        freeProjectsLimit,
        canCreateFreeProject: projectCount < freeProjectsLimit,
        resetDate: resetDate.toISOString(),
        isFreeTier: true,
      });
    } catch (error) {
      console.error('Error getting monthly limits:', error);
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
  });

  // Credit status endpoint
  app.get('/api/credits/status', authMiddleware, async (req, res) => {
    try {
      const alunoId = req.aluno!.id;
      
      // Get total credits based on user's plan
      const totalCredits = await storage.getUserTotalCredits(alunoId);
      
      let userCredits = await storage.getUserCredits(alunoId);
      
      // Initialize credits if user doesn't have any
      if (!userCredits) {
        userCredits = await storage.createUserCredits({
          alunoId,
          totalCredits,
          usedCredits: 0
        });
      } else if (userCredits.totalCredits !== totalCredits) {
        // Update total credits if plan changed
        userCredits.totalCredits = totalCredits;
      }

      const remainingCredits = userCredits.totalCredits - userCredits.usedCredits;

      res.json({
        totalCredits: userCredits.totalCredits,
        usedCredits: userCredits.usedCredits,
        remainingCredits,
        recentUsage: []
      });
    } catch (error) {
      console.error('Error getting credit status:', error);
      res.status(500).json({ message: 'Erro ao obter status dos créditos' });
    }
  });

  // Credit deduction endpoint (for testing purposes)
  app.post('/api/credits/deduct', authMiddleware, async (req, res) => {
    try {
      const { amount, reason = 'Manual deduction' } = req.body;
      const alunoId = req.aluno!.id;
      
      if (!amount || amount <= 0) {
        return res.status(400).json({ message: "Quantidade inválida de créditos" });
      }

      // Get current credits
      const userCredits = await storage.getUserCredits(alunoId);
      if (!userCredits) {
        return res.status(404).json({ message: "Créditos do usuário não encontrados" });
      }

      // Check if user has enough credits
      const remainingCredits = userCredits.totalCredits - userCredits.usedCredits;
      if (remainingCredits < amount) {
        return res.status(400).json({ 
          message: "Créditos insuficientes",
          available: remainingCredits,
          requested: amount
        });
      }

      // Update used credits
      const newUsedCredits = userCredits.usedCredits + amount;
      await storage.updateUserCredits(alunoId, newUsedCredits);

      // Log the usage
      await storage.logCreditUsage({
        alunoId,
        projectId: null,
        operationType: 'manual_deduction',
        creditsConsumed: amount,
        apiTokensUsed: 0,
        operationDetails: {
          reason,
          timestamp: new Date().toISOString(),
          success: true
        }
      });

      res.json({ 
        message: "Créditos deduzidos com sucesso",
        deducted: amount,
        remaining: userCredits.totalCredits - newUsedCredits
      });
    } catch (error) {
      console.error('Error deducting credits:', error);
      res.status(500).json({ message: "Erro ao deduzir créditos" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
