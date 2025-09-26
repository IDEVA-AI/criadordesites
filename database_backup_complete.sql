-- ========================================
-- 🚀 CRIADOR DE SITES IA - DATABASE BACKUP COMPLETO
-- ========================================
-- Data de criação: 26/09/2025
-- Sistema: PostgreSQL
-- Descrição: Backup completo da estrutura e dados do banco
-- ========================================

-- Limpar banco (opcional - descomente se necessário)
-- DROP SCHEMA public CASCADE;
-- CREATE SCHEMA public;

-- ========================================
-- SEQUENCES
-- ========================================

CREATE SEQUENCE IF NOT EXISTS admin_settings_id_seq;
CREATE SEQUENCE IF NOT EXISTS admin_users_id_seq;
CREATE SEQUENCE IF NOT EXISTS alunos_id_seq;
CREATE SEQUENCE IF NOT EXISTS briefings_id_seq;
CREATE SEQUENCE IF NOT EXISTS content_sections_id_seq;
CREATE SEQUENCE IF NOT EXISTS credit_packages_id_seq;
CREATE SEQUENCE IF NOT EXISTS credit_usage_log_id_seq;
CREATE SEQUENCE IF NOT EXISTS monthly_limits_id_seq;
CREATE SEQUENCE IF NOT EXISTS partnership_plans_id_seq;
CREATE SEQUENCE IF NOT EXISTS partnership_validations_id_seq;
CREATE SEQUENCE IF NOT EXISTS projects_id_seq;
CREATE SEQUENCE IF NOT EXISTS prompts_id_seq;
CREATE SEQUENCE IF NOT EXISTS template_structures_id_seq;
CREATE SEQUENCE IF NOT EXISTS user_credits_id_seq;

-- ========================================
-- TABELAS PRINCIPAIS
-- ========================================

-- Tabela: alunos (usuários do sistema)
CREATE TABLE IF NOT EXISTS alunos (
    id integer NOT NULL DEFAULT nextval('alunos_id_seq'::regclass),
    email character varying NOT NULL,
    password character varying NOT NULL,
    name character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    profile_photo_url character varying,
    partnership_plan character varying,
    CONSTRAINT alunos_pkey PRIMARY KEY (id)
);

-- Tabela: user_credits (sistema de créditos)
CREATE TABLE IF NOT EXISTS user_credits (
    id integer NOT NULL DEFAULT nextval('user_credits_id_seq'::regclass),
    aluno_id integer NOT NULL,
    total_credits integer NOT NULL DEFAULT 0,
    used_credits integer NOT NULL DEFAULT 0,
    remaining_credits integer DEFAULT 100,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    CONSTRAINT user_credits_pkey PRIMARY KEY (id),
    CONSTRAINT user_credits_aluno_id_fkey FOREIGN KEY (aluno_id) REFERENCES alunos(id)
);

-- Tabela: admin_users (administradores)
CREATE TABLE IF NOT EXISTS admin_users (
    id integer NOT NULL DEFAULT nextval('admin_users_id_seq'::regclass),
    aluno_id integer NOT NULL,
    role character varying NOT NULL DEFAULT 'admin'::character varying,
    permissions jsonb,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    CONSTRAINT admin_users_pkey PRIMARY KEY (id),
    CONSTRAINT admin_users_aluno_id_fkey FOREIGN KEY (aluno_id) REFERENCES alunos(id)
);

-- Tabela: projects (projetos de sites)
CREATE TABLE IF NOT EXISTS projects (
    id integer NOT NULL DEFAULT nextval('projects_id_seq'::regclass),
    aluno_id integer NOT NULL,
    name character varying NOT NULL,
    client_name character varying NOT NULL,
    company_name character varying NOT NULL,
    site_type character varying NOT NULL,
    segment character varying NOT NULL,
    location character varying NOT NULL,
    email character varying,
    whatsapp character varying NOT NULL,
    business_summary text,
    business_proposal text,
    business_description text,
    site_objectives text,
    company_analysis jsonb,
    status character varying NOT NULL DEFAULT 'briefing'::character varying,
    current_step integer NOT NULL DEFAULT 1,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    completed_at timestamp without time zone,
    CONSTRAINT projects_pkey PRIMARY KEY (id),
    CONSTRAINT projects_aluno_id_alunos_id_fk FOREIGN KEY (aluno_id) REFERENCES alunos(id)
);

