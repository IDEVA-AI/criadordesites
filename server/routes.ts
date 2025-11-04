import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { db } from "./db";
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

  // Health check route
  app.get('/api/health', async (_req, res) => {
    const supabaseUrl = process.env.SUPABASE_URL || null;
    const hasAnon = Boolean(process.env.SUPABASE_ANON_KEY);
    const hasService = Boolean(process.env.SUPABASE_SERVICE_ROLE);
    const port = process.env.PORT || null;

    let dbConnected = false;
    let dbError: any = null;
    let sampleCounts: Record<string, number> = {};

    try {
      const { count, error } = await db
        .from('alunos')
        .select('id', { count: 'estimated', head: true });
      if (error) throw error;
      dbConnected = true;
      sampleCounts = { alunos: count ?? 0 };
    } catch (err: any) {
      dbError = { message: err?.message || String(err) };
    }

    res.json({
      status: 'ok',
      server: { env: process.env.NODE_ENV, port },
      supabase: { url: supabaseUrl, hasAnon, hasService },
      db: { connected: dbConnected, error: dbError, sample: sampleCounts }
    });
  });

  // DB summary route
  app.get('/api/db/summary', async (_req, res) => {
    const tables = [
      'alunos',
      'projects',
      'briefings',
      'content_sections',
      'prompts',
      'user_credits',
      'credit_usage_log',
      'credit_packages',
      'admin_settings',
      'admin_users',
      'template_structures',
      'monthly_limits',
      'partnership_plans',
    ];

    const results: Record<string, { count: number | null; error?: string }> = {};

    for (const t of tables) {
      try {
        const { count, error } = await db
          .from(t)
          .select('*', { count: 'exact', head: true });
        if (error) {
          results[t] = { count: null, error: error.message };
        } else {
          results[t] = { count: count ?? 0 };
        }
      } catch (err: any) {
        results[t] = { count: null, error: err?.message || String(err) };
      }
    }

    res.json({
      status: 'ok',
      summary: results,
    });
  });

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
      
      let strategicVariables: any;
      let siteObjective: string = '';
      let targetAudience: string = '';
      let differentials: string = '';
      let businessProposal: string = '';
      let businessDescription: string = '';
      
      // TRY AI GENERATION FIRST (Personalized Analysis)
      const openai = await adminService.getOpenAIClient();
      if (openai && await adminService.isAIEnabled()) {
        try {
          const aiConfig = await adminService.getOpenAIConfig();
          
          const systemPrompt = `Você é um estrategista de negócios sênior especializado em análise de mercado, posicionamento de marca e copywriting persuasivo. Você possui expertise em:
- Análise profunda de mercados brasileiros
- Psicologia do consumidor e jornada de compra
- Desenvolvimento de proposta de valor única (UVP)
- Estratégias de conversão e marketing de conteúdo
- Diferenciação competitiva e posicionamento estratégico

🧠 METODOLOGIA DE TRABALHO:
Para cada variável que você gerar, você DEVE:
1. ANALISAR profundamente TODAS as informações fornecidas (nome, segmento, localização, descrição, proposta, objetivos)
2. CONECTAR os dados entre si para identificar padrões e insights únicos
3. INFERIR informações não explícitas baseando-se no contexto do mercado brasileiro
4. PERSONALIZAR cada resposta para o negócio específico - ZERO respostas genéricas
5. USAR linguagem persuasiva e estratégica, focada em conversão

⚠️ PROIBIDO:
- Respostas genéricas ou vagas
- Copiar literalmente informações fornecidas sem análise
- Usar templates ou fórmulas prontas
- Ignorar o contexto de localização, segmento ou tipo de negócio
- Gerar conteúdo superficial ou sem profundidade estratégica`;

          const userPrompt = `🎯 MISSÃO: Analise PROFUNDAMENTE este negócio brasileiro e gere um briefing estratégico COMPLETO e ALTAMENTE PERSONALIZADO.

═══════════════════════════════════════════════════════════════════
📊 DADOS FORNECIDOS PARA SUA ANÁLISE:
═══════════════════════════════════════════════════════════════════

🏢 INFORMAÇÕES BÁSICAS:
• Nome da Empresa: ${project.name || project.companyName}
• Segmento de Mercado: ${project.segment}
• Tipo de Site: ${project.siteType === 'corporativo' ? 'Site Corporativo' : project.siteType === 'servicos' ? 'Site de Serviços Profissionais' : 'Site de Curso Online'}
• Localização: ${project.location}

📝 CONTEXTO DO NEGÓCIO:
• Descrição: ${project.businessDescription || 'Não fornecida - INFIRA baseado no segmento e localização'}
• Proposta de Valor Atual: ${project.businessProposal || 'Não fornecida - CRIE baseado na análise'}

${project.businessSummary ? `📋 Resumo Adicional: ${project.businessSummary}` : ''}
${project.siteObjectives ? `🎯 Objetivos Declarados: ${project.siteObjectives}` : ''}

═══════════════════════════════════════════════════════════════════
🧠 PROCESSO DE ANÁLISE ESTRATÉGICA (siga esta ordem):
═══════════════════════════════════════════════════════════════════

ETAPA 1 - ANÁLISE DE CONTEXTO:
Antes de gerar qualquer variável, analise:
- Qual é o mercado real que este negócio atua no Brasil?
- Quem são os concorrentes típicos deste segmento em ${project.location}?
- Quais são as dores reais e urgentes do público deste segmento?
- Qual o ticket médio típico deste mercado na região?
- Qual o contexto econômico/social atual que impacta este negócio?

ETAPA 2 - EXTRAÇÃO DE INSIGHTS:
Baseado nas informações fornecidas, identifique:
- O que DIFERENCIA este negócio dos concorrentes? (use descrição e proposta)
- Qual a TRANSFORMAÇÃO real que este negócio oferece?
- Quais EMOÇÕES o público-alvo busca ao contratar este serviço/produto?
- Quais OBJEÇÕES típicas impedem a decisão de compra?
- Qual o POSICIONAMENTO ideal para máxima conversão?

ETAPA 3 - GERAÇÃO PERSONALIZADA:
Para CADA uma das 18 variáveis estratégicas:
1. Use TODAS as informações coletadas nas etapas 1 e 2
2. Conecte a variável com o contexto específico deste negócio
3. Adicione insights do mercado brasileiro
4. Use linguagem persuasiva e específica (nada genérico!)
5. Pense: "Isso só poderia ser deste negócio específico?"

═══════════════════════════════════════════════════════════════════
📋 ESTRUTURA JSON A GERAR:
═══════════════════════════════════════════════════════════════════

Gere um JSON completo com:
1. **business_proposal** - Proposta de Valor no formato EXATO: "Eu ajudo [Público] que sofrem com [Problema] a [Solução], para que possam [Benefício], sem que [Objeção]."
2. **business_description** - Descrição Detalhada preenchendo TODOS os campos do template
3. **site_objective** - Objetivo do site (50-100 palavras)
4. **target_audience** - Público-alvo detalhado (40-60 palavras)
5. **differentials** - Diferenciais competitivos (40-60 palavras)
6. **strategic_variables** - 18 variáveis estratégicas PROFUNDAS

ESTRUTURA JSON (seguir EXATAMENTE):

{
  "business_proposal": "Eu ajudo [público ESPECÍFICO com DETALHES demográficos/psicográficos] que sofrem com [problema REAL e URGENTE baseado nos dados] a [solução CONCRETA oferecida], para que possam [benefício MENSURÁVEL e tangível], sem que [objeção COMUM do segmento].",
  
  "business_description": "O meu negócio é [categoria detalhada] que [transformação central ESPECÍFICA]. Eu atuo no setor de [indústria/segmento EXATO], e meu diferencial é [proposta ÚNICA baseada nos dados fornecidos]. Meu público-alvo são [perfil DETALHADO com características] que enfrentam [principais dores REAIS]. Eles desejam [transformação/resultado ESPECÍFICO]. A comunicação da minha marca é [estilo de comunicação ADEQUADO ao público]. O objetivo principal dela é [posicionamento ESTRATÉGICO aspirado]. É importante considerar que o mercado está em [contexto ATUAL do Brasil/região], criando [oportunidade/urgência CONCRETA].",
  
  "site_objective": "Objetivo ESTRATÉGICO do site - O que ele deve conquistar? Gerar leads? Educar? Vender direto? Seja específico ao tipo de negócio e localização. Use profundidade adequada à complexidade do negócio. (80-150 palavras, PERSONALIZADO)",
  
  "target_audience": "Descrição PROFUNDA do público-alvo - Quem são? Idade? Profissão? Dores? Aspirações? Comportamento de compra? Use os dados fornecidos para criar um perfil rico e detalhado. (60-120 palavras, DETALHADO)",
  
  "differentials": "Diferenciais COMPETITIVOS REAIS - O que este negócio tem que concorrentes não têm? Por que alguém escolheria ESTE negócio? Baseie-se na descrição e proposta fornecidas. Seja profundo e específico. (60-120 palavras, ESPECÍFICO)",
  
  "strategic_variables": {
    "what_i_offer": "📦 O QUE ESTE NEGÓCIO OFERECE - Seja ULTRA específico. Não diga apenas 'serviços de X', diga QUAIS serviços, COMO são entregues, PARA QUEM, QUANDO, POR QUÊ. Conecte com nome da empresa, localização e descrição fornecida. Use profundidade adequada. (60-150 palavras)",
    
    "business_sector": "🏭 SETOR DE ATUAÇÃO ESPECÍFICO - Não genérico! Ex: 'Nutrição Esportiva para Atletas de Alto Rendimento' não 'Saúde'. Ex: 'Educação Infantil Montessoriana' não 'Educação'. Seja preciso ao nicho real. (15-40 palavras)",
    
    "competitive_differential": "⭐ DIFERENCIAIS COMPETITIVOS ÚNICOS - O que FAZ este negócio ser escolhido? Use a proposta de valor e descrição fornecidas. Pense: atendimento? Tecnologia? Experiência? Método? Localização? Processo? Seja profundo. (60-150 palavras)",
    
    "target_audience": "🎯 PÚBLICO-ALVO PROFUNDO - Não diga 'empresas' ou 'pessoas'. Diga: 'Empreendedores de 30-45 anos do varejo que lutam para escalar'. Crie um avatar RICO com demografia, psicografia, dores, aspirações e comportamento. (60-150 palavras)",
    
    "audience_challenges": "😰 DORES E DESAFIOS REAIS - Quais problemas URGENTES este público enfrenta DIARIAMENTE? Conecte com o segmento. Liste dores funcionais, emocionais e sociais. Ex: Se é contador, as dores são: 'conformidade fiscal complexa, medo de multas, perda de prazos, estresse de deadlines, pressão de clientes'. (80-150 palavras)",
    
    "audience_aspirations": "✨ ASPIRAÇÕES E DESEJOS PROFUNDOS - O que este público REALMENTE quer alcançar? Vai além do óbvio. Ex: Não é só 'emagrecer', é 'recuperar confiança, usar roupas que gosta, se sentir atraente novamente'. Conecte com transformação emocional e aspirações de vida. (80-150 palavras)",
    
    "brand_voice": "🗣️ TOM DE VOZ DA MARCA - Como a marca fala? Formal/informal? Técnico/acessível? Inspirador/prático? Adeque ao segmento: médico é técnico-empático, coach é inspirador-motivador. Descreva o estilo de comunicação completo. (30-80 palavras)",
    
    "strategic_objective": "🎯 OBJETIVO ESTRATÉGICO DE MERCADO - Qual posicionamento este negócio busca? 'Ser referência em X na região Y'? 'Democratizar acesso a Z'? 'Liderar inovação em W'? Seja ambicioso, específico e mensurável quando possível. (50-120 palavras)",
    
    "core_philosophy": "💎 FILOSOFIA E VALORES CENTRAIS - Em que este negócio ACREDITA profundamente? Qual crença guia decisões? Ex: 'Cada cliente merece atenção individualizada' ou 'Tecnologia deve simplificar, não complicar'. Explore a essência do negócio. (50-120 palavras)",
    
    "delivery_model": "🚚 MODELO DE ENTREGA - COMO os serviços/produtos chegam ao cliente? Presencial/online/híbrido? Consultoria individual? Workshops? Assinatura? Projeto único? Detalhe o PROCESSO completo da jornada do cliente. (60-150 palavras)",
    
    "social_proof": "🏆 ELEMENTOS DE CREDIBILIDADE - Que tipo de prova social este negócio pode usar? Anos de experiência? Certificações? Casos de sucesso? Número de clientes? Parcerias? Prêmios? Reconhecimentos? Seja realista e específico ao segmento. (50-120 palavras)",
    
    "non_negotiable_values": "🛡️ VALORES INEGOCIÁVEIS - Que linha ética/profissional este negócio NUNCA cruzará? Ex: 'Nunca prometemos resultados impossíveis' ou 'Não comprometemos qualidade por prazo'. Defina os limites éticos claros. (50-120 palavras)",
    
    "market_context": "📊 CONTEXTO DE MERCADO ATUAL - Como está o mercado deste segmento NO BRASIL hoje? Crescimento? Transformação digital? Regulamentação? Concorrência? Oportunidades? Desafios? Use dados reais de 2024-2025. Seja específico à região e momento. (80-150 palavras)",
    
    "final_promise": "🎁 PROMESSA FINAL DE TRANSFORMAÇÃO - Qual o RESULTADO FINAL que o cliente terá? Não o serviço, mas o IMPACTO na vida/negócio. Ex: Não 'consultoria contábil', mas 'segurança fiscal total, noites de sono tranquilas e mais tempo para crescer o negócio'. (60-150 palavras)",
    
    "common_objections": "🚧 OBJEÇÕES TÍPICAS DO PÚBLICO - Que RECEIOS impedem a decisão de compra neste segmento? Preço? Tempo? Confiança? Complexidade? Medo de não funcionar? Experiências ruins anteriores? Liste as 3-5 principais objeções com detalhes. (80-150 palavras)",
    
    "desired_emotion": "💫 EMOÇÃO QUE QUER DESPERTAR - Qual sentimento o cliente deve ter ao interagir com a marca? Confiança? Inspiração? Tranquilidade? Empolgação? Urgência? Alívio? Conecte com jornada emocional do cliente. (40-80 palavras)",
    
    "third_service": "🔧 TERCEIRO SERVIÇO/PRODUTO - Além dos principais, que serviço complementar é oferecido? Ou deixe vazio se não aplicável. Se gerar, seja específico ao negócio real e explique o valor agregado. (30-80 palavras ou vazio)",
    
    "average_ticket": "💰 TICKET MÉDIO REALISTA - Qual a faixa de preço REAL deste tipo de serviço/produto no mercado brasileiro? Pesquise mentalmente valores típicos do segmento na região. Ex: 'R$ 150-300 por consulta' ou 'R$ 5.000-15.000 por projeto' ou 'A partir de R$ 2.500' ou 'Sob consulta'. (texto livre)"
  }
}

═══════════════════════════════════════════════════════════════════
⚠️ REGRAS CRÍTICAS DE QUALIDADE:
═══════════════════════════════════════════════════════════════════

✅ OBRIGATÓRIO:
1. **business_proposal** DEVE seguir EXATAMENTE o formato: "Eu ajudo [Público] que sofrem com [Problema] a [Solução], para que possam [Benefício], sem que [Objeção]."
2. **business_description** DEVE preencher TODOS os 9 campos do template de forma RICA e PERSONALIZADA
3. CADA uma das 18 variáveis estratégicas DEVE usar TODAS as informações fornecidas
4. CONECTE as variáveis entre si - elas devem formar uma narrativa coerente
5. Use linguagem PERSUASIVA, não apenas descritiva
6. Seja ESPECÍFICO à localização (${project.location}), segmento (${project.segment}) e tipo de site
7. INFIRA informações não explícitas baseando-se no mercado brasileiro real
8. **PROFUNDIDADE**: Use até 150 palavras quando a variável exigir profundidade estratégica. Não economize em detalhes relevantes
9. Retorne APENAS o JSON puro, sem markdown, sem \`\`\`json

❌ PROIBIDO:
- Respostas genéricas tipo "oferecemos serviços de qualidade"
- Copiar literalmente as informações fornecidas
- Usar templates prontos
- Ignorar o contexto de localização ou segmento
- Gerar conteúdo superficial ou vago

═══════════════════════════════════════════════════════════════════
💡 EXEMPLOS DE QUALIDADE:
═══════════════════════════════════════════════════════════════════

📌 business_proposal:
❌ RUIM: "Eu ajudo clientes a ter sucesso"
❌ MÉDIO: "Eu ajudo empresas que querem crescer a ter mais resultados"
✅ EXCELENTE: "Eu ajudo pequenos varejistas de moda em Curitiba que sofrem com alta rotatividade de estoque e baixa margem a implementar estratégias de precificação inteligente e mix de produtos otimizado, para que possam aumentar a margem líquida em até 35% nos próximos 6 meses, sem que precisem investir em consultorias caras ou sistemas complexos"

📌 audience_challenges (dores):
❌ RUIM: "Clientes enfrentam dificuldades"
❌ MÉDIO: "Falta de tempo e recursos para crescer"
✅ EXCELENTE: "Proprietários de academias de médio porte enfrentam rotatividade de alunos acima de 40% ao ano, dificuldade em preencher horários de baixa demanda, custos fixos elevados com equipamentos e espaço, competição agressiva de grandes redes e desafio constante de engajar alunos além do primeiro mês de matrícula"

📌 market_context:
❌ RUIM: "Mercado está crescendo"
❌ MÉDIO: "Mercado competitivo com oportunidades"
✅ EXCELENTE: "O mercado de contabilidade digital no Brasil cresceu 180% desde 2020, impulsionado pela obrigatoriedade do eSocial e complexidade tributária crescente. Com 14 milhões de MEIs e PMEs no país, 78% ainda usam processos manuais ou sistemas desatualizados. A Reforma Tributária de 2024 intensificou a demanda por profissionais atualizados. MEIs e pequenas empresas buscam contadores que falem sua língua, não apenas cumpram obrigações burocráticas. Há saturação de grandes escritórios despersonalizados, criando janela de oportunidade para profissionais que combinam expertise técnica com atendimento humanizado, tecnologia acessível e comunicação transparente. O perfil do cliente mudou: querem parceiros estratégicos, não apenas 'despachantes fiscais'."

═══════════════════════════════════════════════════════════════════
🚀 AGORA É SUA VEZ - ANALISE E GERE:
═══════════════════════════════════════════════════════════════════

Com base em TUDO que foi fornecido sobre este negócio, gere um briefing estratégico PROFUNDO e ALTAMENTE PERSONALIZADO que só poderia ser deste negócio específico.

Retorne APENAS o JSON completo:`;

          const completion = await openai.chat.completions.create({
            model: aiConfig.model,
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt }
            ],
            temperature: 0.85, // Aumentado para mais criatividade e personalização
            max_tokens: 6000 // Aumentado para comportar respostas de até 150 palavras por variável
          });

          const aiResponse = completion.choices[0]?.message?.content;
          
          if (aiResponse) {
            // Clean response and parse JSON
            let cleanedResponse = aiResponse.trim();
            // Remove markdown code blocks if present
            cleanedResponse = cleanedResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '');
            
            const aiData = JSON.parse(cleanedResponse);
            
            // Extract fields from AI response
            businessProposal = aiData.business_proposal || '';
            businessDescription = aiData.business_description || '';
            siteObjective = aiData.site_objective || '';
            targetAudience = aiData.target_audience || '';
            differentials = aiData.differentials || '';
            strategicVariables = aiData.strategic_variables || {};
            
            // Validate that we have all 18 required fields in strategic_variables
            const requiredFields = [
              'what_i_offer', 'business_sector', 'competitive_differential', 'target_audience',
              'audience_challenges', 'audience_aspirations', 'brand_voice', 'strategic_objective',
              'core_philosophy', 'delivery_model', 'social_proof', 'non_negotiable_values',
              'market_context', 'final_promise', 'common_objections', 'desired_emotion',
              'third_service', 'average_ticket'
            ];
            
            for (const field of requiredFields) {
              if (!strategicVariables[field]) {
                throw new Error(`Missing required field in strategic_variables: ${field}`);
              }
            }
            
            console.log('✅ AI Generated Complete Briefing Successfully');
            console.log('📝 Business Proposal:', businessProposal);
            console.log('📋 Business Description:', businessDescription);
          } else {
            throw new Error('No AI response');
          }
        } catch (aiError) {
          console.error('❌ AI generation failed, falling back to predefined variables:', aiError);
          strategicVariables = null; // Will trigger fallback
        }
      }
      
      // FALLBACK: Generate strategic variables based on predefined segments
      if (!strategicVariables) {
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
      
      strategicVariables = generateStrategicVariables(project);
    }
      
      // Update briefing with strategic variables and auto-generated basic fields
      const briefing = await storage.getBriefing(projectId);
      
      // Generate basic briefing fields from strategic variables (only if not already set by AI)
      if (!siteObjective) {
        siteObjective = `Criar um site de alta conversão para ${project.companyName}, focado em ${strategicVariables.strategic_objective || 'gerar leads qualificados e aumentar vendas'}.`;
      }
      if (!targetAudience) {
        targetAudience = strategicVariables.target_audience || `Clientes que buscam serviços de ${project.segment} de qualidade`;
      }
      if (!differentials) {
        differentials = strategicVariables.competitive_differential || 'Atendimento personalizado e qualidade superior';
      }
      if (!businessProposal) {
        businessProposal = project.businessProposal || 'Eu ajudo clientes que sofrem com desafios específicos a alcançar seus objetivos, para que possam ter sucesso, sem complicações.';
      }
      if (!businessDescription) {
        businessDescription = project.businessDescription || `O meu negócio é ${project.segment} que oferece soluções de qualidade. Eu atuo no setor de ${project.segment}, e meu diferencial é o atendimento personalizado.`;
      }
      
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
        cta3: briefing?.cta3 || "Saiba Mais",
        // Add business proposal and description fields (for display in briefing)
        businessProposal,
        businessDescription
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
        differentials,
        businessProposal,
        businessDescription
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
      
      // For business_proposal, ALWAYS use OpenAI with provided variables
      if (type === 'business_proposal' && openai && await adminService.isAIEnabled()) {
        const { companyName: propCompany, segment: propSegment, location: propLocation, siteType: propSiteType, businessSummary: propSummary } = context || {};
        
        console.log('[AI Generate] business_proposal - Context:', { propCompany, propSegment, propLocation, propSummary: propSummary?.substring(0, 50) + '...' });
        
        // SEMPRE usar IA para gerar baseado nas variáveis fornecidas
        if (propSegment && propSummary && propSummary.trim()) {
          try {
            console.log('[AI Generate] Using OpenAI for business_proposal');
            const aiConfig = await adminService.getOpenAIConfig();
            
            const prompt = `Você receberá uma descrição curta do negócio no formato "Meu negócio/produto/serviço é...".

Seu trabalho é fazer inferências automáticas sobre:
1. Quem é o público-alvo provável
2. Qual o principal problema ou dor desse público
3. Qual benefício/transformação o produto/serviço oferece
4. Qual objeção comum ele ajuda a evitar

Depois, gere uma frase única seguindo EXATAMENTE este modelo:
"Eu ajudo [Público] que sofrem com [Problema] a [Solução], para que possam [Benefício], sem que [Objeção]."

A frase deve ser fluida, natural e persuasiva, com foco em clareza e conexão emocional.

INFORMAÇÕES DO NEGÓCIO:
- Empresa: ${propCompany || 'Empresa'}
- Segmento: ${propSegment}
- Localização: ${propLocation || ''}
- Resumo do negócio: "${propSummary}"

DIRETRIZES IMPORTANTES:
• Baseie-se EXCLUSIVAMENTE nas informações fornecidas
• Analise o resumo do negócio para fazer as inferências corretas
• Use linguagem natural brasileira
• Seja específico ao contexto deste negócio
• A frase deve soar autêntica e persuasiva
• NÃO adicione aspas no início ou fim da resposta
• NÃO adicione explicações, retorne APENAS a frase

Retorne apenas a frase da proposta, sem explicações adicionais.`;

            const completion = await openai.chat.completions.create({
              model: aiConfig.model,
              messages: [
                {
                  role: "system",
                  content: "Você é um especialista em copywriting e criação de propostas de valor persuasivas. Sua especialidade é analisar negócios e transformar descrições curtas em propostas de valor poderosas que conectam emocionalmente com o público. Você entende profundamente de psicologia do consumidor e sabe identificar dores, desejos e objeções do público-alvo."
                },
                {
                  role: "user",
                  content: prompt
                }
              ],
              max_tokens: 250,
              temperature: 0.7,
            });
            
            const aiGeneratedProposal = completion.choices[0]?.message?.content?.trim();
            
            console.log('[AI Generate] OpenAI Response:', aiGeneratedProposal);
            
            if (aiGeneratedProposal) {
              await consumeCredits(req.aluno!.id, 'business_proposal', undefined, completion.usage?.total_tokens || 0, {
                segment: propSegment,
                model: aiConfig.model,
                tokensUsed: completion.usage?.total_tokens || 0
              });
              
              return res.json({ content: aiGeneratedProposal });
            }
          } catch (aiError) {
            console.error("OpenAI generation failed for business_proposal:", aiError);
          }
        } else {
          console.log('[AI Generate] Missing required context - segment:', propSegment, 'summary:', propSummary?.substring(0, 30));
        }
      } else {
        console.log('[AI Generate] business_proposal - OpenAI not available. openai:', !!openai, 'isAIEnabled:', await adminService.isAIEnabled());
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
          
          // Generate business proposition - FALLBACK simplificado (apenas se OpenAI falhar)
          // IMPORTANTE: Este fallback usa APENAS o segmento fornecido, sem análise de palavras-chave
          const generateBusinessProposition = (companyName: string, segment: string, location: string, siteType: string, businessSummary: string) => {
            // Usa APENAS o segmento fornecido para buscar o mapping
            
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

            // SEMPRE usar formato "Eu ajudo..." independente do tipo de site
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
          
          // Try OpenAI generation first for business_description
          if (openai && await adminService.isAIEnabled()) {
            try {
              const aiConfig = await adminService.getOpenAIConfig();
              
              const descriptionPrompt = `Crie uma descrição detalhada e profissional do negócio com base em todas as informações fornecidas.

INFORMAÇÕES COMPLETAS DO NEGÓCIO:
- Nome da Empresa: ${companyName || 'Não informado'}
- Segmento: ${segment || 'Não informado'}
- Localização: ${location || 'Não informado'}
- Tipo de Site: ${siteType === 'corporativo' ? 'Corporativo' : siteType === 'servicos' ? 'Profissional/Serviços' : 'Curso Online'}
- Resumo do Negócio: ${businessSummary || 'Não fornecido'}
- Proposta de Valor: ${businessProposal || 'Não fornecido'}

INSTRUÇÕES:
1. Crie uma descrição COMPLETA e DETALHADA (120-160 palavras)
2. Comece apresentando a empresa, localização e segmento de atuação
3. Desenvolva ESPECIFICAMENTE os serviços/produtos oferecidos baseado no segmento ${segment}
4. Integre naturalmente o RESUMO DO NEGÓCIO e a PROPOSTA DE VALOR fornecidos
5. Mencione diferenciais competitivos específicos do segmento
6. Inclua informações sobre equipe/metodologia/infraestrutura quando relevante
7. Finalize com missão/compromisso com o cliente
8. Use linguagem profissional adequada ao tipo de site
9. Seja ESPECÍFICO ao segmento - evite descrições genéricas
10. NÃO invente informações não fornecidas - use o contexto do segmento

Retorne apenas o texto da descrição, sem explicações adicionais.`;

              const completion = await openai.chat.completions.create({
                model: aiConfig.model,
                messages: [
                  {
                    role: "system",
                    content: "Você é um redator especializado em criar descrições empresariais detalhadas e persuasivas para websites brasileiros. Analise todas as informações fornecidas e crie uma descrição rica em detalhes específicos do segmento, integrando naturalmente os dados do resumo e proposta de valor."
                  },
                  {
                    role: "user",
                    content: descriptionPrompt
                  }
                ],
                max_tokens: 350,
                temperature: 0.7,
              });
              
              const aiDescription = completion.choices[0]?.message?.content?.trim();
              
              if (aiDescription) {
                await consumeCredits(req.aluno!.id, 'business_description', undefined, completion.usage?.total_tokens || 0, {
                  segment: segment,
                  model: aiConfig.model,
                  tokensUsed: completion.usage?.total_tokens || 0
                });
                
                return res.json({ content: aiDescription });
              }
            } catch (aiError) {
              console.log("OpenAI generation failed for business_description, falling back to rule-based:", aiError);
            }
          }
          
          // Generate detailed business description using previous agent data
          const generateDetailedDescription = (name: string, segment: string, location: string, siteType: string, summary: string, proposal: string) => {
            const segmentDetails: Record<string, string> = {
              'Veterinária e Pet Shop': `A ${name} é uma clínica veterinária completa localizada em ${location}, dedicada ao cuidado integral de animais de estimação. Oferecemos consultas veterinárias especializadas, exames diagnósticos modernos, cirurgias, vacinação e tratamentos preventivos. Nossa equipe de profissionais qualificados utiliza tecnologia de ponta para garantir o melhor atendimento. Além dos serviços clínicos, contamos com uma pet shop completa com produtos premium, rações especializadas, medicamentos e acessórios para pets.`,
              'Tecnologia': `A ${name} é uma empresa de tecnologia sediada em ${location}, especializada em desenvolvimento de soluções digitais inovadoras. Oferecemos serviços de desenvolvimento de software personalizado, consultoria em TI, automação de processos e transformação digital. Nossa equipe técnica experiente trabalha com as mais modernas tecnologias para entregar soluções eficientes e escaláveis que atendem às necessidades específicas de cada cliente.`,
              'Medicina e Saúde': `A ${name} é uma clínica médica localizada em ${location}, focada em oferecer atendimento médico especializado e humanizado. Contamos com profissionais qualificados, equipamentos modernos e uma abordagem integral da saúde. Nossos serviços incluem consultas especializadas, exames diagnósticos, tratamentos personalizados e acompanhamento médico contínuo, sempre priorizando o bem-estar e a qualidade de vida dos nossos pacientes.`,
              'Educação': `A ${name} é uma instituição educacional situada em ${location}, comprometida com a excelência no ensino e desenvolvimento profissional. Oferecemos cursos especializados, treinamentos corporativos e programas de capacitação com metodologias inovadoras. Nossa equipe de educadores experientes proporciona um ambiente de aprendizado dinâmico, focado no desenvolvimento de competências práticas e conhecimentos atualizados para o mercado de trabalho.`,
              'Serviços Automotivos': `A ${name} é uma oficina automotiva especializada localizada em ${location}, dedicada à manutenção e reparos de veículos com excelência técnica. Oferecemos serviços completos de mecânica, diagnóstico computadorizado, troca de peças, manutenção preventiva e corretiva. Nossa equipe de mecânicos certificados utiliza equipamentos modernos e peças de qualidade para garantir o melhor desempenho e segurança do seu veículo.`,
              'Marketing Digital': `A ${name} é uma agência de marketing digital sediada em ${location}, especializada em estratégias digitais que geram resultados reais. Oferecemos serviços de gestão de redes sociais, anúncios online, SEO, criação de conteúdo e campanhas de performance. Nossa equipe de especialistas trabalha com dados e métricas para otimizar cada investimento e maximizar o retorno dos nossos clientes.`,
              'Nutrição': `A ${name} é um consultório de nutrição localizado em ${location}, dedicado a transformar vidas através da alimentação consciente. Oferecemos consultas nutricionais personalizadas, planos alimentares individualizados, acompanhamento contínuo e educação nutricional. Nossa abordagem combina ciência, praticidade e respeito ao estilo de vida de cada paciente para alcançar resultados sustentáveis.`,
              'Personal Trainer': `A ${name} é um serviço de personal training em ${location}, focado em transformação física através de treinos personalizados. Oferecemos avaliação física completa, treinos individualizados, acompanhamento profissional e orientação nutricional básica. Nossa metodologia combina técnica, motivação e respeito aos limites individuais para garantir resultados seguros e duradouros.`,
              'Psicologia': `A ${name} é um consultório de psicologia localizado em ${location}, dedicado ao cuidado da saúde mental e bem-estar emocional. Oferecemos atendimento psicológico individual, terapia de casal, orientação familiar e grupos terapêuticos. Nossa abordagem humanizada respeita a singularidade de cada pessoa, promovendo autoconhecimento, desenvolvimento pessoal e qualidade de vida.`,
              'Restaurante': `O ${name} é um restaurante localizado em ${location}, dedicado a proporcionar experiências gastronômicas memoráveis. Oferecemos pratos autorais preparados com ingredientes frescos e selecionados, ambiente acolhedor e atendimento diferenciado. Nossa cozinha combina técnica, criatividade e paixão pela gastronomia para criar momentos especiais para cada cliente.`,
              'Turismo': `A ${name} é uma agência de turismo situada em ${location}, especializada em criar experiências de viagem autênticas e inesquecíveis. Oferecemos roteiros personalizados, passeios exclusivos, guias especializados e suporte completo durante toda a viagem. Nossa expertise local e parcerias estratégicas garantem que cada experiência seja única e conecte verdadeiramente os viajantes aos destinos.`,
              'Consultoria': `A ${name} é uma consultoria empresarial localizada em ${location}, dedicada a impulsionar o crescimento de empresas através de soluções estratégicas. Oferecemos diagnóstico empresarial, planejamento estratégico, otimização de processos e mentoria executiva. Nossa experiência comprovada e metodologia prática transformam desafios em oportunidades de crescimento sustentável.`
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
          
          // Try OpenAI generation first for site_objectives
          if (openai && await adminService.isAIEnabled()) {
            try {
              const aiConfig = await adminService.getOpenAIConfig();
              
              const objectivesAIPrompt = `Você é um consultor de estratégia digital. Defina os objetivos principais que o site deve alcançar com base em TODAS as informações fornecidas.

CONTEXTO COMPLETO DO NEGÓCIO:
- Nome da Empresa: ${company || 'Não informado'}
- Segmento: ${seg || 'Não informado'}
- Localização: ${loc || 'Não informado'}
- Tipo de Site: ${type === 'corporativo' ? 'Site Corporativo' : type === 'servicos' ? 'Site de Serviços Profissionais' : 'Site de Curso Online'}
- Resumo do Negócio: ${businessSum || 'Não fornecido'}
- Proposta de Valor: ${businessProp || 'Não fornecido'}
- Descrição Detalhada: ${businessDesc || 'Não fornecido'}

INSTRUÇÕES:
1. Analise TODOS os dados fornecidos (resumo, proposta, descrição) para criar objetivos estratégicos.
2. Escreva entre 60-100 palavras em linguagem direta, orientada a resultados.
3. SEMPRE inclua os três objetivos abaixo, nesta ordem, independentemente do negócio:
   1) Apresentar a marca como referência, destacando o que o cliente ideal leva como diferencial e essencial.
   2) Facilitar contato direto via WhatsApp para consultas e orçamentos.
   3) Demonstrar resultados através de cases e depoimentos que comprovem nossa capacidade de entregar soluções eficazes.
4. Adapte o tom ao tipo de site (corporativo, serviços, curso) e mencione o segmento ${seg} quando relevante.
5. NÃO mencione formulários de contato; o WhatsApp é o canal principal.

Retorne apenas o texto dos objetivos, sem explicações adicionais.`;

              const completion = await openai.chat.completions.create({
                model: aiConfig.model,
                messages: [
                  {
                    role: "system",
                    content: "Você é um consultor de estratégia digital especializado em definir objetivos claros e mensuráveis para websites brasileiros. Analise todas as informações do negócio e crie objetivos estratégicos que direcionam todo o desenvolvimento do site para resultados concretos."
                  },
                  {
                    role: "user",
                    content: objectivesAIPrompt
                  }
                ],
                max_tokens: 250,
                temperature: 0.7,
              });
              
              const aiObjectives = completion.choices[0]?.message?.content?.trim();
              
              if (aiObjectives) {
                await consumeCredits(req.aluno!.id, 'site_objectives', undefined, completion.usage?.total_tokens || 0, {
                  segment: seg,
                  model: aiConfig.model,
                  tokensUsed: completion.usage?.total_tokens || 0
                });
                
                return res.json({ content: aiObjectives });
              }
            } catch (aiError) {
              console.log("OpenAI generation failed for site_objectives, falling back to rule-based:", aiError);
            }
          }
          
          // Fallback determinístico: lógica universal independente do negócio
          const generateSiteObjectives = (name: string, segment: string) => {
            const refName = name || 'nossa marca';
            const refSeg = segment || 'nosso segmento';
            return `Apresentar a marca ${refName} como referência no mercado de ${refSeg}, destacando o que o cliente ideal leva como diferencial e essencial. Facilitar contato direto via WhatsApp para consultas e orçamentos. Demonstrar resultados através de cases e depoimentos que comprovem nossa capacidade de entregar soluções eficazes.`;
          };
          
          generatedContent = generateSiteObjectives(
            company || 'nossa empresa',
            seg || 'Diversos Setores'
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

          // Try OpenAI generation first for business_summary
          if (openai && await adminService.isAIEnabled()) {
            try {
              const aiConfig = await adminService.getOpenAIConfig();
              
              const summaryPrompt = `Crie um resumo profissional do negócio com base nas informações fornecidas.

INFORMAÇÕES DO NEGÓCIO:
- Nome da Empresa: ${summaryCompany || 'Não informado'}
- Segmento: ${summarySegment || 'Não informado'}
- Localização: ${summaryLocation || 'Não informado'}
- Tipo de Site: ${summarySiteType === 'corporativo' ? 'Corporativo' : summarySiteType === 'servicos' ? 'Profissional/Serviços' : 'Curso Online'}
- Input do Usuário: ${summaryUserInput || 'Não fornecido'}

INSTRUÇÕES:
1. Se o usuário forneceu input, ENRIQUEÇA e OTIMIZE esse texto mantendo a essência
2. Se NÃO forneceu input, crie um resumo profissional baseado no segmento e tipo de site
3. Escreva entre 60-100 palavras
4. Use linguagem profissional e direta
5. Foque em: o que a empresa faz, como faz, e para quem faz
6. Mencione localização se relevante
7. Adapte o tom ao tipo de site (corporativo = institucional, serviços = pessoal, curso = educacional)
8. NÃO use clichês genéricos ou frases vazias
9. Seja específico ao segmento ${summarySegment}

Retorne apenas o texto do resumo, sem explicações adicionais.`;

              const completion = await openai.chat.completions.create({
                model: aiConfig.model,
                messages: [
                  {
                    role: "system",
                    content: "Você é um consultor de negócios especializado em criar resumos empresariais concisos e impactantes para o mercado brasileiro. Analise as informações fornecidas e crie um resumo profissional que capture a essência do negócio de forma clara e persuasiva."
                  },
                  {
                    role: "user",
                    content: summaryPrompt
                  }
                ],
                max_tokens: 250,
                temperature: 0.7,
              });
              
              const aiSummary = completion.choices[0]?.message?.content?.trim();
              
              if (aiSummary) {
                await consumeCredits(req.aluno!.id, 'business_summary', undefined, completion.usage?.total_tokens || 0, {
                  segment: summarySegment,
                  model: aiConfig.model,
                  tokensUsed: completion.usage?.total_tokens || 0
                });
                
                return res.json({ content: aiSummary });
              }
            } catch (aiError) {
              console.log("OpenAI generation failed for business_summary, falling back to rule-based:", aiError);
            }
          }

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
            businessProposal: businessProp2,
            siteObjectives: siteObj,
            strategicVariables 
          } = contentContext;
          
          // Extract all 18 strategic variables
          // CORE BUSINESS (1-6)
          const whatOffer = strategicVariables?.what_i_offer || `soluções de ${segmentN}`;
          const businessSector = strategicVariables?.business_sector || segmentN || 'setor especializado';
          const competitive = strategicVariables?.competitive_differential || 'atendimento personalizado e qualidade excepcional';
          const targetAudience = strategicVariables?.target_audience || 'clientes que buscam excelência';
          const challenges = strategicVariables?.audience_challenges || 'necessidades específicas do mercado';
          const aspirations = strategicVariables?.audience_aspirations || 'alcançar seus objetivos';
          
          // BRAND IDENTITY (7-12)
          const brandVoice = strategicVariables?.brand_voice || 'profissional e acolhedor';
          const strategicObjective = strategicVariables?.strategic_objective || 'gerar resultados excepcionais';
          const philosophy = strategicVariables?.core_philosophy || 'compromisso com a excelência';
          const deliveryModel = strategicVariables?.delivery_model || 'atendimento personalizado';
          const socialProof = strategicVariables?.social_proof || 'experiência comprovada no mercado';
          const values = strategicVariables?.non_negotiable_values || 'qualidade e transparência';
          
          // MARKET POSITIONING (13-18)
          const marketContext = strategicVariables?.market_context || 'mercado competitivo atual';
          const finalPromise = strategicVariables?.final_promise || 'resultados que superam expectativas';
          const commonObjections = strategicVariables?.common_objections || 'dúvidas sobre qualidade e compromisso';
          const desiredEmotion = strategicVariables?.desired_emotion || 'confiança e segurança';
          const thirdService = strategicVariables?.third_service || '';
          const averageTicket = strategicVariables?.average_ticket || 'valores competitivos';

          // Try OpenAI generation first for content sections
          if (openai && await adminService.isAIEnabled()) {
            try {
              const aiConfig = await adminService.getOpenAIConfig();
              
              // Build prompt based on section type
              const sectionPrompts = {
                home: {
                  system: `Você é um copywriter especializado em criar seções HOME para sites profissionais brasileiros. Sua especialidade é criar conteúdo persuasivo que captura atenção imediatamente, usando técnicas de copywriting como AIDA e PAS.`,
                  user: `Crie o conteúdo da seção HOME (Hero/Principal) do site.

CONTEXTO COMPLETO DO NEGÓCIO:
- Nome: ${companyN}
- Segmento: ${segmentN}
- Tipo de Site: ${siteTypeN === 'corporativo' ? 'Site Corporativo' : siteTypeN === 'servicos' ? 'Site de Serviços Profissionais' : 'Site de Curso Online'}
- Proposta de Valor: ${businessProp2}
- Descrição: ${businessDesc2}

VARIÁVEIS ESTRATÉGICAS (18 VARIÁVEIS):
- Setor de atuação: ${businessSector}
- O que oferece: ${whatOffer}
- Diferenciais competitivos: ${competitive}
- Público-alvo: ${targetAudience}
- Desafios do público: ${challenges}
- Aspirações do público: ${aspirations}
- Tom de voz: ${brandVoice}
- Promessa final: ${finalPromise}
- Prova social: ${socialProof}
- Emoção desejada: ${desiredEmotion}
- Objeções comuns: ${commonObjections}

O QUE VOCÊ DEVE GERAR (80-120 palavras):

ESTRUTURA OBRIGATÓRIA:
1. GANCHO EMOCIONAL (15-20 palavras): Conecte com o desafio/dor do público (${challenges}) de forma direta
2. HEADLINE IMPACTANTE (20-30 palavras): Apresente ${companyN} + o diferencial competitivo (${competitive}) como solução única
3. PROMESSA DE TRANSFORMAÇÃO (25-35 palavras): Mostre como ${whatOffer} leva ${targetAudience} de ${challenges} para ${aspirations}, despertando ${desiredEmotion}
4. PROVA SOCIAL (10-15 palavras): Integre ${socialProof} naturalmente para gerar credibilidade
5. CTA DIRETO (15-20 palavras): Convite urgente e claro para WhatsApp, superando sutilmente ${commonObjections}

TÉCNICA: Use AIDA (Atenção, Interesse, Desejo, Ação)
TOM: ${brandVoice}
FOCO: ${siteTypeN === 'corporativo' ? 'Autoridade institucional e credibilidade corporativa' : siteTypeN === 'servicos' ? 'Expertise pessoal e confiabilidade do profissional' : 'Transformação urgente e oportunidade educacional'}

IMPORTANTE: Cada frase deve vender através de conexão emocional, NÃO apenas informar.

Retorne apenas o texto da seção HOME, sem títulos, marcadores ou explicações.`
                },
                sobre: {
                  system: `Você é um storyteller especializado em criar seções SOBRE para sites profissionais brasileiros. Você domina a arte de contar histórias que constroem confiança e conexão emocional.`,
                  user: `Crie o conteúdo da seção SOBRE (Sobre a Empresa/Sobre Nós) do site.

CONTEXTO COMPLETO DO NEGÓCIO:
- Nome: ${companyN}
- Segmento: ${segmentN}
- Tipo de Site: ${siteTypeN === 'corporativo' ? 'Site Corporativo' : siteTypeN === 'servicos' ? 'Site de Serviços Profissionais' : 'Site de Curso Online'}
- Descrição: ${businessDesc2}
- Proposta de Valor: ${businessProp2}

VARIÁVEIS ESTRATÉGICAS (18 VARIÁVEIS):
- Setor de atuação: ${businessSector}
- O que oferece: ${whatOffer}
- Filosofia central: ${philosophy}
- Valores inegociáveis: ${values}
- Prova social: ${socialProof}
- Promessa final: ${finalPromise}
- Contexto de mercado: ${marketContext}
- Tom de voz: ${brandVoice}
- Emoção desejada: ${desiredEmotion}

O QUE VOCÊ DEVE GERAR (100-140 palavras):

ESTRUTURA OBRIGATÓRIA:
1. PROPÓSITO E ORIGEM (30-40 palavras): Conte POR QUE ${companyN} existe. Conecte com o contexto de mercado (${marketContext}) que motivou a criação
2. FILOSOFIA EM AÇÃO (30-40 palavras): Mostre como ${philosophy} e ${values} se traduzem em ${whatOffer} concreto, não apenas palavras bonitas
3. JORNADA E CREDIBILIDADE (25-35 palavras): Integre ${socialProof} dentro da narrativa histórica, mostrando evolução e conquistas
4. DIFERENCIAL NO MERCADO (20-30 palavras): Explique o que torna ${companyN} única no contexto de ${marketContext}
5. MISSÃO EMOCIONAL (15-25 palavras): Finalize com a promessa (${finalPromise}) conectada à emoção (${desiredEmotion})

TIPO: ${siteTypeN === 'corporativo' ? 'História institucional com missão clara' : siteTypeN === 'servicos' ? 'Trajetória profissional autêntica com especialização' : 'Origem do programa com metodologia inovadora'}
TOM: ${brandVoice}

IMPORTANTE: Narrativa autêntica que constrói confiança, NÃO cronologia corporativa chata.

Retorne apenas o texto da seção SOBRE, sem títulos, marcadores ou explicações.`
                },
                'sobre-mim': {
                  system: `Você é um ghostwriter especializado em criar seções SOBRE MIM para profissionais brasileiros. Você cria narrativas pessoais autênticas que constroem autoridade e conexão.`,
                  user: `Crie o conteúdo da seção SOBRE MIM (perfil pessoal do profissional) do site.

CONTEXTO COMPLETO:
- Nome: ${companyN}
- Segmento: ${segmentN}
- Descrição: ${businessDesc2}
- Proposta: ${businessProp}

VARIÁVEIS ESTRATÉGICAS (18 VARIÁVEIS):
- Setor de atuação: ${businessSector}
- Especialização: ${whatOffer}
- Filosofia: ${philosophy}
- Valores: ${values}
- Prova social: ${socialProof}
- Objetivo estratégico: ${strategicObjective}
- Modelo de entrega: ${deliveryModel}
- Promessa: ${finalPromise}
- Tom de voz: ${brandVoice}
- Emoção desejada: ${desiredEmotion}

O QUE VOCÊ DEVE GERAR (100-140 palavras em PRIMEIRA PESSOA):

ESTRUTURA OBRIGATÓRIA:
1. HISTÓRIA PESSOAL VULNERÁVEL (25-35 palavras): Comece com o momento/experiência que levou você a se especializar em ${whatOffer}. Seja humano e autêntico
2. ESPECIALIZAÇÃO E CREDIBILIDADE (25-35 palavras): Mostre expertise em ${businessSector} através de ${socialProof}, sem arrogância
3. FILOSOFIA E METODOLOGIA (25-35 palavras): Explique como trabalha baseado em ${philosophy}, usando ${deliveryModel}. Mostre seu jeito único
4. COMPROMISSO EMOCIONAL (15-25 palavras): Conecte ${values} com ${desiredEmotion}, mostrando seu compromisso pessoal
5. PROMESSA FINAL (10-20 palavras): Finalize com sua garantia/missão pessoal (${finalPromise}) para cada cliente

ESSENCIAL: História inspiradora que constrói conexão E autoridade, não currículo frio.
TOM: ${brandVoice} (mas sempre em primeira pessoa)

IMPORTANTE: Seja vulnerável SEM perder credibilidade. Seja expert SEM ser arrogante.

Retorne apenas o texto da seção SOBRE MIM, sem títulos, marcadores ou explicações.`
                },
                servicos: {
                  system: `Você é um copywriter especializado em criar seções de SERVIÇOS para sites profissionais brasileiros. Você apresenta ofertas de forma clara, persuasiva e orientada a resultados.`,
                  user: `Crie o conteúdo da seção SERVIÇOS do site.

CONTEXTO COMPLETO DO NEGÓCIO:
- Nome: ${companyN}
- Segmento: ${segmentN}
- Tipo de Site: ${siteTypeN === 'corporativo' ? 'Site Corporativo' : siteTypeN === 'servicos' ? 'Site de Serviços Profissionais' : 'Site de Curso Online'}
- Descrição: ${businessDesc2}

VARIÁVEIS ESTRATÉGICAS (18 VARIÁVEIS):
- Setor de atuação: ${businessSector}
- O que oferece: ${whatOffer}
- Diferenciais competitivos: ${competitive}
- Modelo de entrega: ${deliveryModel}
- Prova social: ${socialProof}
- Promessa final: ${finalPromise}
- Público-alvo: ${targetAudience}
- Tom de voz: ${brandVoice}
- Serviço adicional: ${thirdService || 'N/A'}
- Ticket médio: ${averageTicket}

O QUE VOCÊ DEVE GERAR (100-130 palavras orientadas a RESULTADOS):

ESTRUTURA OBRIGATÓRIA:
1. OFERTA CLARA (20-30 palavras): Apresente ${whatOffer} focando em TRANSFORMAÇÃO, não em features. O que o cliente ALCANÇA?
2. BENEFÍCIOS TANGÍVEIS (30-40 palavras): Para ${targetAudience}, mostre como ${whatOffer} transforma ${challenges} em resultados concretos
3. METODOLOGIA DIFERENCIADA (25-35 palavras): Explique ${deliveryModel} destacando ${competitive}. Como você entrega de forma única?
4. ${thirdService ? `BÔNUS ESTRATÉGICO (15-20 palavras): Apresente ${thirdService} como valor adicional que amplifica resultados` : 'VALOR AGREGADO (15-20 palavras): Mostre o que torna esta oferta completa e diferenciada'}
5. PROVA + INVESTIMENTO (20-25 palavras): Integre ${socialProof} + comunique ${averageTicket} de forma estratégica (valor, não preço)
6. CTA DIRETO (10-15 palavras): Convite claro para WhatsApp

FOCO: ${siteTypeN === 'corporativo' ? 'Resultados empresariais mensuráveis' : siteTypeN === 'servicos' ? 'Transformação personalizada e especializada' : 'Evolução educacional acelerada'}
TOM: ${brandVoice}

IMPORTANTE: Venda RESULTADOS e BENEFÍCIOS, NÃO apenas lista de serviços.

Retorne apenas o texto da seção SERVIÇOS, sem títulos, marcadores ou explicações.`
                },
                portfolio: {
                  system: `Você é um copywriter especializado em criar seções de PORTFOLIO/CASOS para sites profissionais brasileiros. Você apresenta trabalhos realizados de forma persuasiva e orientada a resultados.`,
                  user: `Crie o conteúdo introdutório da seção PORTFOLIO/TRABALHOS REALIZADOS do site.

CONTEXTO COMPLETO:
- Nome: ${companyN}
- Segmento: ${segmentN}
- Tipo de Site: ${siteTypeN === 'corporativo' ? 'Site Corporativo' : siteTypeN === 'servicos' ? 'Site de Serviços Profissionais' : 'Site de Curso Online'}

VARIÁVEIS ESTRATÉGICAS (18 VARIÁVEIS):
- Setor de atuação: ${businessSector}
- O que oferece: ${whatOffer}
- Diferenciais: ${competitive}
- Modelo de entrega: ${deliveryModel}
- Prova social: ${socialProof}
- Promessa final: ${finalPromise}
- Tom de voz: ${brandVoice}
- Emoção desejada: ${desiredEmotion}

O QUE VOCÊ DEVE GERAR (70-100 palavras que criam EXPECTATIVA):

ESTRUTURA OBRIGATÓRIA:
1. GANCHO DE RESULTADOS (20-25 palavras): Comece destacando RESULTADOS e TRANSFORMAÇÕES alcançadas, não "veja nossos trabalhos"
2. DIFERENCIAL EM AÇÃO (20-30 palavras): Mostre como ${competitive} se manifesta nos projetos através de ${deliveryModel}
3. PROVA SOCIAL CONTEXTUALIZADA (15-25 palavras): Integre ${socialProof} mostrando impacto real e ${desiredEmotion} gerada
4. PROMESSA ANTECIPADA (15-20 palavras): Finalize criando expectativa - cada trabalho demonstra ${finalPromise}

TIPO: ${siteTypeN === 'corporativo' ? 'Demonstração de expertise institucional através de projetos' : siteTypeN === 'servicos' ? 'Portfólio que comprova experiência e resultados' : 'Casos de transformação real de alunos'}
TOM: ${brandVoice}

IMPORTANTE: Crie DESEJO de ver os trabalhos focando em RESULTADOS, não em descrição técnica.

Retorne apenas o texto introdutório do PORTFOLIO, sem títulos, marcadores ou explicações.`
                },
                depoimentos: {
                  system: `Você é um copywriter especializado em criar seções de DEPOIMENTOS para sites profissionais brasileiros. Você cria introduções persuasivas que valorizam a prova social.`,
                  user: `Crie o conteúdo introdutório da seção DEPOIMENTOS do site.

CONTEXTO COMPLETO:
- Nome: ${companyN}
- Segmento: ${segmentN}
- Tipo de Site: ${siteTypeN === 'corporativo' ? 'Site Corporativo' : siteTypeN === 'servicos' ? 'Site de Serviços Profissionais' : 'Site de Curso Online'}

VARIÁVEIS ESTRATÉGICAS (18 VARIÁVEIS):
- Setor de atuação: ${businessSector}
- Diferenciais: ${competitive}
- Valores: ${values}
- Prova social: ${socialProof}
- Promessa final: ${finalPromise}
- Público-alvo: ${targetAudience}
- Tom de voz: ${brandVoice}
- Emoção desejada: ${desiredEmotion}

O QUE VOCÊ DEVE GERAR (50-80 palavras que VALORIZAM a voz do cliente):

ESTRUTURA OBRIGATÓRIA:
1. VALIDAÇÃO INICIAL (15-25 palavras): Posicione depoimentos como PROVA REAL, não propaganda. Mostre que ${targetAudience} real alcançou ${finalPromise}
2. DIFERENCIAIS VALIDADOS (15-25 palavras): Mencione que clientes destacam especificamente ${competitive} e ${values}
3. CONVITE À IDENTIFICAÇÃO (15-25 palavras): Conecte ${desiredEmotion} - "veja como outros como você conquistaram..." criando identificação
4. ANTECIPAÇÃO (5-10 palavras): Convite curto para ler as histórias reais

TIPO: ${siteTypeN === 'corporativo' ? 'Validação institucional através de cases empresariais' : siteTypeN === 'servicos' ? 'Prova de satisfação e resultados de clientes' : 'Transformações reais e inspiradoras de alunos'}
TOM: ${brandVoice}

IMPORTANTE: Valorize a VOZ DO CLIENTE, não auto-promoção disfarçada.

Retorne apenas o texto introdutório dos DEPOIMENTOS, sem títulos, marcadores ou explicações.`
                },
                contato: {
                  system: `Você é um copywriter especializado em criar seções de CONTATO para sites profissionais brasileiros. Você cria CTAs persuasivos que maximizam conversões via WhatsApp.`,
                  user: `Crie o conteúdo da seção CONTATO do site.

CONTEXTO COMPLETO:
- Nome: ${companyN}
- Segmento: ${segmentN}
- Tipo de Site: ${siteTypeN === 'corporativo' ? 'Site Corporativo' : siteTypeN === 'servicos' ? 'Site de Serviços Profissionais' : 'Site de Curso Online'}

VARIÁVEIS ESTRATÉGICAS (18 VARIÁVEIS):
- Setor de atuação: ${businessSector}
- O que oferece: ${whatOffer}
- Prova social: ${socialProof}
- Promessa final: ${finalPromise}
- Objetivo estratégico: ${strategicObjective}
- Tom de voz: ${brandVoice}
- Emoção desejada: ${desiredEmotion}
- Objeções comuns: ${commonObjections}

O QUE VOCÊ DEVE GERAR (50-80 palavras ULTRA-PERSUASIVAS):

ESTRUTURA OBRIGATÓRIA:
1. GANCHO URGENTE (10-15 palavras): ${siteTypeN === 'corporativo' ? 'Convite direto para consulta/orçamento' : siteTypeN === 'servicos' ? 'Convite para conversa personalizada imediata' : 'Chamada para matrícula/esclarecimento agora'}. Crie urgência sutil
2. SUPERAÇÃO DE OBJEÇÃO (15-25 palavras): Antecipe e dissolva ${commonObjections} de forma natural - "Muitos hesitam por [OBJEÇÃO], mas garantimos [SOLUÇÃO]"
3. REFORÇO EMOCIONAL (15-20 palavras): Conecte ${desiredEmotion} com ${finalPromise} - mostre o que acontece APÓS o contato
4. CTA ZERO FRICÇÃO (10-15 palavras): Instrução clara, urgente e específica para WhatsApp. Remova TODA fricção

ESSENCIAL: Cada palavra deve REDUZIR resistência e AUMENTAR desejo de ação imediata.
TOM: ${brandVoice} (mas com urgência)

IMPORTANTE: CTA que converte através de segurança emocional + urgência, NÃO pressão agressiva.

Retorne apenas o texto da seção CONTATO, sem títulos, marcadores ou explicações.`
                },
                diferenciais: {
                  system: `Você é um copywriter especializado em criar seções de DIFERENCIAIS para sites profissionais brasileiros. Você destaca pontos únicos de forma persuasiva e credível.`,
                  user: `Crie o conteúdo da seção DIFERENCIAIS do site.

CONTEXTO COMPLETO:
- Nome: ${companyN}
- Segmento: ${segmentN}
- Tipo de Site: ${siteTypeN === 'corporativo' ? 'Site Corporativo' : siteTypeN === 'servicos' ? 'Site de Serviços Profissionais' : 'Site de Curso Online'}

VARIÁVEIS ESTRATÉGICAS (18 VARIÁVEIS):
- Setor de atuação: ${businessSector}
- Diferenciais competitivos: ${competitive}
- O que oferece: ${whatOffer}
- Valores inegociáveis: ${values}
- Prova social: ${socialProof}
- Promessa final: ${finalPromise}
- Filosofia: ${philosophy}
- Tom de voz: ${brandVoice}
- Objeções comuns: ${commonObjections}
- Emoção desejada: ${desiredEmotion}

O QUE VOCÊ DEVE GERAR (90-120 palavras focadas em DIFERENCIAÇÃO REAL):

ESTRUTURA OBRIGATÓRIA:
1. ABERTURA IMPACTANTE (15-20 palavras): "O que nos torna únicos no setor de ${businessSector}:" - estabeleça diferenciação clara
2. DIFERENCIAIS TANGÍVEIS (30-40 palavras): Liste 3-4 diferenciais CONCRETOS de ${competitive}. Use estrutura "Enquanto outros [COMUM], nós [DIFERENCIAL]"
3. VALORES EM AÇÃO (20-30 palavras): Mostre como ${values} e ${philosophy} se traduzem em vantagens reais para o cliente
4. SUPERAÇÃO DE OBJEÇÕES (15-25 palavras): Dissolva ${commonObjections} mostrando como seus diferenciais eliminam essas preocupações
5. PROVA + PROMESSA (15-25 palavras): Valide com ${socialProof} e finalize com ${finalPromise}, conectando ${desiredEmotion}

FOCO: ${siteTypeN === 'corporativo' ? 'Credibilidade institucional e expertise comprovada' : siteTypeN === 'servicos' ? 'Especialização única e atendimento personalizado' : 'Metodologia exclusiva e resultados acelerados'}
TOM: ${brandVoice}

IMPORTANTE: Diferenciais REAIS que justificam escolha, NÃO claims vazios.

Retorne apenas o texto da seção DIFERENCIAIS, sem títulos, marcadores ou explicações.`
                },
                
                // ===== SEÇÕES ESPECÍFICAS PARA CURSO ONLINE =====
                problema: {
                  system: `Você é um copywriter especializado em landing pages para cursos online. Você domina a técnica de agitar a DOR para criar urgência e conexão emocional.`,
                  user: `Crie o conteúdo da seção PROBLEMA (agitação da dor) para a landing page do curso.

CONTEXTO COMPLETO DO CURSO:
- Nome: ${companyN}
- Segmento: ${segmentN}
- Descrição: ${businessDesc2}
- Proposta de Valor: ${businessProp2}

VARIÁVEIS ESTRATÉGICAS:
- Público-alvo: ${targetAudience}
- Desafios/Dores: ${challenges}
- Aspirações: ${aspirations}
- Objeções comuns: ${commonObjections}
- Emoção desejada: ${desiredEmotion}
- Tom de voz: ${brandVoice}

O QUE VOCÊ DEVE GERAR (80-110 palavras de AGITAÇÃO DA DOR):

ESTRUTURA OBRIGATÓRIA:
1. IDENTIFICAÇÃO DA DOR (20-30 palavras): Conecte diretamente com ${challenges} que ${targetAudience} enfrenta AGORA
2. AMPLIFICAÇÃO (25-35 palavras): Mostre as CONSEQUÊNCIAS de continuar com o problema. Crie urgência emocional
3. FRUSTRAÇÃO COMUM (20-25 palavras): Mencione tentativas anteriores que falharam, conectando com ${commonObjections}
4. GANCHO PARA SOLUÇÃO (15-20 palavras): "E se existisse uma forma de..." - transição para esperança

TÉCNICA: PAS (Problem, Agitate, Solve) - foco no P e A
TOM: ${brandVoice} (mas com empatia e urgência)

IMPORTANTE: Agite a dor SEM desespero, crie identificação SEM manipulação.

Retorne apenas o texto da seção PROBLEMA, sem títulos, marcadores ou explicações.`
                },
                solucao: {
                  system: `Você é um copywriter especializado em landing pages para cursos online. Você apresenta soluções de forma clara, empoderadora e inspiradora.`,
                  user: `Crie o conteúdo da seção SOLUÇÃO (apresentação do curso) para a landing page.

CONTEXTO COMPLETO DO CURSO:
- Nome: ${companyN}
- Segmento: ${segmentN}
- O que oferece: ${whatOffer}
- Proposta de Valor: ${businessProp2}

VARIÁVEIS ESTRATÉGICAS:
- Diferenciais: ${competitive}
- Metodologia: ${deliveryModel}
- Promessa final: ${finalPromise}
- Prova social: ${socialProof}
- Emoção desejada: ${desiredEmotion}
- Tom de voz: ${brandVoice}

O QUE VOCÊ DEVE GERAR (90-120 palavras de APRESENTAÇÃO DA SOLUÇÃO):

ESTRUTURA OBRIGATÓRIA:
1. APRESENTAÇÃO IMPACTANTE (20-30 palavras): Introduza ${whatOffer} como A solução definitiva. Use ${desiredEmotion} como gancho
2. METODOLOGIA EXCLUSIVA (30-40 palavras): Explique ${deliveryModel} destacando ${competitive} - mostre POR QUE funciona
3. PROMESSA DE TRANSFORMAÇÃO (25-35 palavras): Conecte curso com ${finalPromise}, mostrando o "antes vs depois"
4. VALIDAÇÃO (15-20 palavras): Integre ${socialProof} como prova de que funciona

TÉCNICA: PAS (Problem, Agitate, Solve) - foco no S
TOM: ${brandVoice}

IMPORTANTE: Apresente solução com CLAREZA e EMPODERAMENTO, não promessas vazias.

Retorne apenas o texto da seção SOLUÇÃO, sem títulos, marcadores ou explicações.`
                },
                beneficios: {
                  system: `Você é um copywriter especializado em landing pages para cursos online. Você lista benefícios de forma tangível, específica e inspiradora.`,
                  user: `Crie o conteúdo da seção BENEFÍCIOS (o que o aluno vai conquistar) para a landing page.

CONTEXTO COMPLETO DO CURSO:
- Nome: ${companyN}
- O que oferece: ${whatOffer}
- Público-alvo: ${targetAudience}

VARIÁVEIS ESTRATÉGICAS:
- Aspirações do público: ${aspirations}
- Promessa final: ${finalPromise}
- Diferenciais: ${competitive}
- Emoção desejada: ${desiredEmotion}
- Tom de voz: ${brandVoice}

O QUE VOCÊ DEVE GERAR (80-110 palavras focadas em TRANSFORMAÇÃO):

ESTRUTURA OBRIGATÓRIA:
1. INTRODUÇÃO (15-20 palavras): "Ao concluir ${companyN}, você vai..." - crie expectativa
2. BENEFÍCIOS TANGÍVEIS (40-50 palavras): Liste 4-5 benefícios CONCRETOS conectados a ${aspirations}. Use formato "Você vai [AÇÃO] para [RESULTADO]"
3. IMPACTO EMOCIONAL (15-25 palavras): Mostre como ${desiredEmotion} se manifesta na vida real após o curso
4. DIFERENCIAL (10-15 palavras): Finalize com o que SÓ este curso entrega (${competitive})

FOCO: Benefícios = RESULTADOS na vida do aluno, não conteúdo do curso
TOM: ${brandVoice}

IMPORTANTE: Benefícios TANGÍVEIS e ESPECÍFICOS, não genéricos.

Retorne apenas o texto da seção BENEFÍCIOS, sem títulos, marcadores ou explicações.`
                },
                conteudo: {
                  system: `Você é um copywriter especializado em landing pages para cursos online. Você apresenta conteúdo programático de forma envolvente e orientada a valor.`,
                  user: `Crie o conteúdo da seção CONTEÚDO PROGRAMÁTICO (o que será ensinado) para a landing page.

CONTEXTO COMPLETO DO CURSO:
- Nome: ${companyN}
- O que oferece: ${whatOffer}
- Metodologia: ${deliveryModel}

VARIÁVEIS ESTRATÉGICAS:
- Diferenciais: ${competitive}
- Promessa final: ${finalPromise}
- Tom de voz: ${brandVoice}

O QUE VOCÊ DEVE GERAR (90-120 palavras sobre O QUE SERÁ ENSINADO):

ESTRUTURA OBRIGATÓRIA:
1. INTRODUÇÃO ESTRATÉGICA (20-25 palavras): Posicione o conteúdo como JORNADA de transformação, não lista de aulas
2. ESTRUTURA DO CURSO (40-50 palavras): Apresente a metodologia ${deliveryModel} mostrando a progressão lógica. Mencione ${whatOffer} de forma estruturada
3. DIFERENCIAIS PEDAGÓGICOS (20-30 palavras): Destaque ${competitive} aplicado ao aprendizado - o que torna ESTE curso diferente
4. RESULTADO FINAL (10-15 palavras): Conecte conteúdo com ${finalPromise}

FOCO: Conteúdo como CAMINHO para transformação, não currículo acadêmico
TOM: ${brandVoice}

IMPORTANTE: Mostre VALOR do conteúdo, não apenas tópicos.

Retorne apenas o texto da seção CONTEÚDO, sem títulos, marcadores ou explicações.`
                },
                instrutor: {
                  system: `Você é um ghostwriter especializado em criar seções de INSTRUTOR para landing pages de cursos. Você constrói autoridade e conexão emocional.`,
                  user: `Crie o conteúdo da seção INSTRUTOR (quem ensina) para a landing page do curso.

CONTEXTO COMPLETO:
- Nome do instrutor/curso: ${companyN}
- Segmento: ${segmentN}
- O que ensina: ${whatOffer}

VARIÁVEIS ESTRATÉGICAS:
- Prova social: ${socialProof}
- Filosofia: ${philosophy}
- Valores: ${values}
- Promessa final: ${finalPromise}
- Tom de voz: ${brandVoice}

O QUE VOCÊ DEVE GERAR (90-120 palavras em PRIMEIRA PESSOA):

ESTRUTURA OBRIGATÓRIA:
1. APRESENTAÇÃO AUTÊNTICA (20-30 palavras): "Sou [NOME]..." - história pessoal que conecta com a missão do curso
2. CREDIBILIDADE (25-35 palavras): Estabeleça autoridade através de ${socialProof} SEM arrogância. Mostre especialização em ${whatOffer}
3. FILOSOFIA DE ENSINO (25-30 palavras): Explique como ensina baseado em ${philosophy} e ${values}. Mostre seu jeito único
4. COMPROMISSO PESSOAL (20-25 palavras): Finalize com promessa pessoal (${finalPromise}) para cada aluno

ESSENCIAL: Autoridade + vulnerabilidade = conexão real
TOM: ${brandVoice} (primeira pessoa)

IMPORTANTE: Construa CONFIANÇA através de autenticidade, não ego.

Retorne apenas o texto da seção INSTRUTOR, sem títulos, marcadores ou explicações.`
                },
                oferta: {
                  system: `Você é um copywriter especializado em landing pages para cursos online. Você cria seções de OFERTA irresistíveis com urgência e valor.`,
                  user: `Crie o conteúdo da seção OFERTA (call-to-action final) para a landing page do curso.

CONTEXTO COMPLETO DO CURSO:
- Nome: ${companyN}
- O que oferece: ${whatOffer}
- Ticket médio: ${averageTicket}

VARIÁVEIS ESTRATÉGICAS:
- Promessa final: ${finalPromise}
- Objeções comuns: ${commonObjections}
- Prova social: ${socialProof}
- Emoção desejada: ${desiredEmotion}
- Tom de voz: ${brandVoice}

O QUE VOCÊ DEVE GERAR (70-100 palavras de CTA FINAL):

ESTRUTURA OBRIGATÓRIA:
1. RECAPITULAÇÃO DE VALOR (15-25 palavras): Resuma a transformação (${finalPromise}) que o aluno vai conquistar
2. OFERTA CLARA (20-30 palavras): Apresente ${averageTicket} comunicando VALOR, não preço. Mencione bônus/garantias se houver
3. SUPERAÇÃO FINAL DE OBJEÇÕES (15-25 palavras): Dissolva ${commonObjections} com garantias e ${socialProof}
4. CTA URGENTE (15-25 palavras): Convite claro para WhatsApp/matrícula com urgência sutil. Conecte com ${desiredEmotion}

TÉCNICA: Valor > Preço. Urgência > Pressão.
TOM: ${brandVoice} (mas com urgência)

IMPORTANTE: Oferta IRRESISTÍVEL através de valor claro, não desconto desesperado.

Retorne apenas o texto da seção OFERTA, sem títulos, marcadores ou explicações.`
                }
              };

              const sectionPrompt = sectionPrompts[sectionKey as keyof typeof sectionPrompts] || sectionPrompts.home;
              
              const completion = await openai.chat.completions.create({
                model: aiConfig.model,
                messages: [
                  {
                    role: "system",
                    content: sectionPrompt.system
                  },
                  {
                    role: "user",
                    content: sectionPrompt.user
                  }
                ],
                max_tokens: 400,
                temperature: 0.8,
              });
              
              const aiContent = completion.choices[0]?.message?.content?.trim();
              
              if (aiContent) {
                await consumeCredits(req.aluno!.id, 'content_section', undefined, completion.usage?.total_tokens || 0, {
                  section: sectionKey,
                  segment: segmentN,
                  siteType: siteTypeN,
                  model: aiConfig.model,
                  tokensUsed: completion.usage?.total_tokens || 0
                });
                
                return res.json({ content: aiContent });
              }
            } catch (aiError) {
              console.log(`OpenAI generation failed for content_section (${sectionKey}), falling back to template:`, aiError);
            }
          }

          // Fallback to template-based generation
          const generateSectionContentFallback = (section: string, company: string, segment: string, siteType: string) => {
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
              'sobre-mim': {
                corporativo: `Minha trajetória profissional é baseada em ${philosophy}. Especialização: ${whatOffer}. ${socialProof}. Trabalho com ${values} e foco em ${finalPromise}.`,
                servicos: `Minha história começou com a missão de ${strategicObjective}. Especialização: ${whatOffer}. ${socialProof}. Meu compromisso: ${values} em cada atendimento. Metodologia: ${deliveryModel}.`,
                curso_online: `Sou ${company}, especialista em ${whatOffer}. ${socialProof}. Criei este programa baseado em ${philosophy}, com o objetivo de ${finalPromise} para cada aluno.`
              },
              servicos: {
                corporativo: `Nossos Serviços: ${whatOffer}. Metodologia: ${deliveryModel} com ${competitive}. ${socialProof}. Entre em contato via WhatsApp.`,
                servicos: `Serviços: ${whatOffer} com ${competitive}. Metodologia: ${deliveryModel} personalizado. ${socialProof}. Vamos conversar no WhatsApp!`,
                curso_online: `Programa: ${whatOffer} com metodologia prática. Diferenciais: ${competitive}. ${socialProof}. Matricule-se via WhatsApp!`
              },
              portfolio: {
                corporativo: `Nosso Portfólio: Projetos em ${whatOffer} que demonstram ${competitive}. ${socialProof}. Cada projeto é desenvolvido com ${deliveryModel} para garantir ${finalPromise}.`,
                servicos: `Trabalhos Realizados: Experiência em ${whatOffer}. Diferenciais: ${competitive}. Metodologia: ${deliveryModel}. ${socialProof}. Resultados: ${finalPromise}.`,
                curso_online: `Casos de Sucesso: Alunos que conquistaram ${finalPromise} através do programa ${whatOffer}. ${socialProof}. Metodologia: ${competitive}.`
              },
              depoimentos: {
                corporativo: `"${socialProof}" - Nossos clientes destacam ${competitive} e ${values}. Resultados: ${finalPromise}.`,
                servicos: `Depoimento de Cliente: "Profissional especializado em ${whatOffer}. ${competitive}. ${socialProof}. Recomendo totalmente!"`,
                curso_online: `Depoimento de Aluno: "O programa ${whatOffer} transformou minha carreira. ${competitive}. ${socialProof}. Alcancei ${finalPromise}!"`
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
              },
              
              // ===== SEÇÕES ESPECÍFICAS PARA CURSO ONLINE =====
              problema: {
                corporativo: `Desafios: ${challenges}. Muitas empresas enfrentam ${commonObjections}. E se existisse uma solução?`,
                servicos: `Você está enfrentando ${challenges}? ${commonObjections} é comum. Existe uma forma melhor!`,
                curso_online: `Você está lutando com ${challenges}? Já tentou de tudo mas continua enfrentando ${commonObjections}? E se existisse um caminho diferente para alcançar ${aspirations}?`
              },
              solucao: {
                corporativo: `Solução: ${whatOffer} com ${competitive}. Nossa metodologia: ${deliveryModel}. ${socialProof}. Resultado: ${finalPromise}.`,
                servicos: `A solução: ${whatOffer} através de ${deliveryModel}. Diferenciais: ${competitive}. ${socialProof}. Promessa: ${finalPromise}.`,
                curso_online: `Apresentamos ${whatOffer} - a solução definitiva para ${desiredEmotion}. Metodologia exclusiva: ${deliveryModel} com ${competitive}. ${socialProof}. Transformação garantida: ${finalPromise}.`
              },
              beneficios: {
                corporativo: `Benefícios: Alcançar ${aspirations}, superar ${challenges}. Com ${competitive}, você conquista ${finalPromise}.`,
                servicos: `O que você conquista: ${aspirations}. Supere ${challenges}. Diferencial: ${competitive}. Resultado: ${finalPromise}.`,
                curso_online: `Ao concluir ${company}, você vai: conquistar ${aspirations}, superar ${challenges}, dominar ${whatOffer}. Sentir ${desiredEmotion} através de ${competitive}. Resultado final: ${finalPromise}.`
              },
              conteudo: {
                corporativo: `Conteúdo: ${whatOffer} estruturado com ${deliveryModel}. Diferenciais: ${competitive}. Objetivo: ${finalPromise}.`,
                servicos: `O que você aprende: ${whatOffer} através de ${deliveryModel}. Metodologia diferenciada: ${competitive}. Meta: ${finalPromise}.`,
                curso_online: `Jornada de transformação em ${whatOffer}. Metodologia: ${deliveryModel} com estrutura progressiva. Diferenciais pedagógicos: ${competitive}. Ao final: ${finalPromise}.`
              },
              instrutor: {
                corporativo: `Equipe especializada em ${whatOffer}. ${socialProof}. Trabalhamos com ${philosophy} e ${values}. Compromisso: ${finalPromise}.`,
                servicos: `Sou especialista em ${whatOffer}. ${socialProof}. Minha filosofia: ${philosophy} com ${values}. Minha promessa: ${finalPromise} para cada cliente.`,
                curso_online: `Sou ${company}, especialista em ${whatOffer}. ${socialProof}. Ensino baseado em ${philosophy} e ${values}. Meu compromisso: ${finalPromise} para cada aluno.`
              },
              oferta: {
                corporativo: `Pronto para ${finalPromise}? ${socialProof}. Superamos ${commonObjections}. Entre em contato via WhatsApp agora!`,
                servicos: `Conquiste ${finalPromise}! ${socialProof}. Muitos hesitam por ${commonObjections}, mas garantimos resultados. Vamos conversar no WhatsApp!`,
                curso_online: `Conquiste ${finalPromise} através de ${whatOffer}. Investimento: ${averageTicket}. ${socialProof}. Superamos ${commonObjections} com garantia total. Matricule-se agora via WhatsApp e sinta ${desiredEmotion}!`
              }
            };
            
            const sectionTemplates = templates[section as keyof typeof templates];
            return sectionTemplates?.[siteType as 'corporativo' | 'servicos' | 'curso_online'] || 
                   `Conteúdo personalizado da ${company} sobre ${segment}. Entre em contato via WhatsApp e saiba mais sobre nossos serviços especializados.`;
          };
          
          generatedContent = generateSectionContentFallback(sectionKey, companyN || 'nossa empresa', segmentN || 'nossos serviços', siteTypeN || 'corporativo');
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

      // Use o ID do usuário como modificador para registrar quem alterou a configuração
      await adminService.updateSetting(key, value, req.aluno!.id);
      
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
