import {
  alunos,
  projects,
  briefings,
  contentSections,
  prompts,
  templateStructures,
  userCredits,
  creditUsageLog,
  creditPackages,
  adminSettings,
  adminUsers,
  monthlyLimits,
  partnershipPlans,

  type Aluno,
  type InsertAluno,
  type Project,
  type InsertProject,
  type Briefing,
  type InsertBriefing,
  type ContentSection,
  type InsertContentSection,
  type Prompt,
  type InsertPrompt,
  type TemplateStructure,
  type InsertTemplateStructure,
  type UserCredits,
  type InsertUserCredits,
  type CreditUsageLog,
  type InsertCreditUsageLog,
  type CreditPackage,
  type InsertCreditPackage,
  type AdminSetting,
  type InsertAdminSetting,
  type AdminUser,
  type InsertAdminUser,
  type LoginData,
  type RegisterData,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, sql } from "drizzle-orm";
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
  

  
  // Prompt operations
  getPrompt(projectId: number): Promise<Prompt | undefined>;
  upsertPrompt(prompt: InsertPrompt): Promise<Prompt>;
  
  // Template operations
  getTemplateStructure(templateType: string): Promise<TemplateStructure | undefined>;
  getActiveTemplates(): Promise<TemplateStructure[]>;
  
  // Credits operations
  getUserCredits(alunoId: number): Promise<UserCredits | undefined>;
  getUserTotalCredits(alunoId: number): Promise<number>;
  
  // Monthly limits operations
  findMonthlyLimit(alunoId: number, month: string): Promise<any | undefined>;
  createMonthlyLimit(data: any): Promise<any>;
  updateMonthlyLimit(alunoId: number, month: string, updates: any): Promise<any>;
  getProjectCountByMonth(alunoId: number, startOfMonth: Date): Promise<number>;
  createUserCredits(credits: InsertUserCredits): Promise<UserCredits>;
  updateUserCredits(alunoId: number, creditsToConsume: number): Promise<UserCredits | undefined>;
  addCreditsToUser(alunoId: number, creditsToAdd: number): Promise<UserCredits | undefined>;
  logCreditUsage(usage: InsertCreditUsageLog): Promise<CreditUsageLog>;
  getCreditUsageHistory(alunoId: number, limit?: number): Promise<CreditUsageLog[]>;
  
  // Credit packages operations
  getCreditPackages(): Promise<CreditPackage[]>;
  getCreditPackage(id: number): Promise<CreditPackage | undefined>;
  createCreditPackage(packageData: InsertCreditPackage): Promise<CreditPackage>;
  updateCreditPackage(id: number, updates: Partial<CreditPackage>): Promise<CreditPackage | undefined>;
  
  // Admin settings operations
  getAdminSettings(category?: string): Promise<AdminSetting[]>;
  getAdminSetting(key: string): Promise<AdminSetting | undefined>;
  upsertAdminSetting(setting: InsertAdminSetting): Promise<AdminSetting>;
  updateAdminSetting(key: string, value: string, modifiedBy?: number): Promise<AdminSetting | undefined>;
  
  // Admin users operations
  isUserAdmin(alunoId: number): Promise<boolean>;
  getAdminUser(alunoId: number): Promise<AdminUser | undefined>;
  createAdminUser(adminUser: InsertAdminUser): Promise<AdminUser>;
}