-- Tabela: briefings (informações estratégicas)
CREATE TABLE IF NOT EXISTS briefings (
    id integer NOT NULL DEFAULT nextval('briefings_id_seq'::regclass),
    project_id integer NOT NULL,
    site_objective text,
    target_audience text,
    differentials text,
    preferred_colors character varying,
    visual_style character varying,
    features text,
    references text,
    strategic_variables jsonb,
    primary_color character varying DEFAULT '#3B82F6'::character varying,
    secondary_color character varying DEFAULT '#10B981'::character varying,
    accent_color character varying DEFAULT '#F59E0B'::character varying,
    whatsapp_number character varying,
    email_address character varying,
    company_location character varying,
    cta1 text,
    cta2 text,
    cta3 text,
    instagram character varying,
    business_hours text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    CONSTRAINT briefings_pkey PRIMARY KEY (id),
    CONSTRAINT briefings_project_id_projects_id_fk FOREIGN KEY (project_id) REFERENCES projects(id)
);

-- Tabela: content_sections (seções de conteúdo)
CREATE TABLE IF NOT EXISTS content_sections (
    id integer NOT NULL DEFAULT nextval('content_sections_id_seq'::regclass),
    project_id integer NOT NULL,
    section_key character varying NOT NULL,
    section_name character varying NOT NULL,
    content text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    CONSTRAINT content_sections_pkey PRIMARY KEY (id),
    CONSTRAINT content_sections_project_id_projects_id_fk FOREIGN KEY (project_id) REFERENCES projects(id)
);

-- Tabela: prompts (prompts de IA gerados)
CREATE TABLE IF NOT EXISTS prompts (
    id integer NOT NULL DEFAULT nextval('prompts_id_seq'::regclass),
    project_id integer NOT NULL,
    content text NOT NULL,
    character_count integer NOT NULL,
    generated boolean NOT NULL DEFAULT true,
    prompt_light text,
    business_context text,
    prompt_type character varying DEFAULT 'complete'::character varying,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    CONSTRAINT prompts_pkey PRIMARY KEY (id),
    CONSTRAINT prompts_project_id_projects_id_fk FOREIGN KEY (project_id) REFERENCES projects(id)
);

-- Tabela: template_structures (templates de prompts)
CREATE TABLE IF NOT EXISTS template_structures (
    id integer NOT NULL DEFAULT nextval('template_structures_id_seq'::regclass),
    template_name character varying NOT NULL,
    template_type character varying NOT NULL,
    structure text NOT NULL,
    description text,
    version character varying DEFAULT '1.0'::character varying,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    CONSTRAINT template_structures_pkey PRIMARY KEY (id)
);

-- Tabela: partnership_plans (planos de parceria)
CREATE TABLE IF NOT EXISTS partnership_plans (
    id integer NOT NULL DEFAULT nextval('partnership_plans_id_seq'::regclass),
    plan_name character varying NOT NULL,
    credits_amount integer NOT NULL,
    original_price_cents integer NOT NULL,
    partnership_price_cents integer NOT NULL DEFAULT 0,
    description text,
    is_active boolean NOT NULL DEFAULT true,
    partnership_source character varying NOT NULL DEFAULT 'escola_negocios'::character varying,
    created_at timestamp without time zone DEFAULT now(),
    CONSTRAINT partnership_plans_pkey PRIMARY KEY (id)
);

-- Tabela: partnership_validations (validações de parceria)
CREATE TABLE IF NOT EXISTS partnership_validations (
    id integer NOT NULL DEFAULT nextval('partnership_validations_id_seq'::regclass),
    email character varying NOT NULL,
    cpf character varying,
    validated_name character varying NOT NULL,
    validated_email character varying NOT NULL,
    partnership_source character varying NOT NULL DEFAULT 'escola_negocios'::character varying,
    is_used boolean NOT NULL DEFAULT false,
    used_by_aluno_id integer,
    validated_at timestamp without time zone DEFAULT now(),
    used_at timestamp without time zone,
    CONSTRAINT partnership_validations_pkey PRIMARY KEY (id),
    CONSTRAINT partnership_validations_used_by_aluno_id_fkey FOREIGN KEY (used_by_aluno_id) REFERENCES alunos(id)
);

-- Tabela: credit_packages (pacotes de créditos)
CREATE TABLE IF NOT EXISTS credit_packages (
    id integer NOT NULL DEFAULT nextval('credit_packages_id_seq'::regclass),
    name character varying NOT NULL,
    credits_amount integer NOT NULL,
    price_cents integer NOT NULL,
    description text,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    CONSTRAINT credit_packages_pkey PRIMARY KEY (id)
);

