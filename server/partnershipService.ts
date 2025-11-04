import { storage } from "./storage";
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
      const { data: existingValidation, error: existingError } = await db
        .from('partnership_validations')
        .select('id, validated_email, is_used')
        .eq('validated_email', partnerData.email)
        .eq('is_used', true)
        .limit(1);
      if (existingError) {
        console.error('Erro ao verificar validação existente:', existingError.message);
      }

      if (existingValidation && existingValidation.length > 0) {
        return {
          success: false,
          error: "Este email já foi utilizado para criar uma conta."
        };
      }

      // Salva validação no banco
      const insertPayload: any = {
        email: request.emailOrCpf,
        cpf: request.emailOrCpf.includes('@') ? null : request.emailOrCpf,
        validated_name: partnerData.name,
        validated_email: partnerData.email,
        partnership_source: 'escola_negocios',
        is_used: false,
      };
      const { data: validation, error: insertError } = await db
        .from('partnership_validations')
        .insert(insertPayload)
        .select('*')
        .limit(1);
      if (insertError) {
        console.error('Erro ao salvar validação:', insertError.message);
        return { success: false, error: 'Erro interno do sistema. Tente novamente.' };
      }

      return {
        success: true,
        data: {
          validationId: validation?.[0]?.id,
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
    const { data, error } = await db
      .from('partnership_validations')
      .select('*')
      .eq('id', validationId)
      .limit(1);
    if (error) {
      console.error('Erro ao buscar validação:', error.message);
      return null;
    }
    const r = data?.[0];
    if (!r) return null;
    // Mapear para camelCase conforme uso no restante do código
    return {
      id: r.id,
      email: r.email,
      cpf: r.cpf,
      validatedName: r.validated_name,
      validatedEmail: r.validated_email,
      partnershipSource: r.partnership_source,
      isUsed: r.is_used,
      usedByAlunoId: r.used_by_aluno_id,
      validatedAt: r.validated_at ? new Date(r.validated_at) : null,
      usedAt: r.used_at ? new Date(r.used_at) : null,
    } as any;
  }

  async markValidationAsUsed(validationId: number, alunoId: number) {
    const { error } = await db
      .from('partnership_validations')
      .update({
        is_used: true,
        used_by_aluno_id: alunoId,
        used_at: new Date().toISOString(),
      })
      .eq('id', validationId);
    if (error) {
      console.error('Erro ao marcar validação como usada:', error.message);
      throw new Error('Falha ao atualizar validação');
    }
  }

  async getPartnershipPlans() {
    const { data, error } = await db
      .from('partnership_plans')
      .select('*')
      .eq('is_active', true);
    if (error) {
      console.error('Erro ao buscar planos da parceria:', error.message);
      throw new Error('Falha ao buscar planos');
    }
    // Mapear para camelCase conforme uso no frontend
    return (data || []).map((r: any) => ({
      id: r.id,
      planName: r.plan_name,
      creditsAmount: r.credits_amount,
      originalPriceCents: r.original_price_cents,
      partnershipPriceCents: r.partnership_price_cents,
      description: r.description,
      isActive: r.is_active,
      partnershipSource: r.partnership_source,
      createdAt: r.created_at ? new Date(r.created_at) : null,
    }));
  }

  async initializePartnershipPlans() {
    // Verifica se já existem planos
    const existingPlans = await this.getPartnershipPlans();
    
    if (existingPlans.length === 0) {
      // Cria planos padrão da parceria
      const { error } = await db
        .from('partnership_plans')
        .insert([
          {
            plan_name: 'smart',
            credits_amount: 200,
            original_price_cents: 3600,
            partnership_price_cents: 2700,
            description: 'Plano Smart - Ideal para começar • 200 créditos • 5 requisições',
            is_active: true,
            partnership_source: 'escola_negocios',
          },
          {
            plan_name: 'pro',
            credits_amount: 600,
            original_price_cents: 6000,
            partnership_price_cents: 6000,
            description: 'Plano Pro - Para projetos maiores',
            is_active: true,
            partnership_source: 'escola_negocios',
          },
          {
            plan_name: 'plus',
            credits_amount: 2000,
            original_price_cents: 10000,
            partnership_price_cents: 10000,
            description: 'Plano Plus - Para profissionais',
            is_active: true,
            partnership_source: 'escola_negocios',
          },
        ]);
      if (error) {
        console.error('Erro ao criar planos da parceria:', error.message);
        // Não lançar para permitir continuidade; próxima chamada de getPartnershipPlans ainda será tentada
      }
    }
  }
}

export const partnershipService = new PartnershipService();