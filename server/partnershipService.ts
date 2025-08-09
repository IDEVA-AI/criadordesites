import { storage } from "./storage";
import { partnershipValidations, partnershipPlans } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { db } from "./db";

export interface PartnershipValidationData {
  name: string;
  email: string;
  isActive: boolean;
}

export interface ValidateUserRequest {
  emailOrCpf: string;
}

export interface CreatePartnershipUserRequest {
  validationId: number;
  password: string;
  confirmPassword: string;
}

export class PartnershipService {
  // Consulta real ao banco da escola parceira via Supabase
  private async queryPartnerDatabase(emailOrCpf: string): Promise<PartnershipValidationData | null> {
    try {
      const SUPABASE_URL = "https://sgnqhuoorsdrudvpbzan.supabase.co";
      const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNnbnFodW9vcnNkcnVkdnBiemFuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTI2MTI1MDksImV4cCI6MjA2ODE4ODUwOX0.CHykLYD4LEhUVdTsElKzzig1bL5Obcy-doMycAYlRWw";
      
      // Determina se é email ou documento (CPF)
      const isEmail = emailOrCpf.includes('@');
      const searchParam = isEmail ? 'email' : 'document_number';
      const searchValue = isEmail ? emailOrCpf.toLowerCase() : emailOrCpf.replace(/\D/g, '');
      
      const url = `${SUPABASE_URL}/rest/v1/student?${searchParam}=eq.${searchValue}&plan_active=is.true`;
      
      // Consulta a API da Supabase  
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        console.error('Erro na consulta Supabase:', response.status, response.statusText);
        return null;
      }

      const students = await response.json();
      
      if (students && students.length > 0) {
        const student = students[0];
        return {
          name: student.name || student.full_name || 'Nome não informado',
          email: student.email || emailOrCpf,
          isActive: student.plan_active === true
        };
      }

      return null;
    } catch (error) {
      console.error('Erro ao consultar base da escola parceira:', error);
      return null;
    }
  }

  async validateUser(request: ValidateUserRequest) {
    try {
      // Consulta banco da escola parceira
      const partnerData = await this.queryPartnerDatabase(request.emailOrCpf);
      
      if (!partnerData) {
        return {
          success: false,
          error: "Aluno não encontrado na base da escola parceira ou inativo."
        };
      }

      // Verifica se já foi usado
      const existingValidation = await db
        .select()
        .from(partnershipValidations)
        .where(
          and(
            eq(partnershipValidations.validatedEmail, partnerData.email),
            eq(partnershipValidations.isUsed, true)
          )
        );

      if (existingValidation.length > 0) {
        return {
          success: false,
          error: "Este email já foi utilizado para criar uma conta."
        };
      }

      // Salva validação no banco
      const validation = await db
        .insert(partnershipValidations)
        .values({
          email: request.emailOrCpf,
          cpf: request.emailOrCpf.includes('@') ? null : request.emailOrCpf,
          validatedName: partnerData.name,
          validatedEmail: partnerData.email,
          partnershipSource: "escola_negocios",
          isUsed: false,
        })
        .returning();

      return {
        success: true,
        data: {
          validationId: validation[0].id,
          name: partnerData.name,
          email: partnerData.email
        }
      };

    } catch (error) {
      console.error("Erro na validação de parceria:", error);
      return {
        success: false,
        error: "Erro interno do sistema. Tente novamente."
      };
    }
  }

  async getValidation(validationId: number) {
    const validation = await db
      .select()
      .from(partnershipValidations)
      .where(eq(partnershipValidations.id, validationId));

    return validation[0] || null;
  }

  async markValidationAsUsed(validationId: number, alunoId: number) {
    await db
      .update(partnershipValidations)
      .set({
        isUsed: true,
        usedByAlunoId: alunoId,
        usedAt: new Date(),
      })
      .where(eq(partnershipValidations.id, validationId));
  }

  async getPartnershipPlans() {
    const plans = await db
      .select()
      .from(partnershipPlans)
      .where(eq(partnershipPlans.isActive, true));

    return plans;
  }

  async initializePartnershipPlans() {
    // Verifica se já existem planos
    const existingPlans = await this.getPartnershipPlans();
    
    if (existingPlans.length === 0) {
      // Cria planos padrão da parceria
      await db.insert(partnershipPlans).values([
        {
          planName: "smart",
          creditsAmount: 200,
          originalPriceCents: 3600, // R$ 36,00
          partnershipPriceCents: 2700, // R$ 27,00 (exibido durante seleção)
          description: "Plano Smart - Ideal para começar • 200 créditos • 5 requisições",
          partnershipSource: "escola_negocios"
        },
        {
          planName: "pro",
          creditsAmount: 600,
          originalPriceCents: 6000, // R$ 60,00
          partnershipPriceCents: 6000, // Preço normal (sem desconto inicial)
          description: "Plano Pro - Para projetos maiores",
          partnershipSource: "escola_negocios"
        },
        {
          planName: "plus",
          creditsAmount: 2000,
          originalPriceCents: 10000, // R$ 100,00
          partnershipPriceCents: 10000, // Preço normal (sem desconto inicial)
          description: "Plano Plus - Para profissionais",
          partnershipSource: "escola_negocios"
        }
      ]);
    }
  }
}

export const partnershipService = new PartnershipService();