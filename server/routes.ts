import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertProjectSchema, 
  insertBriefingSchema, 
  insertContentSectionSchema,
  insertTemplateSchema,
  insertPromptSchema 
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Project routes
  app.get('/api/projects', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const projects = await storage.getUserProjects(userId);
      res.json(projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.post('/api/projects', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const projectData = insertProjectSchema.parse({ ...req.body, userId });
      const project = await storage.createProject(projectData);
      res.json(project);
    } catch (error) {
      console.error("Error creating project:", error);
      res.status(400).json({ message: "Failed to create project" });
    }
  });

  app.get('/api/projects/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const projectId = parseInt(req.params.id);
      const project = await storage.getProject(projectId, userId);
      
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      res.json(project);
    } catch (error) {
      console.error("Error fetching project:", error);
      res.status(500).json({ message: "Failed to fetch project" });
    }
  });

  app.patch('/api/projects/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const projectId = parseInt(req.params.id);
      const project = await storage.updateProject(projectId, userId, req.body);
      
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      res.json(project);
    } catch (error) {
      console.error("Error updating project:", error);
      res.status(500).json({ message: "Failed to update project" });
    }
  });

  app.delete('/api/projects/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const projectId = parseInt(req.params.id);
      const deleted = await storage.deleteProject(projectId, userId);
      
      if (!deleted) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      res.json({ message: "Project deleted successfully" });
    } catch (error) {
      console.error("Error deleting project:", error);
      res.status(500).json({ message: "Failed to delete project" });
    }
  });

  // Briefing routes
  app.get('/api/projects/:id/briefing', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const projectId = parseInt(req.params.id);
      
      // Verify project ownership
      const project = await storage.getProject(projectId, userId);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      const briefing = await storage.getBriefing(projectId);
      res.json(briefing);
    } catch (error) {
      console.error("Error fetching briefing:", error);
      res.status(500).json({ message: "Failed to fetch briefing" });
    }
  });

  app.post('/api/projects/:id/briefing', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const projectId = parseInt(req.params.id);
      
      // Verify project ownership
      const project = await storage.getProject(projectId, userId);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      const briefingData = insertBriefingSchema.parse({ ...req.body, projectId });
      const briefing = await storage.upsertBriefing(briefingData);
      
      // Update project status if moving to next step
      if (project.currentStep === 1) {
        await storage.updateProject(projectId, userId, { 
          currentStep: 2, 
          status: 'conteudo' 
        });
      }
      
      res.json(briefing);
    } catch (error) {
      console.error("Error saving briefing:", error);
      res.status(400).json({ message: "Failed to save briefing" });
    }
  });

  // Content sections routes
  app.get('/api/projects/:id/content', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const projectId = parseInt(req.params.id);
      
      // Verify project ownership
      const project = await storage.getProject(projectId, userId);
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

  app.post('/api/projects/:id/content', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const projectId = parseInt(req.params.id);
      
      // Verify project ownership
      const project = await storage.getProject(projectId, userId);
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
  app.get('/api/projects/:id/template', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const projectId = parseInt(req.params.id);
      
      // Verify project ownership
      const project = await storage.getProject(projectId, userId);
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

  app.post('/api/projects/:id/template', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const projectId = parseInt(req.params.id);
      
      // Verify project ownership
      const project = await storage.getProject(projectId, userId);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      const templateData = insertTemplateSchema.parse({ ...req.body, projectId });
      const template = await storage.upsertTemplate(templateData);
      
      // Update project status if moving to next step
      if (project.currentStep === 3) {
        await storage.updateProject(projectId, userId, { 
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
  app.get('/api/projects/:id/prompt', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const projectId = parseInt(req.params.id);
      
      // Verify project ownership
      const project = await storage.getProject(projectId, userId);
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

  app.post('/api/projects/:id/prompt', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const projectId = parseInt(req.params.id);
      
      // Verify project ownership
      const project = await storage.getProject(projectId, userId);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      const promptData = insertPromptSchema.parse({ ...req.body, projectId });
      const prompt = await storage.upsertPrompt(promptData);
      
      // Update project to completed
      await storage.updateProject(projectId, userId, { 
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
  app.post('/api/ai/generate', isAuthenticated, async (req: any, res) => {
    try {
      const { type, context } = req.body;
      
      // Simulate AI processing time
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      let generatedContent = '';
      
      switch (type) {
        case 'business_description':
          generatedContent = 'Empresa especializada em oferecer soluções de qualidade para seus clientes, com atendimento personalizado e foco na excelência. Nossa equipe experiente trabalha com dedicação para superar expectativas e entregar resultados excepcionais.';
          break;
        case 'site_objectives':
          generatedContent = 'Gerar leads qualificados, aumentar a credibilidade da empresa no mercado, apresentar os serviços de forma profissional e facilitar o contato com potenciais clientes através de uma presença digital forte e confiável.';
          break;
        case 'briefing':
          generatedContent = {
            siteObjective: 'Gerar leads qualificados e aumentar a visibilidade da marca no mercado digital.',
            targetAudience: 'Empresas de médio porte e profissionais que buscam soluções de qualidade.',
            differentials: 'Atendimento personalizado, experiência consolidada no mercado e soluções inovadoras.',
            preferredColors: 'Azul corporativo, branco e cinza',
            visualStyle: 'Moderno, profissional e clean',
            features: 'Formulário de contato, integração WhatsApp, galeria de serviços',
            references: 'Sites corporativos modernos com design limpo e funcional'
          };
          break;
        case 'content_section':
          const sectionTemplates = {
            home: 'Bem-vindos à nossa empresa! Oferecemos soluções inovadoras e personalizadas para atender às suas necessidades. Nossa equipe experiente está pronta para transformar suas ideias em realidade.',
            sobre: 'Somos uma empresa comprometida com a excelência e a inovação. Com anos de experiência no mercado, desenvolvemos soluções que fazem a diferença na vida dos nossos clientes.',
            servicos: 'Nossos serviços são desenvolvidos com foco na qualidade e na satisfação do cliente. Oferecemos soluções completas e personalizadas para cada necessidade específica.',
            contato: 'Entre em contato conosco e descubra como podemos ajudar seu negócio a crescer. Nossa equipe está pronta para atender você com excelência e agilidade.'
          };
          generatedContent = sectionTemplates[context?.sectionKey] || 'Conteúdo gerado pela IA baseado no contexto fornecido.';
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