-- Tabela: credit_usage_log (log de uso de créditos)
CREATE TABLE IF NOT EXISTS credit_usage_log (
    id integer NOT NULL DEFAULT nextval('credit_usage_log_id_seq'::regclass),
    aluno_id integer NOT NULL,
    project_id integer,
    operation_type character varying NOT NULL,
    credits_consumed integer NOT NULL,
    api_tokens_used integer DEFAULT 0,
    operation_details jsonb,
    created_at timestamp without time zone DEFAULT now(),
    CONSTRAINT credit_usage_log_pkey PRIMARY KEY (id),
    CONSTRAINT credit_usage_log_aluno_id_fkey FOREIGN KEY (aluno_id) REFERENCES alunos(id),
    CONSTRAINT credit_usage_log_project_id_fkey FOREIGN KEY (project_id) REFERENCES projects(id)
);

-- Tabela: monthly_limits (limites mensais)
CREATE TABLE IF NOT EXISTS monthly_limits (
    id integer NOT NULL DEFAULT nextval('monthly_limits_id_seq'::regclass),
    aluno_id integer NOT NULL,
    month character varying NOT NULL,
    projects_created integer NOT NULL DEFAULT 0,
    credits_used integer NOT NULL DEFAULT 0,
    free_projects_limit integer NOT NULL DEFAULT 5,
    bonus_credits_granted integer NOT NULL DEFAULT 0,
    is_free_tier boolean NOT NULL DEFAULT true,
    reset_date timestamp without time zone NOT NULL,
    created_at timestamp without time zone NOT NULL DEFAULT now(),
    updated_at timestamp without time zone NOT NULL DEFAULT now(),
    CONSTRAINT monthly_limits_pkey PRIMARY KEY (id),
    CONSTRAINT monthly_limits_aluno_id_fkey FOREIGN KEY (aluno_id) REFERENCES alunos(id)
);

-- Tabela: admin_settings (configurações administrativas)
CREATE TABLE IF NOT EXISTS admin_settings (
    id integer NOT NULL DEFAULT nextval('admin_settings_id_seq'::regclass),
    setting_key character varying NOT NULL,
    setting_value text,
    setting_type character varying NOT NULL,
    category character varying NOT NULL,
    description text,
    is_active boolean NOT NULL DEFAULT true,
    last_modified_by integer,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    CONSTRAINT admin_settings_pkey PRIMARY KEY (id),
    CONSTRAINT admin_settings_last_modified_by_fkey FOREIGN KEY (last_modified_by) REFERENCES alunos(id)
);

-- Tabela: sessions (sessões do Express)
CREATE TABLE IF NOT EXISTS sessions (
    sid character varying NOT NULL,
    sess jsonb NOT NULL,
    expire timestamp without time zone NOT NULL,
    CONSTRAINT sessions_pkey PRIMARY KEY (sid)
);

-- Tabela: users (usuários alternativos)
CREATE TABLE IF NOT EXISTS users (
    id character varying NOT NULL,
    email character varying,
    first_name character varying,
    last_name character varying,
    profile_image_url character varying,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    CONSTRAINT users_pkey PRIMARY KEY (id)
);

-- ========================================
-- DADOS - USUÁRIOS (ALUNOS)
-- ========================================

