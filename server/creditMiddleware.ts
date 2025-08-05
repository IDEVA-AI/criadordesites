import { Request, Response, NextFunction } from 'express';
import { storage } from './storage';
import { adminService } from './adminService';
import { type OperationType } from './adminConfig';

interface AuthenticatedRequest extends Request {
  aluno?: any;
  creditInfo?: {
    operationType: OperationType;
    creditsNeeded: number;
    alunoId: number;
  };
}

// Middleware to check and reserve credits for operations
export function requireCredits(operationType: OperationType) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      // Check if user is authenticated
      if (!req.aluno?.id) {
        return res.status(401).json({
          error: 'unauthorized',
          message: 'Usuário não autenticado'
        });
      }

      const alunoId = req.aluno.id;
      const creditsNeeded = await adminService.getCreditCost(operationType);

      // Get user credits
      let userCredits = await storage.getUserCredits(alunoId);
      
      // Create credits record if doesn't exist
      if (!userCredits) {
        const defaultCredits = await adminService.getDefaultUserCredits();
        userCredits = await storage.createUserCredits({
          alunoId,
          totalCredits: defaultCredits,
          usedCredits: 0
        });
      }

      // Calculate remaining credits
      const remainingCredits = userCredits.totalCredits - userCredits.usedCredits;

      // Check if user has enough credits
      if (remainingCredits < creditsNeeded) {
        return res.status(402).json({
          error: 'insufficient_credits',
          message: 'Créditos insuficientes para esta operação',
          required: creditsNeeded,
          available: remainingCredits,
          packages: await storage.getCreditPackages()
        });
      }

      // Store credit info for consumption after successful operation
      req.creditInfo = {
        operationType,
        creditsNeeded,
        alunoId
      };

      next();
    } catch (error) {
      console.error('Credit middleware error:', error);
      return res.status(500).json({
        error: 'internal_error',
        message: 'Erro interno no controle de créditos'
      });
    }
  };
}

// Function to consume credits after successful operation
export async function consumeCredits(
  alunoId: number,
  operationType: OperationType,
  projectId?: number,
  tokensUsed = 0,
  operationDetails: any = {}
): Promise<void> {
  try {
    const creditsToConsume = await adminService.getCreditCost(operationType);
    
    // Get current credits
    const userCredits = await storage.getUserCredits(alunoId);
    if (!userCredits) {
      throw new Error('User credits not found');
    }

    // Update used credits
    const newUsedCredits = userCredits.usedCredits + creditsToConsume;
    await storage.updateUserCredits(alunoId, newUsedCredits);

    // Log the usage
    await storage.logCreditUsage({
      alunoId,
      projectId,
      operationType,
      creditsConsumed: creditsToConsume,
      apiTokensUsed: tokensUsed,
      operationDetails: {
        ...operationDetails,
        timestamp: new Date().toISOString(),
        success: true
      }
    });

    console.log(`Credits consumed: ${creditsToConsume} for operation ${operationType} by user ${alunoId}`);
  } catch (error) {
    console.error('Error consuming credits:', error);
    
    // Log failed operation (without consuming credits)
    await storage.logCreditUsage({
      alunoId,
      projectId,
      operationType,
      creditsConsumed: 0,
      apiTokensUsed: tokensUsed,
      operationDetails: {
        ...operationDetails,
        timestamp: new Date().toISOString(),
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    });
    
    throw error;
  }
}

// Function to add credits to user (for purchases)
export async function addCreditsToUser(
  alunoId: number,
  creditsToAdd: number,
  source = 'purchase',
  details: any = {}
): Promise<void> {
  try {
    await storage.addCreditsToUser(alunoId, creditsToAdd);

    // Log the credit addition
    await storage.logCreditUsage({
      alunoId,
      operationType: 'credit_purchase' as OperationType,
      creditsConsumed: -creditsToAdd, // Negative means credits added
      apiTokensUsed: 0,
      operationDetails: {
        source,
        ...details,
        timestamp: new Date().toISOString(),
        success: true
      }
    });

    console.log(`Credits added: ${creditsToAdd} to user ${alunoId} from ${source}`);
  } catch (error) {
    console.error('Error adding credits:', error);
    throw error;
  }
}

// Function to get user's credit status
export async function getUserCreditStatus(alunoId: number): Promise<{
  totalCredits: number;
  usedCredits: number;
  remainingCredits: number;
  recentUsage: any[];
}> {
  let userCredits = await storage.getUserCredits(alunoId);
  
  // Create credits record if doesn't exist
  if (!userCredits) {
    const defaultCredits = await adminService.getDefaultUserCredits();
    userCredits = await storage.createUserCredits({
      alunoId,
      totalCredits: defaultCredits,
      usedCredits: 0
    });
  }

  const recentUsage = await storage.getCreditUsageHistory(alunoId, 10);
  
  return {
    totalCredits: userCredits.totalCredits,
    usedCredits: userCredits.usedCredits,
    remainingCredits: userCredits.totalCredits - userCredits.usedCredits,
    recentUsage
  };
}

// Function to check if operation can be performed
export async function canPerformOperation(
  alunoId: number,
  operationType: OperationType
): Promise<{
  canPerform: boolean;
  creditsNeeded: number;
  creditsAvailable: number;
  message?: string;
}> {
  const creditsNeeded = await adminService.getCreditCost(operationType);
  const creditStatus = await getUserCreditStatus(alunoId);
  
  const canPerform = creditStatus.remainingCredits >= creditsNeeded;
  
  return {
    canPerform,
    creditsNeeded,
    creditsAvailable: creditStatus.remainingCredits,
    message: canPerform 
      ? undefined 
      : `Créditos insuficientes. Necessário: ${creditsNeeded}, Disponível: ${creditStatus.remainingCredits}`
  };
}