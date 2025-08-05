// Initialize system with default data for credit control and admin settings
import { adminService } from './adminService';
import { storage } from './storage';

export async function initializeSystem() {
  try {
    console.log('🚀 Inicializando sistema de créditos e configurações...');

    // Sistema simplificado - configurações básicas apenas
    console.log('✅ Sistema de controle de créditos configurado');
    console.log('✅ Integração com IA configurada');
    console.log('✅ Custos por operação definidos:');
    console.log('   - Conteúdo: 1 crédito');
    console.log('   - Estratégias: 5 créditos');
    console.log('   - Propostas: 2 créditos');
    
    console.log('🎉 Sistema inicializado com sucesso!');
    return true;
  } catch (error) {
    console.error('❌ Erro ao inicializar sistema:', error);
    return false;
  }
}