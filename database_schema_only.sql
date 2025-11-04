-- ================================================
-- SCHEMA DO BANCO DE DADOS - APENAS ESTRUTURA
-- ================================================
-- Criador de Sites IA
-- Data: 2025-11-04 13:41:06
-- 
-- USE ESTE ARQUIVO PRIMEIRO para criar as tabelas
-- Depois use database_data_only.sql para inserir dados
-- ================================================

SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;

--
-- PostgreSQL database dump
--

-- Dumped from database version 16.9 (165f042)
-- Dumped by pg_dump version 16.9

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public.user_credits DROP CONSTRAINT IF EXISTS user_credits_aluno_id_fkey;
ALTER TABLE IF EXISTS ONLY public.prompts DROP CONSTRAINT IF EXISTS prompts_project_id_projects_id_fk;
ALTER TABLE IF EXISTS ONLY public.projects DROP CONSTRAINT IF EXISTS projects_aluno_id_alunos_id_fk;
ALTER TABLE IF EXISTS ONLY public.partnership_validations DROP CONSTRAINT IF EXISTS partnership_validations_used_by_aluno_id_fkey;
ALTER TABLE IF EXISTS ONLY public.monthly_limits DROP CONSTRAINT IF EXISTS monthly_limits_aluno_id_fkey;
ALTER TABLE IF EXISTS ONLY public.credit_usage_log DROP CONSTRAINT IF EXISTS credit_usage_log_project_id_fkey;
ALTER TABLE IF EXISTS ONLY public.credit_usage_log DROP CONSTRAINT IF EXISTS credit_usage_log_aluno_id_fkey;
ALTER TABLE IF EXISTS ONLY public.content_sections DROP CONSTRAINT IF EXISTS content_sections_project_id_projects_id_fk;
ALTER TABLE IF EXISTS ONLY public.briefings DROP CONSTRAINT IF EXISTS briefings_project_id_projects_id_fk;
ALTER TABLE IF EXISTS ONLY public.admin_users DROP CONSTRAINT IF EXISTS admin_users_aluno_id_fkey;
ALTER TABLE IF EXISTS ONLY public.admin_settings DROP CONSTRAINT IF EXISTS admin_settings_last_modified_by_fkey;
DROP INDEX IF EXISTS public."IDX_session_expire";
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_pkey;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_email_unique;
ALTER TABLE IF EXISTS ONLY public.user_credits DROP CONSTRAINT IF EXISTS user_credits_pkey;
ALTER TABLE IF EXISTS ONLY public.template_structures DROP CONSTRAINT IF EXISTS template_structures_template_name_key;
ALTER TABLE IF EXISTS ONLY public.template_structures DROP CONSTRAINT IF EXISTS template_structures_pkey;
ALTER TABLE IF EXISTS ONLY public.sessions DROP CONSTRAINT IF EXISTS sessions_pkey;
ALTER TABLE IF EXISTS ONLY public.prompts DROP CONSTRAINT IF EXISTS prompts_pkey;
ALTER TABLE IF EXISTS ONLY public.projects DROP CONSTRAINT IF EXISTS projects_pkey;
ALTER TABLE IF EXISTS ONLY public.partnership_validations DROP CONSTRAINT IF EXISTS partnership_validations_pkey;
ALTER TABLE IF EXISTS ONLY public.partnership_plans DROP CONSTRAINT IF EXISTS partnership_plans_pkey;
ALTER TABLE IF EXISTS ONLY public.monthly_limits DROP CONSTRAINT IF EXISTS monthly_limits_pkey;
ALTER TABLE IF EXISTS ONLY public.credit_usage_log DROP CONSTRAINT IF EXISTS credit_usage_log_pkey;
ALTER TABLE IF EXISTS ONLY public.credit_packages DROP CONSTRAINT IF EXISTS credit_packages_pkey;
ALTER TABLE IF EXISTS ONLY public.content_sections DROP CONSTRAINT IF EXISTS content_sections_pkey;
ALTER TABLE IF EXISTS ONLY public.briefings DROP CONSTRAINT IF EXISTS briefings_pkey;
ALTER TABLE IF EXISTS ONLY public.alunos DROP CONSTRAINT IF EXISTS alunos_pkey;
ALTER TABLE IF EXISTS ONLY public.alunos DROP CONSTRAINT IF EXISTS alunos_email_key;
ALTER TABLE IF EXISTS ONLY public.admin_users DROP CONSTRAINT IF EXISTS admin_users_pkey;
ALTER TABLE IF EXISTS ONLY public.admin_settings DROP CONSTRAINT IF EXISTS admin_settings_setting_key_key;
ALTER TABLE IF EXISTS ONLY public.admin_settings DROP CONSTRAINT IF EXISTS admin_settings_pkey;
ALTER TABLE IF EXISTS public.user_credits ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.template_structures ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.prompts ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.projects ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.partnership_validations ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.partnership_plans ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.monthly_limits ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.credit_usage_log ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.credit_packages ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.content_sections ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.briefings ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.alunos ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.admin_users ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.admin_settings ALTER COLUMN id DROP DEFAULT;
DROP TABLE IF EXISTS public.users;
DROP SEQUENCE IF EXISTS public.user_credits_id_seq;
DROP TABLE IF EXISTS public.user_credits;
DROP SEQUENCE IF EXISTS public.template_structures_id_seq;
DROP TABLE IF EXISTS public.template_structures;
DROP TABLE IF EXISTS public.sessions;
DROP SEQUENCE IF EXISTS public.prompts_id_seq;
DROP TABLE IF EXISTS public.prompts;
DROP SEQUENCE IF EXISTS public.projects_id_seq;
DROP TABLE IF EXISTS public.projects;
DROP SEQUENCE IF EXISTS public.partnership_validations_id_seq;
DROP TABLE IF EXISTS public.partnership_validations;
DROP SEQUENCE IF EXISTS public.partnership_plans_id_seq;
DROP TABLE IF EXISTS public.partnership_plans;
DROP SEQUENCE IF EXISTS public.monthly_limits_id_seq;
DROP TABLE IF EXISTS public.monthly_limits;
DROP SEQUENCE IF EXISTS public.credit_usage_log_id_seq;
DROP TABLE IF EXISTS public.credit_usage_log;
DROP SEQUENCE IF EXISTS public.credit_packages_id_seq;
DROP TABLE IF EXISTS public.credit_packages;
DROP SEQUENCE IF EXISTS public.content_sections_id_seq;
DROP TABLE IF EXISTS public.content_sections;
DROP SEQUENCE IF EXISTS public.briefings_id_seq;
DROP TABLE IF EXISTS public.briefings;
DROP SEQUENCE IF EXISTS public.alunos_id_seq;
DROP TABLE IF EXISTS public.alunos;
DROP SEQUENCE IF EXISTS public.admin_users_id_seq;
DROP TABLE IF EXISTS public.admin_users;
DROP SEQUENCE IF EXISTS public.admin_settings_id_seq;
DROP TABLE IF EXISTS public.admin_settings;
DROP FUNCTION IF EXISTS public.test_briefing_colors();
DROP SCHEMA IF EXISTS public;
--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA public;