export class DatabaseStorage implements IStorage {
  // Authentication operations
  async registerAluno(data: RegisterData & { partnershipPlan?: string }): Promise<Aluno> {
    const hashedPassword = await bcrypt.hash(data.password, 12);
    const [aluno] = await db
      .insert(alunos)
      .values({
        email: data.email,
        password: hashedPassword,
        name: data.name,
        partnershipPlan: data.partnershipPlan || null,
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
      // Ensure characterCount is always a number
      const promptData = {
        ...prompt,
        characterCount: prompt.characterCount || 0
      };
      
      const [created] = await db
        .insert(prompts)
        .values(promptData)
        .returning();
      return created;
    }
  }

  // Template operations
  async getTemplateStructure(templateType: string): Promise<TemplateStructure | undefined> {
    const [template] = await db
      .select()
      .from(templateStructures)
      .where(
        and(
          eq(templateStructures.templateType, templateType),
          eq(templateStructures.isActive, true)
        )
      );
    return template;
  }

  async getTemplateByTemplateType(templateType: string): Promise<TemplateStructure | undefined> {
    const [template] = await db
      .select()
      .from(templateStructures)
      .where(
        and(
          eq(templateStructures.templateType, templateType),
          eq(templateStructures.isActive, true)
        )
      )
      .orderBy(desc(templateStructures.updatedAt))
      .limit(1);
    return template;
  }

  async getActiveTemplates(): Promise<TemplateStructure[]> {
    return await db
      .select()
      .from(templateStructures)
      .where(eq(templateStructures.isActive, true))
      .orderBy(templateStructures.templateName);
  }

  // Profile management methods
  async updateAlunoProfile(alunoId: number, data: { name: string; email: string; profilePhotoUrl?: string }): Promise<Aluno> {
    const updateData: any = {
      name: data.name, 
      email: data.email,
      updatedAt: new Date()
    };
    
    if (data.profilePhotoUrl !== undefined) {
      updateData.profilePhotoUrl = data.profilePhotoUrl;
    }

    const [updatedAluno] = await db
      .update(alunos)
      .set(updateData)
      .where(eq(alunos.id, alunoId))
      .returning();
    
    return updatedAluno;
  }

  async changeAlunoPassword(alunoId: number, currentPassword: string, newPassword: string): Promise<boolean> {
    // Get current user
    const [user] = await db
      .select()
      .from(alunos)
      .where(eq(alunos.id, alunoId))
      .limit(1);

    if (!user) {
      return false;
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      return false;
    }

    // Hash new password and update
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    await db
      .update(alunos)
      .set({ 
        password: hashedNewPassword,
        updatedAt: new Date()
      })
      .where(eq(alunos.id, alunoId));

    return true;
  }

  // Credits operations
  async getUserCredits(alunoId: number): Promise<UserCredits | undefined> {
    const [credits] = await db
      .select()
      .from(userCredits)
      .where(eq(userCredits.alunoId, alunoId));
    return credits;
  }

  // Get total credits based on user's plan
  async getUserTotalCredits(alunoId: number): Promise<number> {
    const aluno = await this.getAluno(alunoId);
    if (!aluno) return 100; // Default credits for regular users

    // If user has a partnership plan, get credits from plan
    if (aluno.partnershipPlan) {
      // Try to get credits from partnership_plans table first
      try {
        const [plan] = await db
          .select({ creditsAmount: partnershipPlans.creditsAmount })
          .from(partnershipPlans)
          .where(eq(partnershipPlans.planName, aluno.partnershipPlan))
          .limit(1);
        
        if (plan) {
          return plan.creditsAmount;
        }
      } catch (error) {
        console.error('Error fetching partnership plan credits:', error);
      }

      // Fallback to hardcoded values if database lookup fails
      switch (aluno.partnershipPlan) {
        case 'smart':
          return 200;
        case 'pro':
          return 576;
        case 'plus':
          return 1400;
        case 'admin':
          return 999999999;
        default:
          return 100;
      }
    }

    // Default credits for regular users
    return 100;
  }

  // Monthly limits operations
  async findMonthlyLimit(alunoId: number, month: string): Promise<any | undefined> {
    try {
      const results = await db.select().from(monthlyLimits)
        .where(and(eq(monthlyLimits.alunoId, alunoId), eq(monthlyLimits.month, month)))
        .limit(1);
      return results[0];
    } catch (error) {
      console.error("Error finding monthly limit:", error);
      return undefined;
    }
  }

  async createMonthlyLimit(data: any): Promise<any> {
    try {
      const results = await db.insert(monthlyLimits).values(data).returning();
      return results[0];
    } catch (error) {
      console.error("Error creating monthly limit:", error);
      throw error;
    }
  }

  async updateMonthlyLimit(alunoId: number, month: string, updates: any): Promise<any> {
    try {
      const results = await db.update(monthlyLimits)
        .set({ ...updates, updatedAt: new Date() })
        .where(and(eq(monthlyLimits.alunoId, alunoId), eq(monthlyLimits.month, month)))
        .returning();
      return results[0];
    } catch (error) {
      console.error("Error updating monthly limit:", error);
      throw error;
    }
  }

  async getProjectCountByMonth(alunoId: number, startOfMonth: Date): Promise<number> {
    try {
      const count = await db
        .select({ count: sql`count(*)` })
        .from(projects)
        .where(and(
          eq(projects.alunoId, alunoId),
          gte(projects.createdAt, startOfMonth)
        ));
      return parseInt(count[0]?.count?.toString() || '0');
    } catch (error) {
      console.error("Error getting project count by month:", error);
      return 0;
    }
  }

  async createUserCredits(credits: InsertUserCredits): Promise<UserCredits> {
    const [created] = await db
      .insert(userCredits)
      .values({
        ...credits,
        remainingCredits: credits.totalCredits || 100,
      })
      .returning();
    return created;
  }

  async updateUserCredits(alunoId: number, newUsedCredits: number): Promise<UserCredits | undefined> {
    const [updated] = await db
      .update(userCredits)
      .set({ 
        usedCredits: newUsedCredits,
        remainingCredits: sql`${userCredits.totalCredits} - ${newUsedCredits}`,
        updatedAt: new Date()
      })
      .where(eq(userCredits.alunoId, alunoId))
      .returning();
    return updated;
  }

  async addCreditsToUser(alunoId: number, creditsToAdd: number): Promise<UserCredits | undefined> {
    // Get existing credits or create new record
    let existing = await this.getUserCredits(alunoId);
    
    if (!existing) {
      existing = await this.createUserCredits({
        alunoId,
        totalCredits: creditsToAdd,
        usedCredits: 0
      });
      return existing;
    }

    const [updated] = await db
      .update(userCredits)
      .set({ 
        totalCredits: existing.totalCredits + creditsToAdd,
        updatedAt: new Date()
      })
      .where(eq(userCredits.alunoId, alunoId))
      .returning();
    return updated;
  }

  async logCreditUsage(usage: InsertCreditUsageLog): Promise<CreditUsageLog> {
    const [logged] = await db
      .insert(creditUsageLog)
      .values(usage)
      .returning();
    return logged;
  }

  async getCreditUsageHistory(alunoId: number, limit = 50): Promise<CreditUsageLog[]> {
    return await db
      .select()
      .from(creditUsageLog)
      .where(eq(creditUsageLog.alunoId, alunoId))
      .orderBy(desc(creditUsageLog.createdAt))
      .limit(limit);
  }

  // Credit packages operations
  async getCreditPackages(): Promise<CreditPackage[]> {
    return await db
      .select()
      .from(creditPackages)
      .where(eq(creditPackages.isActive, true))
      .orderBy(creditPackages.creditsAmount);
  }

  async getCreditPackage(id: number): Promise<CreditPackage | undefined> {
    const [pkg] = await db
      .select()
      .from(creditPackages)
      .where(eq(creditPackages.id, id));
    return pkg;
  }

  async createCreditPackage(packageData: InsertCreditPackage): Promise<CreditPackage> {
    const [created] = await db
      .insert(creditPackages)
      .values(packageData)
      .returning();
    return created;
  }

  async updateCreditPackage(id: number, updates: Partial<CreditPackage>): Promise<CreditPackage | undefined> {
    const [updated] = await db
      .update(creditPackages)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(creditPackages.id, id))
      .returning();
    return updated;
  }

