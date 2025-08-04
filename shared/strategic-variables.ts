// 🎯 Variáveis Estratégicas Universais - Sistema Padronizado
// Definição das 18 Variáveis Estratégicas para MetaPrompt Universal

export interface StrategicVariableDefinition {
  key: string;
  name: string;
  description: string;  
  category: 'core_business' | 'brand_identity' | 'market_positioning';
  required: boolean;
  placeholder: string;
}

// CORE BUSINESS (Variáveis 1-6)
export const CORE_BUSINESS_VARIABLES = {
  what_i_offer: {
    key: 'what_i_offer',
    name: 'O que eu ofereço',
    description: 'Descrição clara dos serviços/produtos principais',
    category: 'core_business',
    required: true,
    placeholder: 'Ex: Serviços veterinários especializados e produtos de qualidade para pets...'
  },
  business_sector: {
    key: 'business_sector', 
    name: 'Setor de atuação',
    description: 'Área específica de mercado ou segmento',
    category: 'core_business',
    required: true,
    placeholder: 'Ex: Saúde Animal e Pet Care, Tecnologia, Medicina...'
  },
  competitive_differential: {
    key: 'competitive_differential',
    name: 'Diferencial competitivo',
    description: 'Principal diferencial que nos torna únicos no mercado',
    category: 'core_business', 
    required: true,
    placeholder: 'Ex: Atendimento personalizado com foco no bem-estar animal...'
  },
  target_audience: {
    key: 'target_audience',
    name: 'Público-alvo',
    description: 'Perfil específico dos clientes ideais',
    category: 'core_business',
    required: true,
    placeholder: 'Ex: Tutores de pets que buscam cuidado especializado...'
  },
  audience_challenges: {
    key: 'audience_challenges',
    name: 'Desafios do público',
    description: 'Principais problemas e dificuldades do público-alvo',
    category: 'core_business',
    required: true,
    placeholder: 'Ex: Dificuldade em encontrar atendimento veterinário de confiança...'
  },
  audience_aspirations: {
    key: 'audience_aspirations',
    name: 'Aspirações do público',
    description: 'Desejos, objetivos e sonhos do público-alvo',
    category: 'core_business',
    required: true,
    placeholder: 'Ex: Pets saudáveis e felizes com qualidade de vida...'
  }
} as const;

// BRAND IDENTITY (Variáveis 7-12)
export const BRAND_IDENTITY_VARIABLES = {
  brand_voice: {
    key: 'brand_voice',
    name: 'Tom de voz',
    description: 'Personalidade e estilo de comunicação da marca',
    category: 'brand_identity',
    required: true,
    placeholder: 'Ex: Profissional, empático e acolhedor...'
  },
  strategic_objective: {
    key: 'strategic_objective',
    name: 'Objetivo estratégico',
    description: 'Principal objetivo de posicionamento da marca',
    category: 'brand_identity',
    required: true,
    placeholder: 'Ex: Ser reconhecida como referência em cuidados veterinários...'
  },
  core_philosophy: {
    key: 'core_philosophy',
    name: 'Filosofia central',
    description: 'Crença ou filosofia fundamental da marca',
    category: 'brand_identity',
    required: true,
    placeholder: 'Ex: Acreditamos que todo pet merece cuidado especializado...'
  },
  delivery_model: {
    key: 'delivery_model',
    name: 'Modelo de entrega',
    description: 'Metodologia ou abordagem de trabalho e entrega',
    category: 'brand_identity',
    required: true,
    placeholder: 'Ex: Atendimento personalizado com consultas detalhadas...'
  },
  social_proof: {
    key: 'social_proof',
    name: 'Prova social',
    description: 'Credibilidade, experiência, números que validam a marca',
    category: 'brand_identity',
    required: true,
    placeholder: 'Ex: 5+ anos de experiência, 1000+ pets atendidos...'
  },
  non_negotiable_values: {
    key: 'non_negotiable_values',
    name: 'Valores inegociáveis',
    description: 'Princípios que a empresa nunca compromete',
    category: 'brand_identity',
    required: true,
    placeholder: 'Ex: Nunca comprometemos a qualidade do atendimento...'
  }
} as const;

