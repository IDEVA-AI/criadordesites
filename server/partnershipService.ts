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
  // Simula consulta ao banco da escola parceira
  // TODO: Substituir por integração real com API da escola
  private async queryPartnerDatabase(emailOrCpf: string): Promise<PartnershipValidationData | null> {
    // SIMULAÇÃO - Remover quando integração real for implementada
    const mockStudents = [
      { email: "aluno1@escola.com", cpf: "12345678901", name: "João Silva", isActive: true },
      { email: "aluno2@escola.com", cpf: "23456789012", name: "Maria Santos", isActive: true },
      { email: "teste@escola.com", cpf: "11111111111", name: "Teste Usuario", isActive: true },
    ];

    const student = mockStudents.find(s => 
      s.email.toLowerCase() === emailOrCpf.toLowerCase() || 
      s.cpf === emailOrCpf.replace(/\D/g, '')
    );

    if (student && student.isActive) {
      return {
        name: student.name,
        email: student.email,
        isActive: student.isActive
      };
    }

    return null;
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
          originalPriceCents: 3700, // R$ 37,00
          partnershipPriceCents: 0, // Gratuito para parceria
          description: "Plano Smart - Ideal para começar",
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