  // Admin settings operations
  async getAdminSettings(category?: string): Promise<AdminSetting[]> {
    if (category) {
      return await db
        .select()
        .from(adminSettings)
        .where(and(
          eq(adminSettings.category, category),
          eq(adminSettings.isActive, true)
        ))
        .orderBy(adminSettings.settingKey);
    }
    
    return await db
      .select()
      .from(adminSettings)
      .where(eq(adminSettings.isActive, true))
      .orderBy(adminSettings.category, adminSettings.settingKey);
  }

  async getAdminSetting(key: string): Promise<AdminSetting | undefined> {
    const [setting] = await db
      .select()
      .from(adminSettings)
      .where(eq(adminSettings.settingKey, key));
    return setting;
  }

  async upsertAdminSetting(setting: InsertAdminSetting): Promise<AdminSetting> {
    const existing = await this.getAdminSetting(setting.settingKey);
    
    if (existing) {
      const [updated] = await db
        .update(adminSettings)
        .set({ ...setting, updatedAt: new Date() })
        .where(eq(adminSettings.settingKey, setting.settingKey))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(adminSettings)
        .values(setting)
        .returning();
      return created;
    }
  }

  async updateAdminSetting(key: string, value: string, modifiedBy?: number): Promise<AdminSetting | undefined> {
    const [updated] = await db
      .update(adminSettings)
      .set({ 
        settingValue: value,
        lastModifiedBy: modifiedBy,
        updatedAt: new Date()
      })
      .where(eq(adminSettings.settingKey, key))
      .returning();
    return updated;
  }

  // Admin users operations
  async isUserAdmin(alunoId: number): Promise<boolean> {
    const [admin] = await db
      .select()
      .from(adminUsers)
      .where(and(
        eq(adminUsers.alunoId, alunoId),
        eq(adminUsers.isActive, true)
      ));
    return !!admin;
  }

  async getAdminUser(alunoId: number): Promise<AdminUser | undefined> {
    const [admin] = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.alunoId, alunoId));
    return admin;
  }

  async createAdminUser(adminUser: InsertAdminUser): Promise<AdminUser> {
    const [created] = await db
      .insert(adminUsers)
      .values(adminUser)
      .returning();
    return created;
  }

  // Credit Analytics
  async getCreditAnalytics() {
    const query = `
      SELECT 
        COUNT(*) as total_transactions,
        SUM(credits_used) as total_credits_used,
        AVG(credits_used) as avg_credits_per_transaction,
        operation_type,
        COUNT(DISTINCT aluno_id) as unique_users
      FROM credit_transactions 
      WHERE created_at >= NOW() - INTERVAL '30 days'
      GROUP BY operation_type
      ORDER BY total_credits_used DESC;
    `;
    
    try {
      const result = await db.execute(query);
      return result.rows;
    } catch (error) {
      console.error('Error fetching credit analytics:', error);
      return [];
    }
  }
}

export const storage = new DatabaseStorage();
