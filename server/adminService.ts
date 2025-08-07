import { storage } from './storage';
import { encryptValue, decryptValue, CREDIT_COSTS, type OperationType } from './adminConfig';
import OpenAI from 'openai';

export class AdminService {
  private static instance: AdminService;
  private openaiClient: OpenAI | null = null;
  private configCache: Map<string, string> = new Map();
  private lastCacheUpdate = 0;
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  constructor() {
    if (AdminService.instance) {
      return AdminService.instance;
    }
    AdminService.instance = this;
  }

  static getInstance(): AdminService {
    if (!AdminService.instance) {
      AdminService.instance = new AdminService();
    }
    return AdminService.instance;
  }

  // Cache management
  private async updateCache(): Promise<void> {
    const now = Date.now();
    if (now - this.lastCacheUpdate < this.CACHE_TTL) {
      return; // Cache is still fresh
    }

    const settings = await storage.getAdminSettings();
    this.configCache.clear();
    
    settings.forEach(setting => {
      if (setting.settingType === 'encrypted' && setting.settingValue) {
        this.configCache.set(setting.settingKey, decryptValue(setting.settingValue));
      } else {
        this.configCache.set(setting.settingKey, setting.settingValue || '');
      }
    });

    this.lastCacheUpdate = now;
  }

  // Get configuration value
  async getConfig(key: string): Promise<string> {
    await this.updateCache();
    return this.configCache.get(key) || '';
  }

  // Get configuration as number
  async getConfigNumber(key: string): Promise<number> {
    const value = await this.getConfig(key);
    return parseInt(value) || 0;
  }

  // Get configuration as boolean
  async getConfigBoolean(key: string): Promise<boolean> {
    const value = await this.getConfig(key);
    return value === 'true';
  }

  // Set configuration value
  async setConfig(key: string, value: string, modifiedBy?: number): Promise<void> {
    const setting = await storage.getAdminSetting(key);
    
    if (setting?.settingType === 'encrypted') {
      const encryptedValue = encryptValue(value);
      await storage.updateAdminSetting(key, encryptedValue, modifiedBy);
    } else {
      await storage.updateAdminSetting(key, value, modifiedBy);
    }

    // Update cache
    this.configCache.set(key, value);
    
    // Reinitialize OpenAI client if API key changed
    if (key === 'openai_api_key') {
      this.initializeOpenAI();
    }
  }

  // Initialize OpenAI client
  private async initializeOpenAI(): Promise<void> {
    const apiKey = await this.getConfig('openai_api_key');
    
    if (apiKey && apiKey.trim().length > 0) {
      this.openaiClient = new OpenAI({
        apiKey: apiKey,
      });
    } else {
      this.openaiClient = null;
    }
  }

  // Get OpenAI client
  async getOpenAIClient(): Promise<OpenAI | null> {
    if (!this.openaiClient) {
      await this.initializeOpenAI();
    }
    return this.openaiClient;
  }

  // Check if AI is enabled
  async isAIEnabled(): Promise<boolean> {
    return await this.getConfigBoolean('ai_enabled');
  }

  // Check if fallback to rules is enabled
  async isFallbackEnabled(): Promise<boolean> {
    return await this.getConfigBoolean('fallback_to_rules');
  }

  // Get OpenAI configuration
  async getOpenAIConfig(): Promise<{
    model: string;
    maxTokens: number;
    temperature: number;
  }> {
    return {
      model: await this.getConfig('openai_model') || 'gpt-4o-mini',
      maxTokens: await this.getConfigNumber('openai_max_tokens') || 2000,
      temperature: parseFloat(await this.getConfig('openai_temperature')) || 0.7,
    };
  }

  // Credit management
  async getCreditCost(operationType: string): Promise<number> {
    const configKey = `credit_cost_${operationType}`;
    const cost = await this.getConfigNumber(configKey);
    return cost || CREDIT_COSTS[operationType as OperationType] || 1;
  }

  async getDefaultUserCredits(): Promise<number> {
    return await this.getConfigNumber('default_user_credits') || 200;
  }

  async getReferralBonusCredits(): Promise<number> {
    return await this.getConfigNumber('referral_bonus_credits') || 5;
  }

  // System status
  async isMaintenanceMode(): Promise<boolean> {
    return await this.getConfigBoolean('maintenance_mode');
  }

  async getMaxProjectsPerUser(): Promise<number> {
    return await this.getConfigNumber('max_projects_per_user') || 50;
  }

  async getSystemNotification(): Promise<string> {
    return await this.getConfig('system_notification');
  }

  // Admin operations
  async getAllSettings(category?: string): Promise<any[]> {
    const settings = await storage.getAdminSettings(category);
    
    return settings.map(setting => ({
      ...setting,
      settingValue: setting.settingType === 'encrypted' 
        ? '[ENCRYPTED]' 
        : setting.settingValue
    }));
  }

  async updateSetting(key: string, value: string, modifiedBy: number): Promise<void> {
    await this.setConfig(key, value, modifiedBy);
  }

  // Bulk operations for admin panel
  async updateMultipleSettings(settings: { key: string; value: string }[], modifiedBy: number): Promise<void> {
    for (const setting of settings) {
      await this.setConfig(setting.key, setting.value, modifiedBy);
    }
  }

  // Initialize default settings if they don't exist
  async initializeDefaultSettings(): Promise<void> {
    const existing = await storage.getAdminSettings();
    const existingKeys = new Set(existing.map(s => s.settingKey));

    const defaultSettings = [
      { key: 'openai_api_key', value: '', type: 'encrypted', category: 'ai_config', description: 'Chave API do OpenAI' },
      { key: 'openai_model', value: 'gpt-4o-mini', type: 'string', category: 'ai_config', description: 'Modelo do OpenAI' },
      { key: 'openai_max_tokens', value: '2000', type: 'number', category: 'ai_config', description: 'Máximo de tokens' },
      { key: 'openai_temperature', value: '0.7', type: 'number', category: 'ai_config', description: 'Temperatura' },
      { key: 'ai_enabled', value: 'true', type: 'boolean', category: 'ai_config', description: 'IA habilitada' },
      { key: 'fallback_to_rules', value: 'true', type: 'boolean', category: 'ai_config', description: 'Fallback para regras' },
      { key: 'default_user_credits', value: '200', type: 'number', category: 'credits', description: 'Créditos iniciais' },
      { key: 'referral_bonus_credits', value: '5', type: 'number', category: 'credits', description: 'Bônus por indicação' },
      { key: 'maintenance_mode', value: 'false', type: 'boolean', category: 'general', description: 'Modo manutenção' },
      { key: 'max_projects_per_user', value: '50', type: 'number', category: 'general', description: 'Máximo de projetos' },
    ];

    for (const setting of defaultSettings) {
      if (!existingKeys.has(setting.key)) {
        await storage.upsertAdminSetting({
          settingKey: setting.key,
          settingValue: setting.type === 'encrypted' ? encryptValue(setting.value) : setting.value,
          settingType: setting.type,
          category: setting.category,
          description: setting.description,
          isActive: true,
        });
      }
    }
  }
}

// Export singleton instance
export const adminService = AdminService.getInstance();

// Initialize default settings on module load
adminService.initializeDefaultSettings().catch(console.error);