INSERT INTO alunos (id, email, password, name, created_at, updated_at, profile_photo_url, partnership_plan) VALUES
(1, 'agensy4b@gmail.com', '$2b$12$u8SsaWlsvT7iH5C70LHLPuGcYFiPgOM06NFar7XJXC0nZRn8cavN2', 'Julio Carvalho', '2025-07-28 14:35:21.509058', '2025-08-05 08:08:52.248', NULL, NULL),
(2, 'tgzconteudos@gmail.com', '$2b$12$jY2CbhTRxFNtv6me8RAmjeBv9NtgtvfIuWxUqFkpZrb8rQmtl.Zcy', 'Luis Gustavo Costa Iacopini', '2025-07-28 18:52:21.64266', '2025-07-28 18:52:21.64266', NULL, NULL),
(3, 'dougdferreira@proton.em', '$2b$12$scbU35YDdoETbTvKmbI11.pW/i5N3mdPkDc4h2uzGDfNL71mZicky', 'Douglas Ferreira', '2025-07-28 18:52:35.224609', '2025-07-28 18:52:35.224609', NULL, NULL),
(4, 'aaaa@gmail.com', '$2b$12$UDwmYFFqtEEPeCbSpDVD0ep86GtSuc9CtzGnXE7IRK9luZY/IkVD6', 'Igor', '2025-07-28 18:53:01.288954', '2025-07-28 18:53:01.288954', NULL, NULL),
(5, 'kaiquezxcvbnm@gmail.com', '$2b$12$oSOLCgEvhlVeMCP6skJBl.c1zt3EQrbSsq/oiMpddOGC0P0ZqaoeC', 'kaique gomes de lima', '2025-07-28 19:20:05.671832', '2025-07-28 19:20:05.671832', NULL, NULL),
(6, 'guilhermecostarc@gmail.com', '$2b$12$EKSFJSrLMigj5qqa48Yr3exk6OqbS.M3u7x1fLPP3fnbhBpgMuT8C', 'Guilherme Costa', '2025-08-05 22:30:06.370902', '2025-08-05 22:30:06.370902', NULL, NULL),
(7, 'julio@email.com', '$2b$12$AygvoIoGbTd6moKm8NrDL.nGNodpUUhEw.VEUSuu5zHVRRvQFMeii', 'Julio Cesar', '2025-08-06 14:42:57.999554', '2025-08-06 14:42:57.999554', NULL, 'smart'),
(8, 'igor.gabrielg@email.com', '$2b$12$52k4addkMfLMAfvFLIIMh.vfVV59S4JYqAuLB6qEwJ633u08j2T6y', 'Igor Gabriel', '2025-08-06 15:18:30.600709', '2025-08-06 15:18:30.600709', NULL, NULL),
(9, 'lucao@email.com', '$2b$12$gwSffHybpaws644U/aWdYeudnWkphzVmX0.eSVJCPT9C6ZnSX7qKe', 'Lucão', '2025-08-06 16:27:31.31218', '2025-08-06 16:27:31.31218', NULL, NULL),
(10, 'luis@email.com', '$2b$12$4ik9jGR.gkMPb7FYt7JwMOt6LbdSmfyxIZxh4ChD1hkN27K/JHa3y', 'Luiz', '2025-08-06 16:42:52.179014', '2025-08-06 16:42:52.179014', NULL, NULL),
(11, 'otavio@email.com', '$2b$12$RaDL3CxeZTkqZf0F1LnghOVQbOZPgRtR6uPU/tdkMX6H3rcpVxgOC', 'Otávio', '2025-08-06 17:58:47.982912', '2025-08-06 17:58:47.982912', NULL, NULL),
(12, 'douglas@email.com', '$2b$12$TJHI64JjyKvTRuw9UaHnUOVwewiWCOBZp58tSmCbxYX476NhOib6K', 'Douglas', '2025-08-06 18:15:52.828376', '2025-08-06 18:15:52.828376', NULL, NULL),
(13, 'aluno10@email.com', '$2b$12$Lps3AssNs0mJFMz91118neaiavIn12p3DIFVmsLDQwIUSycKRivjG', 'Aluno', '2025-08-09 12:02:56.499755', '2025-08-09 12:02:56.499755', NULL, NULL),
(14, 'aluno1@email.com', '$2b$12$uiAXQSUa9CB6Hkqw9RWrleTK2EwLVml8qOsT5RG3t90ITR8XXgdw.', 'Aluno 1', '2025-08-09 12:21:15.882894', '2025-08-09 12:21:15.882894', NULL, 'smart'),
(15, 'aluno@email.com', '$2b$12$0YS9TpA0oobyTEIHiqhYB.UfRkDB5gEGwNhc.Q.T5cpDz9hEYJbHq', 'Aluno', '2025-08-11 19:49:36.044419', '2025-08-11 19:49:36.044419', NULL, 'smart'),
(16, 'juliocgc7@gmail.com', '$2b$12$UrwwZlGaL8Z1fJURqfKOXeX1AAsD2r2g9fGnvvUgJ0d8Y3eKdKjUu', 'Luciene', '2025-09-14 13:07:10.10103', '2025-09-14 13:07:10.10103', NULL, NULL),
(17, 'gestao@ideva.ai', '$2b$12$JLeuwc1jBxK0NYvr5v1m5OLoXxtVglx6UKlEspHaukL8oEhiN5T4C', 'iDEVA Admin', '2025-09-26 08:17:43.272423', '2025-09-26 08:21:33.539433', NULL, 'admin');

-- ========================================
-- DADOS - CRÉDITOS DOS USUÁRIOS
-- ========================================