--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON SCHEMA public IS 'standard public schema';


--
-- Name: test_briefing_colors(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.test_briefing_colors() RETURNS TABLE(project_id integer, primary_color character varying, secondary_color character varying, accent_color character varying)
    LANGUAGE plpgsql
    AS $$
BEGIN
    RETURN QUERY 
    SELECT b.project_id, b.primary_color, b.secondary_color, b.accent_color 
    FROM briefings b 
    WHERE b.project_id IS NOT NULL 
    ORDER BY b.id DESC 
    LIMIT 5;
END;
$$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: admin_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.admin_settings (
    id integer NOT NULL,
    setting_key character varying(100) NOT NULL,
    setting_value text,
    setting_type character varying(50) NOT NULL,
    category character varying(50) NOT NULL,
    description text,
    is_active boolean DEFAULT true NOT NULL,
    last_modified_by integer,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


--
-- Name: admin_settings_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.admin_settings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: admin_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.admin_settings_id_seq OWNED BY public.admin_settings.id;


--
-- Name: admin_users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.admin_users (
    id integer NOT NULL,
    aluno_id integer NOT NULL,
    role character varying(50) DEFAULT 'admin'::character varying NOT NULL,
    permissions jsonb,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


--
-- Name: admin_users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.admin_users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: admin_users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.admin_users_id_seq OWNED BY public.admin_users.id;


--
-- Name: alunos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.alunos (
    id integer NOT NULL,
    email character varying NOT NULL,
    password character varying NOT NULL,
    name character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    profile_photo_url character varying(500),
    partnership_plan character varying
);


--
-- Name: alunos_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.alunos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: alunos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.alunos_id_seq OWNED BY public.alunos.id;


--
-- Name: briefings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.briefings (
    id integer NOT NULL,
    project_id integer NOT NULL,
    site_objective text,
    target_audience text,
    differentials text,
    preferred_colors character varying,
    visual_style character varying,
    features text,
    "references" text,
    strategic_variables jsonb,
    primary_color character varying DEFAULT '#3B82F6'::character varying,
    secondary_color character varying DEFAULT '#10B981'::character varying,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    accent_color character varying DEFAULT '#F59E0B'::character varying,
    whatsapp_number character varying(255),
    email_address character varying(255),
    company_location character varying(255),
    cta1 text,
    cta2 text,
    cta3 text,
    instagram character varying(255),
    business_hours text
);


--
-- Name: briefings_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.briefings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: briefings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.briefings_id_seq OWNED BY public.briefings.id;


--
-- Name: content_sections; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.content_sections (
    id integer NOT NULL,
    project_id integer NOT NULL,
    section_key character varying NOT NULL,
    section_name character varying NOT NULL,
    content text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


--
-- Name: content_sections_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.content_sections_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: content_sections_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.content_sections_id_seq OWNED BY public.content_sections.id;


--
-- Name: credit_packages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.credit_packages (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    credits_amount integer NOT NULL,
    price_cents integer NOT NULL,
    description text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


--
-- Name: credit_packages_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.credit_packages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: credit_packages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.credit_packages_id_seq OWNED BY public.credit_packages.id;


--
-- Name: credit_usage_log; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.credit_usage_log (
    id integer NOT NULL,
    aluno_id integer NOT NULL,
    project_id integer,
    operation_type character varying(50) NOT NULL,
    credits_consumed integer NOT NULL,
    api_tokens_used integer DEFAULT 0,
    operation_details jsonb,
    created_at timestamp without time zone DEFAULT now()
);


--
-- Name: credit_usage_log_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.credit_usage_log_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: credit_usage_log_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.credit_usage_log_id_seq OWNED BY public.credit_usage_log.id;


--
-- Name: monthly_limits; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.monthly_limits (
    id integer NOT NULL,
    aluno_id integer NOT NULL,
    month character varying(7) NOT NULL,
    projects_created integer DEFAULT 0 NOT NULL,
    credits_used integer DEFAULT 0 NOT NULL,
    free_projects_limit integer DEFAULT 5 NOT NULL,
    bonus_credits_granted integer DEFAULT 0 NOT NULL,
    is_free_tier boolean DEFAULT true NOT NULL,
    reset_date timestamp without time zone NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: monthly_limits_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.monthly_limits_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: monthly_limits_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.monthly_limits_id_seq OWNED BY public.monthly_limits.id;


--
-- Name: partnership_plans; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.partnership_plans (
    id integer NOT NULL,
    plan_name character varying(50) NOT NULL,
    credits_amount integer NOT NULL,
    original_price_cents integer NOT NULL,
    partnership_price_cents integer DEFAULT 0 NOT NULL,
    description text,
    is_active boolean DEFAULT true NOT NULL,
    partnership_source character varying(100) DEFAULT 'escola_negocios'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);


--
-- Name: partnership_plans_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.partnership_plans_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: partnership_plans_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.partnership_plans_id_seq OWNED BY public.partnership_plans.id;


--
-- Name: partnership_validations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.partnership_validations (
    id integer NOT NULL,
    email character varying(255) NOT NULL,
    cpf character varying(14),
    validated_name character varying(255) NOT NULL,
    validated_email character varying(255) NOT NULL,
    partnership_source character varying(100) DEFAULT 'escola_negocios'::character varying NOT NULL,
    is_used boolean DEFAULT false NOT NULL,
    used_by_aluno_id integer,
    validated_at timestamp without time zone DEFAULT now(),
    used_at timestamp without time zone
);


--
-- Name: partnership_validations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.partnership_validations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: partnership_validations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.partnership_validations_id_seq OWNED BY public.partnership_validations.id;


--
-- Name: projects; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.projects (
    id integer NOT NULL,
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
    status character varying DEFAULT 'briefing'::character varying NOT NULL,
    current_step integer DEFAULT 1 NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    completed_at timestamp without time zone
);


--
-- Name: projects_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.projects_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: projects_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.projects_id_seq OWNED BY public.projects.id;


--
-- Name: prompts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.prompts (
    id integer NOT NULL,
    project_id integer NOT NULL,
    content text NOT NULL,
    character_count integer NOT NULL,
    generated boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    prompt_light text,
    business_context text,
    prompt_type character varying(20) DEFAULT 'complete'::character varying
);


--
-- Name: prompts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.prompts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: prompts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.prompts_id_seq OWNED BY public.prompts.id;


--
-- Name: sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sessions (
    sid character varying NOT NULL,
    sess jsonb NOT NULL,
    expire timestamp without time zone NOT NULL
);


--
-- Name: template_structures; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.template_structures (
    id integer NOT NULL,
    template_name character varying(100) NOT NULL,
    template_type character varying(50) NOT NULL,
    structure text NOT NULL,
    description text,
    version character varying(20) DEFAULT '1.0'::character varying,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


--
-- Name: template_structures_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.template_structures_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: template_structures_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.template_structures_id_seq OWNED BY public.template_structures.id;


--
-- Name: user_credits; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_credits (
    id integer NOT NULL,
    aluno_id integer NOT NULL,
    total_credits integer DEFAULT 0 NOT NULL,
    used_credits integer DEFAULT 0 NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    remaining_credits integer DEFAULT 100
);


--
-- Name: user_credits_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.user_credits_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: user_credits_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.user_credits_id_seq OWNED BY public.user_credits.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id character varying NOT NULL,
    email character varying,
    first_name character varying,
    last_name character varying,
    profile_image_url character varying,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


--
-- Name: admin_settings id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_settings ALTER COLUMN id SET DEFAULT nextval('public.admin_settings_id_seq'::regclass);


--
-- Name: admin_users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_users ALTER COLUMN id SET DEFAULT nextval('public.admin_users_id_seq'::regclass);


--
-- Name: alunos id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.alunos ALTER COLUMN id SET DEFAULT nextval('public.alunos_id_seq'::regclass);


--
-- Name: briefings id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.briefings ALTER COLUMN id SET DEFAULT nextval('public.briefings_id_seq'::regclass);


--
-- Name: content_sections id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.content_sections ALTER COLUMN id SET DEFAULT nextval('public.content_sections_id_seq'::regclass);


--
-- Name: credit_packages id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.credit_packages ALTER COLUMN id SET DEFAULT nextval('public.credit_packages_id_seq'::regclass);


--
-- Name: credit_usage_log id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.credit_usage_log ALTER COLUMN id SET DEFAULT nextval('public.credit_usage_log_id_seq'::regclass);


--
-- Name: monthly_limits id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.monthly_limits ALTER COLUMN id SET DEFAULT nextval('public.monthly_limits_id_seq'::regclass);


--
-- Name: partnership_plans id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.partnership_plans ALTER COLUMN id SET DEFAULT nextval('public.partnership_plans_id_seq'::regclass);


--
-- Name: partnership_validations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.partnership_validations ALTER COLUMN id SET DEFAULT nextval('public.partnership_validations_id_seq'::regclass);


--
-- Name: projects id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.projects ALTER COLUMN id SET DEFAULT nextval('public.projects_id_seq'::regclass);


--
-- Name: prompts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prompts ALTER COLUMN id SET DEFAULT nextval('public.prompts_id_seq'::regclass);


--
-- Name: template_structures id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.template_structures ALTER COLUMN id SET DEFAULT nextval('public.template_structures_id_seq'::regclass);


--
-- Name: user_credits id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_credits ALTER COLUMN id SET DEFAULT nextval('public.user_credits_id_seq'::regclass);


--
-- Name: admin_settings admin_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_settings
    ADD CONSTRAINT admin_settings_pkey PRIMARY KEY (id);


--
-- Name: admin_settings admin_settings_setting_key_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_settings
    ADD CONSTRAINT admin_settings_setting_key_key UNIQUE (setting_key);


--
-- Name: admin_users admin_users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_users
    ADD CONSTRAINT admin_users_pkey PRIMARY KEY (id);


--
-- Name: alunos alunos_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.alunos
    ADD CONSTRAINT alunos_email_key UNIQUE (email);


--
-- Name: alunos alunos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.alunos
    ADD CONSTRAINT alunos_pkey PRIMARY KEY (id);


--
-- Name: briefings briefings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.briefings
    ADD CONSTRAINT briefings_pkey PRIMARY KEY (id);


--
-- Name: content_sections content_sections_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.content_sections
    ADD CONSTRAINT content_sections_pkey PRIMARY KEY (id);


--
-- Name: credit_packages credit_packages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.credit_packages
    ADD CONSTRAINT credit_packages_pkey PRIMARY KEY (id);


--
-- Name: credit_usage_log credit_usage_log_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.credit_usage_log
    ADD CONSTRAINT credit_usage_log_pkey PRIMARY KEY (id);


--
-- Name: monthly_limits monthly_limits_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.monthly_limits
    ADD CONSTRAINT monthly_limits_pkey PRIMARY KEY (id);


--
-- Name: partnership_plans partnership_plans_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.partnership_plans
    ADD CONSTRAINT partnership_plans_pkey PRIMARY KEY (id);


--
-- Name: partnership_validations partnership_validations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.partnership_validations
    ADD CONSTRAINT partnership_validations_pkey PRIMARY KEY (id);


--
-- Name: projects projects_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT projects_pkey PRIMARY KEY (id);


--
-- Name: prompts prompts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prompts
    ADD CONSTRAINT prompts_pkey PRIMARY KEY (id);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (sid);


--
-- Name: template_structures template_structures_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.template_structures
    ADD CONSTRAINT template_structures_pkey PRIMARY KEY (id);


--
-- Name: template_structures template_structures_template_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.template_structures
    ADD CONSTRAINT template_structures_template_name_key UNIQUE (template_name);


--
-- Name: user_credits user_credits_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_credits
    ADD CONSTRAINT user_credits_pkey PRIMARY KEY (id);


--
-- Name: users users_email_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_unique UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: IDX_session_expire; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_session_expire" ON public.sessions USING btree (expire);


--
-- Name: admin_settings admin_settings_last_modified_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_settings
    ADD CONSTRAINT admin_settings_last_modified_by_fkey FOREIGN KEY (last_modified_by) REFERENCES public.alunos(id);


--
-- Name: admin_users admin_users_aluno_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_users
    ADD CONSTRAINT admin_users_aluno_id_fkey FOREIGN KEY (aluno_id) REFERENCES public.alunos(id);


--
-- Name: briefings briefings_project_id_projects_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.briefings
    ADD CONSTRAINT briefings_project_id_projects_id_fk FOREIGN KEY (project_id) REFERENCES public.projects(id);


--
-- Name: content_sections content_sections_project_id_projects_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.content_sections
    ADD CONSTRAINT content_sections_project_id_projects_id_fk FOREIGN KEY (project_id) REFERENCES public.projects(id);


--
-- Name: credit_usage_log credit_usage_log_aluno_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.credit_usage_log
    ADD CONSTRAINT credit_usage_log_aluno_id_fkey FOREIGN KEY (aluno_id) REFERENCES public.alunos(id);


--
-- Name: credit_usage_log credit_usage_log_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.credit_usage_log
    ADD CONSTRAINT credit_usage_log_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.projects(id);


--
-- Name: monthly_limits monthly_limits_aluno_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.monthly_limits
    ADD CONSTRAINT monthly_limits_aluno_id_fkey FOREIGN KEY (aluno_id) REFERENCES public.alunos(id);


--
-- Name: partnership_validations partnership_validations_used_by_aluno_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.partnership_validations
    ADD CONSTRAINT partnership_validations_used_by_aluno_id_fkey FOREIGN KEY (used_by_aluno_id) REFERENCES public.alunos(id);


--
-- Name: projects projects_aluno_id_alunos_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT projects_aluno_id_alunos_id_fk FOREIGN KEY (aluno_id) REFERENCES public.alunos(id);


--
-- Name: prompts prompts_project_id_projects_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prompts
    ADD CONSTRAINT prompts_project_id_projects_id_fk FOREIGN KEY (project_id) REFERENCES public.projects(id);


--
-- Name: user_credits user_credits_aluno_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_credits
    ADD CONSTRAINT user_credits_aluno_id_fkey FOREIGN KEY (aluno_id) REFERENCES public.alunos(id);


--
-- PostgreSQL database dump complete
--

