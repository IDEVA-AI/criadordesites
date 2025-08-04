import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  serial,
  boolean,
  integer,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Alunos (Students) table for authentication
export const alunos = pgTable("alunos", {
  id: serial("id").primaryKey(),
  email: varchar("email").unique().notNull(),
  password: varchar("password").notNull(),
  name: varchar("name").notNull(),
  profilePhotoUrl: varchar("profile_photo_url", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Projects table
export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  alunoId: integer("aluno_id").notNull().references(() => alunos.id),
  name: varchar("name").notNull(),
  clientName: varchar("client_name").notNull(),
  companyName: varchar("company_name").notNull(),
  siteType: varchar("site_type").notNull(), // 'corporativo' | 'servicos' | 'curso_online'
  segment: varchar("segment").notNull(),
  location: varchar("location").notNull(),
  email: varchar("email"),
  whatsapp: varchar("whatsapp").notNull(),
  businessSummary: text("business_summary"),
  businessProposal: text("business_proposal"),
  businessDescription: text("business_description"),
  siteObjectives: text("site_objectives"),
  companyAnalysis: jsonb("company_analysis"),
  status: varchar("status").notNull().default("briefing"), // 'briefing' | 'conteudo' | 'prompt' | 'concluido'
  currentStep: integer("current_step").notNull().default(1), // 1, 2, 3
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Briefing data table
export const briefings = pgTable("briefings", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => projects.id),
  siteObjective: text("site_objective"),
  targetAudience: text("target_audience"),
  differentials: text("differentials"),
  preferredColors: varchar("preferred_colors"),
  visualStyle: varchar("visual_style"),
  features: text("features"),
  references: text("references"),
  strategicVariables: jsonb("strategic_variables"), // 18 variáveis estratégicas preenchidas pela IA
  primaryColor: varchar("primary_color").default("#3B82F6"), // Cor primária do site  
  secondaryColor: varchar("secondary_color").default("#10B981"), // Cor secundária do site
  accentColor: varchar("accent_color").default("#F59E0B"), // Cor de destaque/ação
  whatsappNumber: varchar("whatsapp_number"), // Número do WhatsApp
  emailAddress: varchar("email_address"), // Email de contato
  companyLocation: varchar("company_location"), // Localização da empresa
  cta1: text("cta1"), // Call-to-Action 1
  cta2: text("cta2"), // Call-to-Action 2
  cta3: text("cta3"), // Call-to-Action 3
  instagram: varchar("instagram"), // Instagram da empresa
  businessHours: text("business_hours"), // Horário de funcionamento
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Content sections table
export const contentSections = pgTable("content_sections", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => projects.id),
  sectionKey: varchar("section_key").notNull(), // 'home', 'sobre', 'servicos', etc.
  sectionName: varchar("section_name").notNull(),
  content: text("content"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Final prompts table
export const prompts = pgTable("prompts", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => projects.id),
  content: text("content").notNull(),
  promptLight: text("prompt_light"), // Prompt leve para usar com contexto separado
  businessContext: text("business_context"), // Contexto do negócio separado
  promptType: varchar("prompt_type").default("complete"), // 'complete' | 'light'
  characterCount: integer("character_count").notNull(),
  generated: boolean("generated").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Template structures table
export const templateStructures = pgTable("template_structures", {
  id: serial("id").primaryKey(),
  templateName: varchar("template_name", { length: 100 }).notNull().unique(),
  templateType: varchar("template_type", { length: 50 }).notNull(), // 'completo', 'enxuto', 'v2', 'v2-coding'
  structure: text("structure").notNull(), // Template content structure
  description: text("description"),
  version: varchar("version", { length: 20 }).default("1.0"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Authentication schemas
export const insertAlunoSchema = createInsertSchema(alunos).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
});

export const registerSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  validationCode: z.string().min(1, "Código de validação é obrigatório"),
});

// Project schemas
export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  completedAt: true,
});

export const insertBriefingSchema = createInsertSchema(briefings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertContentSectionSchema = createInsertSchema(contentSections).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});



export const insertPromptSchema = createInsertSchema(prompts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  characterCount: z.number().optional(),
});

export const insertTemplateStructureSchema = createInsertSchema(templateStructures).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type InsertAluno = z.infer<typeof insertAlunoSchema>;
export type Aluno = typeof alunos.$inferSelect;
export type LoginData = z.infer<typeof loginSchema>;
export type RegisterData = z.infer<typeof registerSchema>;
// Removed User types - using Aluno instead
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;
export type InsertBriefing = z.infer<typeof insertBriefingSchema>;
export type Briefing = typeof briefings.$inferSelect;
export type InsertContentSection = z.infer<typeof insertContentSectionSchema>;
export type ContentSection = typeof contentSections.$inferSelect;

export type InsertPrompt = z.infer<typeof insertPromptSchema>;
export type Prompt = typeof prompts.$inferSelect;

export type InsertTemplateStructure = z.infer<typeof insertTemplateStructureSchema>;
export type TemplateStructure = typeof templateStructures.$inferSelect;

// Strategic Variables Schema (18 variáveis estratégicas universais)
export const strategicVariablesSchema = z.object({
  // CORE BUSINESS (1-6)
  what_i_offer: z.string().describe("O que eu ofereço - Descrição clara dos serviços/produtos"),
  business_sector: z.string().describe("Setor de atuação - Área específica de mercado"),
  competitive_differential: z.string().describe("Diferencial competitivo principal"),
  target_audience: z.string().describe("Público-alvo (perfis, segmentos)"),
  audience_challenges: z.string().describe("Desafios/dores do público"),
  audience_aspirations: z.string().describe("Desejos/aspirações do público"),
  
  // BRAND IDENTITY (7-12)
  brand_voice: z.string().describe("Tom de voz/personalidade de marca"),
  strategic_objective: z.string().describe("Objetivo estratégico da marca (posicionamento)"),
  core_philosophy: z.string().describe("Filosofia ou crença central da marca"),
  delivery_model: z.string().describe("Modelo de entrega/abordagem metodológica"),
  social_proof: z.string().describe("Prova social/validação"),
  non_negotiable_values: z.string().describe("Valores inegociáveis/o que não fazemos"),
  
  // MARKET POSITIONING (13-18)
  market_context: z.string().describe("Contexto de mercado"),
  final_promise: z.string().describe("Promessa final/transformação entregue"),
  common_objections: z.string().describe("Objeções mais comuns dos clientes"),
  desired_emotion: z.string().describe("Emoção que queremos despertar"),
  third_service: z.string().optional().describe("Terceiro serviço/diferencial adicional"),
  average_ticket: z.string().describe("Ticket médio/faixa de preços")
});

export type StrategicVariables = z.infer<typeof strategicVariablesSchema>;