INSERT INTO user_credits (id, aluno_id, total_credits, used_credits, remaining_credits, created_at, updated_at) VALUES
(1, 1, 200, 90, 110, '2025-08-05 10:08:46.231942', '2025-09-09 01:32:05.21'),
(2, 6, 200, 100, 100, '2025-08-05 22:30:06.8601', '2025-08-05 22:49:53.605'),
(3, 7, 200, 110, 90, '2025-08-06 14:46:48.163697', '2025-08-12 08:44:20.63'),
(4, 8, 200, 0, 200, '2025-08-06 15:18:40.63374', '2025-08-06 15:18:40.63374'),
(5, 9, 200, 50, 200, '2025-08-06 16:28:01.212401', '2025-08-06 17:42:54.002'),
(6, 10, 200, 35, 165, '2025-08-06 16:44:11.641612', '2025-08-09 23:32:50.781'),
(7, 11, 200, 0, 200, '2025-08-06 17:59:39.061903', '2025-08-06 17:59:39.061903'),
(8, 12, 200, 0, 200, '2025-08-06 18:16:40.034701', '2025-08-06 18:16:40.034701'),
(9, 13, 200, 0, 200, '2025-08-09 12:03:10.243494', '2025-08-09 12:03:10.243494'),
(10, 14, 200, 70, 130, '2025-08-09 12:21:27.855584', '2025-08-09 14:54:39.394'),
(11, 15, 200, 45, 155, '2025-08-11 19:50:08.203174', '2025-08-11 20:00:15.223'),
(12, 2, 100, 40, 60, '2025-09-02 20:09:16.213056', '2025-09-02 20:32:46.249'),
(13, 16, 100, 35, 65, '2025-09-14 13:07:12.732398', '2025-09-14 13:12:23.311'),
(14, 17, 999999999, 0, 999999999, '2025-09-26 08:17:53.823644', '2025-09-26 08:21:41.459236');

-- ========================================
-- DADOS - ADMINISTRADORES
-- ========================================

INSERT INTO admin_users (id, aluno_id, role, permissions, is_active, created_at, updated_at) VALUES
(1, 17, 'super_admin', '{"all": true, "manage_users": true, "manage_system": true, "manage_credits": true, "manage_templates": true}', true, '2025-09-26 08:17:52.704585', '2025-09-26 08:17:52.704585');

-- ========================================
-- DADOS - TEMPLATES DE PROMPTS
-- ========================================

