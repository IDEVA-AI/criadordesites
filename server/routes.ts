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

  // Strategic Variables Generation endpoint
  app.post('/api/projects/:id/generate-strategic-variables', authMiddleware, async (req, res) => {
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
            final_promise: 'Transformar a relação entre tutores e pets através de cuidados veterinários de excelência'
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
            final_promise: 'Transformar desafios empresariais em oportunidades através da tecnologia'
          }
        };
        
        // Get base variables for segment or use generic ones
        const baseVars = segmentVariables[segment] || {
          what_i_offer: `Serviços especializados de ${segment.toLowerCase()} em ${location}`,
          business_sector: segment,
          competitive_differential: 'Atendimento personalizado e foco em resultados',
          target_audience: 'Clientes que buscam qualidade e profissionalismo',
          audience_challenges: 'Dificuldade em encontrar serviços de qualidade e confiança no mercado',
          audience_aspirations: 'Alcançar seus objetivos com suporte especializado e resultados garantidos',
          brand_voice: 'Profissional, confiável e focado em resultados',
          strategic_objective: `Ser referência em ${segment.toLowerCase()} na região`,
          core_philosophy: 'Qualidade e relacionamento duradouro são fundamentais para o sucesso',
          delivery_model: 'Atendimento personalizado com acompanhamento próximo do cliente',
          social_proof: 'Experiência no mercado e casos de sucesso comprovados',
          non_negotiable_values: 'Nunca comprometemos a qualidade por questões comerciais',
          market_context: `Crescimento da demanda por serviços especializados em ${segment.toLowerCase()}`,
          final_promise: 'Transformar necessidades em soluções eficazes e duradouras'
        };
        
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
      
      // Update briefing with strategic variables
      const briefing = await storage.getBriefing(projectId);
      const briefingData = {
        projectId,
        ...briefing,
        strategicVariables
      };
      
      await storage.upsertBriefing(briefingData);
      
      res.json({ strategicVariables });
    } catch (error) {
      console.error("Error generating strategic variables:", error);
      res.status(500).json({ message: "Falha ao gerar variáveis estratégicas" });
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
              'Marketing e Publicidade': {
                publicoAlvo: 'empresas e marcas',
                problemaComum: 'dificuldades para alcançar o público-alvo e gerar resultados',
                solucaoOfertada: 'criar estratégias de marketing digital personalizadas',
                beneficioEntregue: 'aumentar visibilidade e gerar mais vendas',
                objecaoEvitada: 'desperdiçar investimento em campanhas ineficazes'
              },
              'Arquitetura e Design': {
                publicoAlvo: 'proprietários e empresas',
                problemaComum: 'desafios para criar espaços funcionais e esteticamente agradáveis',
                solucaoOfertada: 'desenvolver projetos arquitetônicos e de design personalizados',
                beneficioEntregue: 'transformar ambientes em espaços únicos e funcionais',
                objecaoEvitada: 'lidar com projetos que não atendem às expectativas ou necessidades'
              }
            };

            const mapping = segmentMappings[segment] || {
              publicoAlvo: 'clientes',
              problemaComum: 'necessidades não atendidas no mercado',
              solucaoOfertada: 'fornecer soluções personalizadas',
              beneficioEntregue: 'alcançar seus objetivos',
              objecaoEvitada: 'se preocupar com resultados insatisfatórios'
            };

            // If businessSummary contains specific information, try to adapt the mapping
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
