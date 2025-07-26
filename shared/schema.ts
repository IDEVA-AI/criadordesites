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
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Projects table with expanded template variables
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
  
  // Variáveis contextuais básicas
  businessSummary: text("business_summary"),
  businessProposal: text("business_proposal"),
  businessDescription: text("business_description"),
  siteObjectives: text("site_objectives"),
  
  // Variáveis contextuais expandidas do template
  tempoMercado: varchar("tempo_mercado"), // Anos de experiência/fundação
  publicoAlvo: text("publico_alvo"), // Descrição detalhada do público
  diferencialPrincipal: text("diferencial_principal"), // Principal diferencial
  propostaValor: text("proposta_valor"), // Como ajuda o cliente
  
  // Específicas para empresas
  anoFundacao: varchar("ano_fundacao"),
  principaisServicos: text("principais_servicos"),
  numeroClientes: varchar("numero_clientes"),
  principalReconhecimento: text("principal_reconhecimento"),
  
  // Específicas para profissionais
  formacaoPrincipal: varchar("formacao_principal"),
  areaEspecializacao: varchar("area_especializacao"),
  motivacaoInicial: text("motivacao_inicial"),
  propositoPessoal: text("proposito_pessoal"),
  
  // Específicas para cursos
  nomeCurso: varchar("nome_curso"),
  tempoCurso: varchar("tempo_curso"),
  nomeMetodo: varchar("nome_metodo"),
  limitacaoInicial: text("limitacao_inicial"),
  numeroAlunos: varchar("numero_alunos"),
  taxaSucesso: varchar("taxa_sucesso"),
  
  // Análise estruturada e metadados
  companyAnalysis: jsonb("company_analysis"),
  templateVariables: jsonb("template_variables"), // Armazena todas as variáveis do template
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
  characterCount: integer("character_count").notNull(),
  generated: boolean("generated").notNull().default(true),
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