INSERT INTO template_structures (id, template_name, template_type, structure, description, version, is_active, created_at, updated_at) VALUES
(6, 'MetaPrompt Universal V3.2 - Gerador de Site', 'v32-generator', '# **🚀 MetaPrompt Universal V3.2 - Gerador de Site**

## **🚫 REGRAS INQUEBRÁVEIS - OBRIGATÓRIO SEGUIR SEM EXCEÇÃO**

1. Jamais gere a cor de fundo dos botões igual à cor do texto. Caso detecte conflito, escolha combinações alternativas ou solicite revisão. Evite usar sombra em textos.
2. Jamais utilize emoticons; use sempre imagens ou ícones apropriados e profissionais.
3. Jamais gere formulários em qualquer seção do site.
4. Jamais sobrecarregue as seções com conteúdos repetitivos ou redundantes.
5. Gere o conteúdo com fluxo progressivo, construindo valor de forma lógica e crescente nas seções (marca, serviços, diferenciais etc).
6. Jamais gere conteúdo fora do contexto informado. Trabalhe exclusivamente com as informações fornecidas, raciocinando e criando conteúdo estritamente baseado nelas.
7. Se alguma regra for ameaçada de quebra, o agente deve interromper a geração, corrigir ou solicitar ajustes — nenhuma exceção será tolerada.

---

Você é um especialista em desenvolvimento web, UI Design, UX Design, e copywriting persuasivo. Gere um site institucional completo, responsivo e otimizado para conversão baseado nas variáveis fornecidas.', 'Template avançado para sites de alta conversão com foco em WhatsApp integration e design system completo. Inclui todas as variáveis V3.0 mais otimizações de performance e conversão.', '3.1', true, '2025-07-31 14:18:43.020534', '2025-07-31 14:18:43.020534'),
(9, 'MetaPrompt Universal V3.1 Pro - Alta Conversão', 'v31-conversion', '# 🚀 MetaPrompt Universal V3.1 Pro - Prompt Leve + Contexto

Você é um **desenvolvedor web especialista** que **DOMINA completamente** a criação de sites de alta conversão.

## 📋 SISTEMA DUAL - COMO USAR

### MÉTODO DE TRABALHO:
1. **LEIA PRIMEIRO** o arquivo "contexto-negocio.md" fornecido
2. **APLIQUE** todas as 18 variáveis estratégicas do contexto
3. **CRIE** um site focado em conversão máxima
4. **TESTE** mentalmente cada elemento de conversão', 'Template V3.1 Pro focado em alta conversão com prompt leve e contexto estruturado para máxima eficiência.', '3.1', true, '2025-08-04 16:32:05.625663', '2025-08-04 16:32:05.625663');

-- ========================================
-- DADOS - PLANOS DE PARCERIA
-- ========================================

INSERT INTO partnership_plans (id, plan_name, credits_amount, original_price_cents, partnership_price_cents, description, is_active, partnership_source, created_at) VALUES
(4, 'smart', 200, 3600, 2700, 'Plano Smart - Ideal para começar • 200 créditos • 5 requisições', true, 'escola_negocios', '2025-08-06 15:05:13.278022'),
(5, 'pro', 576, 8640, 4900, 'Plano Pro - Para projetos maiores • 576 créditos (480 + 20% bônus) • 14 requisições', true, 'escola_negocios', '2025-08-06 15:05:13.278022'),
(6, 'plus', 1400, 18000, 9700, 'Plano Plus - Para profissionais • 1.400 créditos (1.000 + 40% bônus) • 35 requisições', true, 'escola_negocios', '2025-08-06 15:05:13.278022'),
(7, 'admin', 999999999, 0, 0, 'Plano Administrativo - Créditos Infinitos • Acesso total ao sistema • Uso ilimitado', true, 'sistema_interno', '2025-09-26 08:21:32.402021');

-- ========================================
-- DADOS - VALIDAÇÕES DE PARCERIA
-- ========================================

INSERT INTO partnership_validations (id, email, cpf, validated_name, validated_email, partnership_source, is_used, used_by_aluno_id, validated_at, used_at) VALUES
(19, 'aluno@email.com', NULL, 'Aluno', 'aluno@email.com', 'escola_negocios', true, 15, '2025-08-11 19:49:14.15611', '2025-08-11 19:49:36.066');

-- ========================================
-- ATUALIZAR SEQUENCES
-- ========================================

SELECT setval('alunos_id_seq', (SELECT MAX(id) FROM alunos));
SELECT setval('user_credits_id_seq', (SELECT MAX(id) FROM user_credits));
SELECT setval('admin_users_id_seq', (SELECT MAX(id) FROM admin_users));
SELECT setval('template_structures_id_seq', (SELECT MAX(id) FROM template_structures));
SELECT setval('partnership_plans_id_seq', (SELECT MAX(id) FROM partnership_plans));
SELECT setval('partnership_validations_id_seq', (SELECT MAX(id) FROM partnership_validations));

-- ========================================
-- ÍNDICES PARA PERFORMANCE
-- ========================================

CREATE INDEX IF NOT EXISTS idx_alunos_email ON alunos(email);
CREATE INDEX IF NOT EXISTS idx_user_credits_aluno_id ON user_credits(aluno_id);
CREATE INDEX IF NOT EXISTS idx_projects_aluno_id ON projects(aluno_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_sessions_expire ON sessions(expire);

-- ========================================
-- COMENTÁRIOS FINAIS
-- ========================================

COMMENT ON DATABASE postgres IS 'Criador de Sites IA - SaaS Platform Database';
COMMENT ON TABLE alunos IS 'Usuários registrados no sistema';
COMMENT ON TABLE user_credits IS 'Sistema de créditos dos usuários';
COMMENT ON TABLE admin_users IS 'Usuários com privilégios administrativos';
COMMENT ON TABLE projects IS 'Projetos de sites criados pelos usuários';
COMMENT ON TABLE template_structures IS 'Templates de prompts para geração de sites';
COMMENT ON TABLE partnership_plans IS 'Planos disponíveis para parcerias educacionais';

-- ========================================
-- FIM DO BACKUP
-- ========================================
-- ✅ Backup completo criado com sucesso!
-- 📊 Dados incluídos:
--   • 17 usuários (incluindo admin iDEVA)
--   • 14 registros de créditos  
--   • 1 super administrador
--   • 2 templates de prompt ativos
--   • 4 planos de parceria
--   • 1 validação de parceria
-- 🚀 Sistema pronto para replicação!