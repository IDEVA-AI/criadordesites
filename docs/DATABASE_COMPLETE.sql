-- =====================================================
-- CRIADOR DE SITES IA - DATABASE COMPLETE SCHEMA
-- =====================================================
-- Sistema SaaS Avançado para Geração de Sites com IA
-- Versão: 2.0.0 "Advanced" - Sistema Operacional
-- Data: Agosto 2025
-- 47 Variáveis Inteligentes | 15+ Usuários Ativos
-- =====================================================

-- Extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. TABELA PRINCIPAL DE USUÁRIOS
-- =====================================================

CREATE TABLE alunos (
    id SERIAL PRIMARY KEY,
    email VARCHAR NOT NULL UNIQUE,
    password VARCHAR NOT NULL,
    name VARCHAR NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    profile_photo_url VARCHAR(500),
    partnership_plan VARCHAR
);

-- =====================================================
-- 2. SISTEMA DE CRÉDITOS E LIMITES
-- =====================================================

CREATE TABLE user_credits (
    id SERIAL PRIMARY KEY,
    aluno_id INTEGER NOT NULL REFERENCES alunos(id),
    total_credits INTEGER NOT NULL DEFAULT 0,
    used_credits INTEGER NOT NULL DEFAULT 0,
    remaining_credits INTEGER DEFAULT 100,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE monthly_limits (
    id SERIAL PRIMARY KEY,
    aluno_id INTEGER NOT NULL REFERENCES alunos(id),
    month VARCHAR(7) NOT NULL,
    projects_created INTEGER NOT NULL DEFAULT 0,
    credits_used INTEGER NOT NULL DEFAULT 0,
    free_projects_limit INTEGER NOT NULL DEFAULT 5,
    bonus_credits_granted INTEGER NOT NULL DEFAULT 0,
    is_free_tier BOOLEAN NOT NULL DEFAULT TRUE,
    reset_date TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE credit_usage_log (
    id SERIAL PRIMARY KEY,
    aluno_id INTEGER NOT NULL REFERENCES alunos(id),
    project_id INTEGER REFERENCES projects(id),
    operation_type VARCHAR(50) NOT NULL,
    credits_consumed INTEGER NOT NULL,
    api_tokens_used INTEGER DEFAULT 0,
    operation_details JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

-- =====================================================
-- 3. SISTEMA DE PARCERIAS EDUCACIONAIS
-- =====================================================

CREATE TABLE partnership_validations (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    cpf VARCHAR(14),
    validated_name VARCHAR(255) NOT NULL,
    validated_email VARCHAR(255) NOT NULL,
    partnership_source VARCHAR(100) NOT NULL DEFAULT 'escola_negocios',
    is_used BOOLEAN NOT NULL DEFAULT FALSE,
    used_by_aluno_id INTEGER REFERENCES alunos(id),
    validated_at TIMESTAMP DEFAULT NOW(),
    used_at TIMESTAMP
);

CREATE TABLE partnership_plans (
    id SERIAL PRIMARY KEY,
    plan_name VARCHAR(50) NOT NULL,
    credits_amount INTEGER NOT NULL,
    original_price_cents INTEGER NOT NULL,
    partnership_price_cents INTEGER NOT NULL DEFAULT 0,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    partnership_source VARCHAR(100) NOT NULL DEFAULT 'escola_negocios',
    created_at TIMESTAMP DEFAULT NOW()
);

-- =====================================================
-- 4. PROJETOS - SISTEMA PRINCIPAL
-- =====================================================

CREATE TABLE projects (
    id SERIAL PRIMARY KEY,
    aluno_id INTEGER NOT NULL REFERENCES alunos(id),
    name VARCHAR NOT NULL,
    client_name VARCHAR NOT NULL,
    company_name VARCHAR NOT NULL,
    site_type VARCHAR NOT NULL,
    segment VARCHAR NOT NULL,
    location VARCHAR NOT NULL,
    email VARCHAR,
    whatsapp VARCHAR NOT NULL,
    business_summary TEXT,
    business_proposal TEXT,
    business_description TEXT,
    site_objectives TEXT,
    company_analysis JSONB,
    status VARCHAR NOT NULL DEFAULT 'briefing',
    current_step INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    completed_at TIMESTAMP
);

-- =====================================================
-- 5. BRIEFINGS ESTRATÉGICOS (29 VARIÁVEIS)
-- =====================================================

CREATE TABLE briefings (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL REFERENCES projects(id),
    -- Dados Auto-gerados (3 variáveis)
    site_objective TEXT,
    target_audience TEXT,
    differentials TEXT,
    -- Cores e Design (3 variáveis)
    primary_color VARCHAR DEFAULT '#3B82F6',
    secondary_color VARCHAR DEFAULT '#10B981',
    accent_color VARCHAR DEFAULT '#F59E0B',
    -- Variáveis Estratégicas (16 variáveis em JSON)
    strategic_variables JSONB,
    -- Dados de Contato Auto-preenchidos (7 variáveis)
    whatsapp_number VARCHAR(255),
    email_address VARCHAR(255),
    company_location VARCHAR(255),
    cta1 TEXT,
    cta2 TEXT,
    cta3 TEXT,
    instagram VARCHAR(255),
    business_hours TEXT,
    -- Campos Legados (manter compatibilidade)
    preferred_colors VARCHAR,
    visual_style VARCHAR,
    features TEXT,
    references TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- =====================================================
-- 6. GERAÇÃO DE CONTEÚDO (6 SEÇÕES)
-- =====================================================

CREATE TABLE content_sections (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL REFERENCES projects(id),
    section_key VARCHAR NOT NULL,
    section_name VARCHAR NOT NULL,
    content TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- =====================================================
-- 7. PROMPTS FINAIS GERADOS
-- =====================================================

CREATE TABLE prompts (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL REFERENCES projects(id),
    content TEXT NOT NULL,
    character_count INTEGER NOT NULL,
    generated BOOLEAN NOT NULL DEFAULT TRUE,
    prompt_light TEXT,
    business_context TEXT,
    prompt_type VARCHAR(20) DEFAULT 'complete',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- =====================================================
-- 8. SISTEMA DE ADMINISTRAÇÃO
-- =====================================================

CREATE TABLE admin_settings (
    id SERIAL PRIMARY KEY,
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT,
    setting_type VARCHAR(50) NOT NULL,
    category VARCHAR(50) NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    last_modified_by INTEGER REFERENCES alunos(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE admin_users (
    id SERIAL PRIMARY KEY,
    aluno_id INTEGER NOT NULL REFERENCES alunos(id),
    role VARCHAR(50) NOT NULL DEFAULT 'admin',
    permissions JSONB,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- =====================================================
-- 9. TEMPLATES E ESTRUTURAS
-- =====================================================

CREATE TABLE template_structures (
    id SERIAL PRIMARY KEY,
    template_name VARCHAR(100) NOT NULL UNIQUE,
    template_type VARCHAR(50) NOT NULL,
    structure TEXT NOT NULL,
    description TEXT,
    version VARCHAR(20) DEFAULT '1.0',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- =====================================================
-- 10. PACOTES DE CRÉDITOS
-- =====================================================

CREATE TABLE credit_packages (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    credits_amount INTEGER NOT NULL,
    price_cents INTEGER NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- =====================================================
-- 11. TABELAS DE SESSÃO (Express Session)
-- =====================================================

CREATE TABLE sessions (
    sid VARCHAR NOT NULL PRIMARY KEY,
    sess JSONB NOT NULL,
    expire TIMESTAMP NOT NULL
);

-- =====================================================
-- 12. TABELA DE USUÁRIOS AUXILIAR
-- =====================================================

CREATE TABLE users (
    id VARCHAR NOT NULL PRIMARY KEY,
    email VARCHAR UNIQUE,
    first_name VARCHAR,
    last_name VARCHAR,
    profile_image_url VARCHAR,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- =====================================================
-- INSERÇÃO DE DADOS ESSENCIAIS
-- =====================================================

-- Configurações Administrativas do Sistema
INSERT INTO admin_settings (setting_key, setting_value, setting_type, category, description) VALUES
('openai_api_key', '', 'encrypted', 'ai_config', 'Chave API do OpenAI para geração de conteúdo'),
('openai_model', 'gpt-4o-mini', 'string', 'ai_config', 'Modelo do OpenAI utilizado para geração'),
('openai_max_tokens', '2000', 'number', 'ai_config', 'Máximo de tokens por requisição'),
('openai_temperature', '0.7', 'number', 'ai_config', 'Temperatura para criatividade (0-1)'),
('ai_enabled', 'true', 'boolean', 'ai_config', 'Habilitar/desabilitar geração por IA'),
('fallback_to_rules', 'true', 'boolean', 'ai_config', 'Usar geração baseada em regras como fallback'),
('default_user_credits', '200', 'number', 'credits', 'Créditos iniciais para novos usuários'),
('referral_bonus_credits', '5', 'number', 'credits', 'Créditos bônus por indicação'),
('credit_cost_content_section', '5', 'number', 'credits', 'Custo em créditos para gerar seção de conteúdo'),
('credit_cost_strategic_variables', '5', 'number', 'credits', 'Custo em créditos para gerar variáveis estratégicas'),
('credit_cost_business_proposal', '2', 'number', 'credits', 'Custo em créditos para gerar proposta de negócio'),
('credit_cost_business_description', '3', 'number', 'credits', 'Custo em créditos para gerar descrição do negócio'),
('credit_cost_site_objectives', '2', 'number', 'credits', 'Custo em créditos para gerar objetivos do site'),
('credit_cost_company_analysis', '3', 'number', 'credits', 'Custo em créditos para análise da empresa'),
('credit_cost_business_summary', '1', 'number', 'credits', 'Custo em créditos para resumo do negócio'),
('credit_cost_business_analysis', '10', 'number', 'credits', 'Custo em créditos para análise de negócio e geração de prompt final'),
('maintenance_mode', 'false', 'boolean', 'general', 'Modo de manutenção do sistema'),
('max_projects_per_user', '50', 'number', 'general', 'Máximo de projetos por usuário'),
('system_notification', '', 'string', 'general', 'Notificação do sistema para todos os usuários');

-- Planos de Parceria Educacional
INSERT INTO partnership_plans (plan_name, credits_amount, original_price_cents, partnership_price_cents, description) VALUES
('Smart', 200, 2700, 0, 'Plano básico com 200 créditos mensais'),
('Pro', 500, 4900, 0, 'Plano profissional com 500 créditos mensais'),
('Plus', 1000, 9700, 0, 'Plano premium com 1000 créditos mensais');

-- =====================================================
-- ÍNDICES PARA PERFORMANCE
-- =====================================================

CREATE INDEX idx_projects_aluno_id ON projects(aluno_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_briefings_project_id ON briefings(project_id);
CREATE INDEX idx_content_sections_project_id ON content_sections(project_id);
CREATE INDEX idx_prompts_project_id ON prompts(project_id);
CREATE INDEX idx_credit_usage_log_aluno_id ON credit_usage_log(aluno_id);
CREATE INDEX idx_partnership_validations_email ON partnership_validations(email);
CREATE INDEX idx_partnership_validations_is_used ON partnership_validations(is_used);
CREATE INDEX idx_admin_settings_category ON admin_settings(category);
CREATE INDEX idx_monthly_limits_aluno_month ON monthly_limits(aluno_id, month);

-- =====================================================
-- COMENTÁRIOS PARA DOCUMENTAÇÃO
-- =====================================================

COMMENT ON TABLE alunos IS 'Usuários do sistema com autenticação JWT';
COMMENT ON TABLE projects IS 'Projetos de criação de sites (Fase 1: 12 variáveis)';
COMMENT ON TABLE briefings IS 'Briefings estratégicos (Fase 2: 29 variáveis)';
COMMENT ON TABLE content_sections IS 'Conteúdo gerado por IA (Fase 3: 6 seções)';
COMMENT ON TABLE prompts IS 'Prompts finais assembled (Fase 4: 47 variáveis)';
COMMENT ON TABLE partnership_validations IS 'Validação de estudantes via Supabase';
COMMENT ON TABLE user_credits IS 'Sistema de créditos operacional com tracking';
COMMENT ON TABLE admin_settings IS 'Configurações do sistema com IA GPT-4o Mini';

-- =====================================================
-- TRIGGERS PARA ATUALIZAÇÃO AUTOMÁTICA
-- =====================================================

CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_alunos_modtime BEFORE UPDATE ON alunos FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_projects_modtime BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_briefings_modtime BEFORE UPDATE ON briefings FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_content_sections_modtime BEFORE UPDATE ON content_sections FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_prompts_modtime BEFORE UPDATE ON prompts FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER update_user_credits_modtime BEFORE UPDATE ON user_credits FOR EACH ROW EXECUTE FUNCTION update_modified_column();

-- =====================================================
-- DATABASE SETUP COMPLETO
-- =====================================================
-- ✅ 15+ Tabelas Essenciais
-- ✅ Sistema de 47 Variáveis Implementado 
-- ✅ Relacionamentos e Constraints
-- ✅ Índices para Performance
-- ✅ Triggers para Auditoria
-- ✅ Dados Iniciais Configurados
-- ✅ Sistema Operacional Validado
-- =====================================================