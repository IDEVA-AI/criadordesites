import {
  alunos,
  projects,
  briefings,
  contentSections,
  templates,
  prompts,
  type Aluno,
  type InsertAluno,
  type Project,
  type InsertProject,
  type Briefing,
  type InsertBriefing,
  type ContentSection,
  type InsertContentSection,
  type Template,
  type InsertTemplate,
  type Prompt,
  type InsertPrompt,
  type LoginData,
  type RegisterData,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";
import bcrypt from "bcrypt";

export interface IStorage {
  // Authentication operations
  registerAluno(data: RegisterData): Promise<Aluno>;
  loginAluno(data: LoginData): Promise<Aluno | null>;
  getAluno(id: number): Promise<Aluno | undefined>;
  getAlunoByEmail(email: string): Promise<Aluno | undefined>;
  
  // Project operations
  getAlunoProjects(alunoId: number): Promise<Project[]>;
  createProject(project: InsertProject): Promise<Project>;
  getProject(id: number, alunoId: number): Promise<Project | undefined>;
  updateProject(id: number, alunoId: number, updates: Partial<Project>): Promise<Project | undefined>;
  deleteProject(id: number, alunoId: number): Promise<boolean>;
  
  // Briefing operations
  getBriefing(projectId: number): Promise<Briefing | undefined>;
  upsertBriefing(briefing: InsertBriefing): Promise<Briefing>;
  
  // Content operations
  getContentSections(projectId: number): Promise<ContentSection[]>;
  upsertContentSection(section: InsertContentSection): Promise<ContentSection>;
  
  // Template operations
  getTemplate(projectId: number): Promise<Template | undefined>;
  upsertTemplate(template: InsertTemplate): Promise<Template>;
  
  // Prompt operations
  getPrompt(projectId: number): Promise<Prompt | undefined>;
  upsertPrompt(prompt: InsertPrompt): Promise<Prompt>;
}

export class DatabaseStorage implements IStorage {
  // Authentication operations
  async registerAluno(data: RegisterData): Promise<Aluno> {
    const hashedPassword = await bcrypt.hash(data.password, 12);
    const [aluno] = await db
      .insert(alunos)
      .values({
        email: data.email,
        password: hashedPassword,
        name: data.name,
      })
      .returning();
    return aluno;
  }

  async loginAluno(data: LoginData): Promise<Aluno | null> {
    const aluno = await this.getAlunoByEmail(data.email);
    if (!aluno) return null;
    
    const isValid = await bcrypt.compare(data.password, aluno.password);
    return isValid ? aluno : null;
  }

  async getAluno(id: number): Promise<Aluno | undefined> {
    const [aluno] = await db.select().from(alunos).where(eq(alunos.id, id));
    return aluno;
  }

  async getAlunoByEmail(email: string): Promise<Aluno | undefined> {
    const [aluno] = await db.select().from(alunos).where(eq(alunos.email, email));
    return aluno;
  }

  // Project operations
  async getAlunoProjects(alunoId: number): Promise<Project[]> {
    return await db
      .select()
      .from(projects)
      .where(eq(projects.alunoId, alunoId))
      .orderBy(desc(projects.updatedAt));
  }

  async createProject(project: InsertProject): Promise<Project> {
    const [newProject] = await db
      .insert(projects)
      .values(project)
      .returning();
    return newProject;
  }

  async getProject(id: number, alunoId: number): Promise<Project | undefined> {
    const [project] = await db
      .select()
      .from(projects)
      .where(and(eq(projects.id, id), eq(projects.alunoId, alunoId)));
    return project;
  }

  async updateProject(id: number, alunoId: number, updates: Partial<Project>): Promise<Project | undefined> {
    const [project] = await db
      .update(projects)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(projects.id, id), eq(projects.alunoId, alunoId)))
      .returning();
    return project;
  }

  async deleteProject(id: number, alunoId: number): Promise<boolean> {
    try {
      // Delete in correct order to handle foreign key constraints
      // First delete prompts
      await db.delete(prompts).where(eq(prompts.projectId, id));
      
      // Then delete templates  
      await db.delete(templates).where(eq(templates.projectId, id));
      
      // Then delete content sections
      await db.delete(contentSections).where(eq(contentSections.projectId, id));
      
      // Then delete briefings
      await db.delete(briefings).where(eq(briefings.projectId, id));
      
      // Finally delete the project
      const result = await db
        .delete(projects)
        .where(and(eq(projects.id, id), eq(projects.alunoId, alunoId)));
      
      return (result.rowCount ?? 0) > 0;
    } catch (error) {
      console.error("Error deleting project:", error);
      return false;
    }
  }

  // Briefing operations
  async getBriefing(projectId: number): Promise<Briefing | undefined> {
    const [briefing] = await db
      .select()
      .from(briefings)
      .where(eq(briefings.projectId, projectId));
    return briefing;
  }

  async upsertBriefing(briefing: InsertBriefing): Promise<Briefing> {
    const existing = await this.getBriefing(briefing.projectId);
    
    if (existing) {
      const [updated] = await db
        .update(briefings)
        .set({ ...briefing, updatedAt: new Date() })
        .where(eq(briefings.projectId, briefing.projectId))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(briefings)
        .values(briefing)
        .returning();
      return created;
    }
  }

  // Content operations
  async getContentSections(projectId: number): Promise<ContentSection[]> {
    return await db
      .select()
      .from(contentSections)
      .where(eq(contentSections.projectId, projectId));
  }

  async upsertContentSection(section: InsertContentSection): Promise<ContentSection> {
    const [existing] = await db
      .select()
      .from(contentSections)
      .where(
        and(
          eq(contentSections.projectId, section.projectId),
          eq(contentSections.sectionKey, section.sectionKey)
        )
      );

    if (existing) {
      const [updated] = await db
        .update(contentSections)
        .set({ ...section, updatedAt: new Date() })
        .where(eq(contentSections.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(contentSections)
        .values(section)
        .returning();
      return created;
    }
  }

  // Template operations
  async getTemplate(projectId: number): Promise<Template | undefined> {
    const [template] = await db
      .select()
      .from(templates)
      .where(eq(templates.projectId, projectId));
    return template;
  }

  async upsertTemplate(template: InsertTemplate): Promise<Template> {
    const existing = await this.getTemplate(template.projectId);
    
    if (existing) {
      const [updated] = await db
        .update(templates)
        .set({ ...template, updatedAt: new Date() })
        .where(eq(templates.projectId, template.projectId))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(templates)
        .values(template)
        .returning();
      return created;
    }
  }

  // Prompt operations
  async getPrompt(projectId: number): Promise<Prompt | undefined> {
    const [prompt] = await db
      .select()
      .from(prompts)
      .where(eq(prompts.projectId, projectId));
    return prompt;
  }

  async upsertPrompt(prompt: InsertPrompt): Promise<Prompt> {
    const existing = await this.getPrompt(prompt.projectId);
    
    if (existing) {
      const [updated] = await db
        .update(prompts)
        .set({ ...prompt, updatedAt: new Date() })
        .where(eq(prompts.projectId, prompt.projectId))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(prompts)
        .values(prompt)
        .returning();
      return created;
    }
  }
}

export const storage = new DatabaseStorage();
