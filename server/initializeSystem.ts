// Initialize system with default data for credit control and admin settings
import { adminService } from './adminService';
import { storage } from './storage';
import { db } from './storage';
import { alunos, creditTransactions } from '@shared/schema';
import { eq } from 'drizzle-orm';

export async function initializeSystem() {
  try {
    console.log('Initializing credit control and admin system...');

    // Initialize default admin settings
    await adminService.updateSetting('ai_enabled', 'true', 'openai');
    await adminService.updateSetting('openai_api_key', process.env.OPENAI_API_KEY || '', 'openai');
    await adminService.updateSetting('max_tokens', '400', 'openai');
    await adminService.updateSetting('temperature', '0.7', 'openai');
    await adminService.updateSetting('model', 'gpt-4o-mini', 'openai');
    
    // Initialize default credit pricing
    await adminService.updateSetting('content_section_cost', '1', 'credits');
    await adminService.updateSetting('strategic_variables_cost', '5', 'credits');
    await adminService.updateSetting('business_proposal_cost', '2', 'credits');
    await adminService.updateSetting('business_description_cost', '3', 'credits');
    
    // Initialize default LLM provider
    await adminService.updateLLMProvider({
      provider: 'openai',
      model: 'gpt-4o-mini',
      apiKey: process.env.OPENAI_API_KEY || '',
      maxTokens: 400,
      temperature: 0.7,
      isEnabled: true
    });

    // Give initial credits to existing users (100 credits each)
    const allAlunos = await db.select().from(alunos);
    
    for (const aluno of allAlunos) {
      // Check if user already has credits
      const existingCredits = await db
        .select()
        .from(creditTransactions)
        .where(eq(creditTransactions.alunoId, aluno.id))
        .limit(1);

      if (existingCredits.length === 0) {
        // Add initial credits
        await db.insert(creditTransactions).values({
          alunoId: aluno.id,
          creditsUsed: -100, // Negative value means credits added
          operationType: 'system_init',
          description: 'Créditos iniciais do sistema',
          metadata: { initialGrant: true }
        });
        
        console.log(`Added 100 initial credits to user ${aluno.email}`);
      }
    }

    console.log('System initialization completed successfully!');
    return true;
  } catch (error) {
    console.error('Error initializing system:', error);
    return false;
  }
}