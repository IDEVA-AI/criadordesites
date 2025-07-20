import {
  users,
  projects,
  briefings,
  contentSections,
  templates,
  prompts,
  type User,
  type UpsertUser,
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
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Project operations
  getUserProjects(userId: string): Promise<Project[]>;
  createProject(project: InsertProject): Promise<Project>;
  getProject(id: number, userId: string): Promise<Project | undefined>;
  updateProject(id: number, userId: string, updates: Partial<Project>): Promise<Project | undefined>;
  deleteProject(id: number, userId: string): Promise<boolean>;
  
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
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Project operations
  async getUserProjects(userId: string): Promise<Project[]> {
    return await db
      .select()
      .from(projects)
      .where(eq(projects.userId, userId))
      .orderBy(desc(projects.updatedAt));
  }

  async createProject(project: InsertProject): Promise<Project> {
    const [newProject] = await db
      .insert(projects)
      .values(project)
      .returning();
    return newProject;
  }

  async getProject(id: number, userId: string): Promise<Project | undefined> {
    const [project] = await db
      .select()
      .from(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, userId)));
    return project;
  }

  async updateProject(id: number, userId: string, updates: Partial<Project>): Promise<Project | undefined> {
    const [project] = await db
      .update(projects)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(projects.id, id), eq(projects.userId, userId)))
      .returning();
    return project;
  }

  async deleteProject(id: number, userId: string): Promise<boolean> {
    const result = await db
      .delete(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, userId)));
    return result.rowCount > 0;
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
