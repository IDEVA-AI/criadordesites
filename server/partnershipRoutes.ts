import type { Express } from "express";
import { partnershipService } from "./partnershipService";
import { storage } from "./storage";
import { alunos } from "@shared/schema";
import { eq } from "drizzle-orm";
import { db } from "./db";
import bcrypt from "bcrypt";

export function registerPartnershipRoutes(app: Express) {
  // Endpoint para validar usuário (Etapa 1)
  app.post("/api/partnership/validate", async (req, res) => {
    try {
      const { emailOrCpf } = req.body;

      if (!emailOrCpf) {
        return res.status(400).json({
          success: false,
          error: "Email ou CPF é obrigatório"
        });
      }

      const result = await partnershipService.validateUser({ emailOrCpf });
      res.json(result);

    } catch (error) {
      console.error("Erro na validação:", error);
      res.status(500).json({
        success: false,
        error: "Erro interno do servidor"
      });
    }
  });

  // Endpoint para criar usuário da parceria (Etapa 2)
  app.post("/api/partnership/register", async (req, res) => {
    try {
      const { validationId, password, confirmPassword } = req.body;

      if (!validationId || !password || !confirmPassword) {
        return res.status(400).json({
          success: false,
          error: "Todos os campos são obrigatórios"
        });
      }

      if (password !== confirmPassword) {
        return res.status(400).json({
          success: false,
          error: "Senhas não conferem"
        });
      }

      if (password.length < 6) {
        return res.status(400).json({
          success: false,
          error: "Senha deve ter pelo menos 6 caracteres"
        });
      }

      // Busca dados da validação
      const validation = await partnershipService.getValidation(validationId);
      if (!validation) {
        return res.status(400).json({
          success: false,
          error: "Validação não encontrada ou expirada"
        });
      }

      if (validation.isUsed) {
        return res.status(400).json({
          success: false,
          error: "Esta validação já foi utilizada"
        });
      }

      // Verifica se email já existe
      const existingUser = await storage.getAlunoByEmail(validation.validatedEmail);
      if (existingUser) {
        return res.status(400).json({
          success: false,
          error: "Já existe uma conta com este email"
        });
      }

      // Cria usuário
      const newUser = await storage.registerAluno({
        name: validation.validatedName,
        email: validation.validatedEmail,
        password: password,
        validationCode: "", // Campo obrigatório, mas não usado na parceria
        partnershipPlan: undefined // Será definido na confirmação do plano
      });

      // Marca validação como usada
      await partnershipService.markValidationAsUsed(validationId, newUser.id);

      res.json({
        success: true,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email
        }
      });

    } catch (error) {
      console.error("Erro no registro:", error);
      res.status(500).json({
        success: false,
        error: "Erro interno do servidor"
      });
    }
  });

  // Endpoint para obter planos da parceria (Etapa 3)
  app.get("/api/partnership/plans", async (req, res) => {
    try {
      // Inicializa planos se não existirem
      await partnershipService.initializePartnershipPlans();
      
      const plans = await partnershipService.getPartnershipPlans();
      res.json(plans);

    } catch (error) {
      console.error("Erro ao buscar planos:", error);
      res.status(500).json({
        success: false,
        error: "Erro interno do servidor"
      });
    }
  });

  // Endpoint para confirmar plano (Etapa 4)
  app.post("/api/partnership/confirm-plan", async (req, res) => {
    try {
      const { userId, planName } = req.body;

      if (!userId || !planName) {
        return res.status(400).json({
          success: false,
          error: "ID do usuário e nome do plano são obrigatórios"
        });
      }

      // Verifica se usuário existe
      const user = await storage.getAluno(userId);
      if (!user) {
        return res.status(400).json({
          success: false,
          error: "Usuário não encontrado"
        });
      }

      // Busca plano selecionado
      const plans = await partnershipService.getPartnershipPlans();
      const selectedPlan = plans.find(p => p.planName === planName);
      
      if (!selectedPlan) {
        return res.status(400).json({
          success: false,
          error: "Plano não encontrado"
        });
      }

      // Atualiza o usuário com o plano da parceria (Supabase)
      const { error: updateError } = await db
        .from('alunos')
        .update({ partnership_plan: planName })
        .eq('id', userId);
      if (updateError) {
        console.error('Erro ao atualizar plano do usuário:', updateError.message);
        return res.status(500).json({
          success: false,
          error: 'Erro ao atualizar plano do usuário'
        });
      }

      // Para plano Smart de parceiros, aplicar benefício gratuito
      let finalCredits = selectedPlan.creditsAmount;
      if (planName === 'smart') {
        // Smart plan é gratuito para alunos parceiros - dar créditos sem cobrança
        finalCredits = selectedPlan.creditsAmount;
      }

      // Cria ou atualiza créditos do usuário
      await storage.createUserCredits({
        alunoId: userId,
        totalCredits: finalCredits,
        usedCredits: 0,
        remainingCredits: finalCredits
      });

      res.json({
        success: true,
        message: "Plano confirmado com sucesso",
        plan: selectedPlan
      });

    } catch (error) {
      console.error("Erro ao confirmar plano:", error);
      res.status(500).json({
        success: false,
        error: "Erro interno do servidor"
      });
    }
  });
}