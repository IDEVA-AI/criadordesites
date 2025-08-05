import { storage } from './storage';
import type { UserCredits, InsertUserCredits, InsertCreditUsageLog } from '../shared/schema';

export interface CreditConsumption {
  action: string;
  amount: number;
  description?: string;
}

// Simplified credit consumption - no segmentation, just 20-25 credits per complete flow
export const CREDIT_COSTS = {
  // Complete project flow - from briefing to final prompt
  COMPLETE_PROJECT_FLOW: 25, // Single cost for entire flow
  STRATEGIC_VARIABLES_GENERATION: 25, // If done separately
  CONTENT_GENERATION: 25, // If done separately
  PROMPT_GENERATION: 25, // If done separately
  
  // Individual actions (if needed for granular control)
  BRIEFING_ANALYSIS: 5,
  BUSINESS_ANALYSIS: 10,
  CONTENT_SECTION: 3,
  VISUAL_STYLE_ANALYSIS: 7,
} as const;

export class CreditService {
  async getUserCredits(alunoId: number): Promise<UserCredits | null> {
    return await storage.getUserCredits(alunoId);
  }

  async initializeUserCredits(alunoId: number): Promise<UserCredits> {
    const existing = await this.getUserCredits(alunoId);
    if (existing) {
      return existing;
    }

    const newCredits: InsertUserCredits = {
      alunoId,
      totalCredits: 100, // 100 initial credits
      usedCredits: 0,
      remainingCredits: 100
    };

    return await storage.createUserCredits(newCredits);
  }

  async consumeCredits(alunoId: number, consumption: CreditConsumption): Promise<{
    success: boolean;
    credits?: UserCredits;
    message: string;
  }> {
    try {
      // Get current credits
      let userCredits = await this.getUserCredits(alunoId);
      
      // Initialize credits if doesn't exist
      if (!userCredits) {
        userCredits = await this.initializeUserCredits(alunoId);
      }

      // Calculate remaining credits
      const remainingCredits = userCredits.totalCredits - userCredits.usedCredits;

      // Check if user has enough credits
      if (remainingCredits < consumption.amount) {
        return {
          success: false,
          message: `Créditos insuficientes. Você possui ${remainingCredits} créditos, mas precisa de ${consumption.amount}.`
        };
      }

      // Update credits
      const newUsedCredits = userCredits.usedCredits + consumption.amount;
      const newRemainingCredits = userCredits.totalCredits - newUsedCredits;

      const updatedCredits = await storage.updateUserCredits(alunoId, newUsedCredits);
      
      if (!updatedCredits) {
        throw new Error('Falha ao atualizar créditos');
      }

      // Log credit usage
      const usageLog: InsertCreditUsageLog = {
        alunoId,
        action: consumption.action,
        creditsConsumed: consumption.amount,
        creditsRemaining: newRemainingCredits,
        description: consumption.description || `Consumo de ${consumption.amount} créditos para ${consumption.action}`,
        metadata: {
          action: consumption.action,
          amount: consumption.amount,
          timestamp: new Date().toISOString()
        }
      };

      await storage.logCreditUsage(usageLog);

      return {
        success: true,
        credits: {
          ...updatedCredits,
          remainingCredits: newRemainingCredits
        },
        message: `${consumption.amount} créditos consumidos com sucesso. Restam ${newRemainingCredits} créditos.`
      };

    } catch (error) {
      console.error('Error consuming credits:', error);
      return {
        success: false,
        message: 'Erro interno ao consumir créditos'
      };
    }
  }

  async addCredits(alunoId: number, amount: number, reason?: string): Promise<UserCredits | null> {
    try {
      const updatedCredits = await storage.addCreditsToUser(alunoId, amount);
      
      if (updatedCredits) {
        // Log credit addition
        const usageLog: InsertCreditUsageLog = {
          alunoId,
          action: 'CREDITS_ADDED',
          creditsConsumed: -amount, // Negative to indicate addition
          creditsRemaining: updatedCredits.totalCredits - updatedCredits.usedCredits,
          description: reason || `${amount} créditos adicionados`,
          metadata: {
            action: 'CREDITS_ADDED',
            amount,
            reason,
            timestamp: new Date().toISOString()
          }
        };

        await storage.logCreditUsage(usageLog);
      }

      return updatedCredits;
    } catch (error) {
      console.error('Error adding credits:', error);
      return null;
    }
  }

  async getCreditUsageHistory(alunoId: number, limit = 50) {
    return await storage.getCreditUsageHistory(alunoId, limit);
  }

  // Helper method to check if user can afford an action
  async canAfford(alunoId: number, amount: number): Promise<boolean> {
    const userCredits = await this.getUserCredits(alunoId);
    if (!userCredits) return false;
    
    const remainingCredits = userCredits.totalCredits - userCredits.usedCredits;
    return remainingCredits >= amount;
  }

  // Get detailed credit status
  async getCreditStatus(alunoId: number): Promise<{
    totalCredits: number;
    usedCredits: number;
    remainingCredits: number;
    canCreateProject: boolean;
    percentageUsed: number;
  }> {
    let userCredits = await this.getUserCredits(alunoId);
    
    if (!userCredits) {
      userCredits = await this.initializeUserCredits(alunoId);
    }

    const remainingCredits = userCredits.totalCredits - userCredits.usedCredits;
    const percentageUsed = Math.round((userCredits.usedCredits / userCredits.totalCredits) * 100);

    return {
      totalCredits: userCredits.totalCredits,
      usedCredits: userCredits.usedCredits,
      remainingCredits,
      canCreateProject: remainingCredits >= CREDIT_COSTS.COMPLETE_PROJECT_FLOW,
      percentageUsed
    };
  }
}

export const creditService = new CreditService();