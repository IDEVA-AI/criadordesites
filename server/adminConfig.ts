import crypto from 'crypto';

// Encryption/decryption for sensitive settings like API keys
const ENCRYPTION_KEY = process.env.ADMIN_ENCRYPTION_KEY || 'default-key-change-in-production-32b';
const ALGORITHM = 'aes-256-cbc';

export function encryptValue(text: string): string {
  if (!text) return '';
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipher(ALGORITHM, ENCRYPTION_KEY);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
}

export function decryptValue(text: string): string {
  if (!text) return '';
  try {
    const textParts = text.split(':');
    const iv = Buffer.from(textParts.shift()!, 'hex');
    const encryptedText = textParts.join(':');
    const decipher = crypto.createDecipher(ALGORITHM, ENCRYPTION_KEY);
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (error) {
    console.error('Error decrypting value:', error);
    return '';
  }
}

// Credit costs configuration
export const CREDIT_COSTS = {
  'content_section': 5,
  'strategic_variables': 5,
  'business_proposal': 2,
  'business_description': 3,
  'site_objectives': 2,
  'company_analysis': 3,
  'business_summary': 1,
  'business_analysis': 10
} as const;

// Default admin settings for system initialization
export const DEFAULT_ADMIN_SETTINGS = {
  // AI Configuration
  'openai_api_key': { value: '', type: 'encrypted', category: 'ai_config' },
  'openai_model': { value: 'gpt-4o-mini', type: 'string', category: 'ai_config' },
  'openai_max_tokens': { value: '2000', type: 'number', category: 'ai_config' },
  'openai_temperature': { value: '0.7', type: 'number', category: 'ai_config' },
  'ai_enabled': { value: 'true', type: 'boolean', category: 'ai_config' },
  'fallback_to_rules': { value: 'true', type: 'boolean', category: 'ai_config' },
  
  // Credit System
  'default_user_credits': { value: '200', type: 'number', category: 'credits' },
  'referral_bonus_credits': { value: '5', type: 'number', category: 'credits' },
  
  // General System
  'maintenance_mode': { value: 'false', type: 'boolean', category: 'general' },
  'max_projects_per_user': { value: '50', type: 'number', category: 'general' }
} as const;

export type OperationType = keyof typeof CREDIT_COSTS;
export type AdminSettingCategory = 'ai_config' | 'credits' | 'general' | 'payment';
export type AdminSettingType = 'string' | 'number' | 'boolean' | 'json' | 'encrypted';