// MARKET POSITIONING (Variáveis 13-18)  
export const MARKET_POSITIONING_VARIABLES = {
  market_context: {
    key: 'market_context',
    name: 'Contexto de mercado',
    description: 'Situação atual e tendências do setor',
    category: 'market_positioning',
    required: true,
    placeholder: 'Ex: Crescimento na busca por cuidados especializados para pets...'
  },
  final_promise: {
    key: 'final_promise',
    name: 'Promessa final',
    description: 'Transformação ou resultado final entregue ao cliente',
    category: 'market_positioning',
    required: true,
    placeholder: 'Ex: Seu pet terá saúde plena e você, total tranquilidade...'
  },
  common_objections: {
    key: 'common_objections',
    name: 'Objeções comuns',
    description: 'Principais resistências ou objeções dos clientes',
    category: 'market_positioning',
    required: true,
    placeholder: 'Ex: Preço alto, demora no atendimento, falta de confiança...'
  },
  desired_emotion: {
    key: 'desired_emotion',
    name: 'Emoção desejada',
    description: 'Sentimento que queremos despertar no público',
    category: 'market_positioning',
    required: true,
    placeholder: 'Ex: Confiança, segurança e tranquilidade...'
  },
  third_service: {
    key: 'third_service',
    name: 'Serviço adicional',
    description: 'Terceiro serviço ou diferencial extra que agrega valor',
    category: 'market_positioning',
    required: false,
    placeholder: 'Ex: Orientação nutricional especializada incluída...'
  },
  average_ticket: {
    key: 'average_ticket',
    name: 'Ticket médio',
    description: 'Faixa de preços ou valor médio dos serviços',
    category: 'market_positioning',
    required: true,
    placeholder: 'Ex: Consultas a partir de R$ 150, Pacotes de R$ 500 a R$ 1500 (ou "Sob Consulta")'
  }
} as const;

// SISTEMA UNIFICADO
export const ALL_STRATEGIC_VARIABLES = {
  ...CORE_BUSINESS_VARIABLES,
  ...BRAND_IDENTITY_VARIABLES,
  ...MARKET_POSITIONING_VARIABLES
} as const;

export type StrategicVariableKey = keyof typeof ALL_STRATEGIC_VARIABLES;

export const STRATEGIC_VARIABLES_ORDER: StrategicVariableKey[] = [
  // Core Business (1-6)
  'what_i_offer',
  'business_sector', 
  'competitive_differential',
  'target_audience',
  'audience_challenges',
  'audience_aspirations',
  
  // Brand Identity (7-12)
  'brand_voice',
  'strategic_objective',
  'core_philosophy',
  'delivery_model',
  'social_proof',
  'non_negotiable_values',
  
  // Market Positioning (13-18)
  'market_context',
  'final_promise',
  'common_objections',
  'desired_emotion',
  'third_service',
  'average_ticket'
] as const;

export const getVariablesByCategory = (category: 'core_business' | 'brand_identity' | 'market_positioning') => {
  return Object.values(ALL_STRATEGIC_VARIABLES).filter(variable => variable.category === category);
};

export const getVariableByKey = (key: StrategicVariableKey) => {
  return ALL_STRATEGIC_VARIABLES[key];
};

export const getVariablesList = () => {
  return STRATEGIC_VARIABLES_ORDER.map(key => ALL_STRATEGIC_VARIABLES[key]);
};

// Template Variables Mapping
export const TEMPLATE_VARIABLE_MAPPING = {
  // Mapeamento universal para todos os templates
  WHAT_I_OFFER: 'what_i_offer',
  BUSINESS_SECTOR: 'business_sector',
  COMPETITIVE_DIFFERENTIAL: 'competitive_differential',
  TARGET_AUDIENCE: 'target_audience',
  AUDIENCE_CHALLENGES: 'audience_challenges',
  AUDIENCE_ASPIRATIONS: 'audience_aspirations',
  BRAND_VOICE: 'brand_voice',
  STRATEGIC_OBJECTIVE: 'strategic_objective',
  CORE_PHILOSOPHY: 'core_philosophy',
  DELIVERY_MODEL: 'delivery_model',
  SOCIAL_PROOF: 'social_proof',
  NON_NEGOTIABLE_VALUES: 'non_negotiable_values',
  MARKET_CONTEXT: 'market_context',
  FINAL_PROMISE: 'final_promise',
  COMMON_OBJECTIONS: 'common_objections',
  DESIRED_EMOTION: 'desired_emotion',
  THIRD_SERVICE: 'third_service',
  AVERAGE_TICKET: 'average_ticket'
} as const;

// Fallback Values
export const VARIABLE_FALLBACKS = {
  what_i_offer: 'Soluções personalizadas e de qualidade',
  business_sector: 'Setor especializado',
  competitive_differential: 'Atendimento personalizado e qualidade excepcional',
  target_audience: 'Clientes que buscam excelência',
  audience_challenges: 'Necessidades específicas do mercado',
  audience_aspirations: 'Objetivos e resultados desejados',
  brand_voice: 'Profissional e confiável',
  strategic_objective: 'Ser referência no mercado',
  core_philosophy: 'Compromisso com a excelência',
  delivery_model: 'Metodologia comprovada',
  social_proof: 'Experiência consolidada no mercado',
  non_negotiable_values: 'Qualidade e ética profissional',
  market_context: 'Mercado em crescimento',
  final_promise: 'Resultados que superam expectativas',
  common_objections: 'Preocupações comuns do mercado',
  desired_emotion: 'Confiança e segurança',
  third_service: 'Valor agregado especial',
  average_ticket: 'Valores competitivos'
} as const;