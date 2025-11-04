import {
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
    
    // Check if email already exists
    const { data: existing, error: existingError } = await db
      .from('alunos')
      .select('id')
      .eq('email', data.email)
      .limit(1);
    if (existingError) throw new Error(`Failed to check existing aluno: ${existingError.message}`);
    if (existing && existing.length > 0) {
      throw new Error('Email já cadastrado');
    }

    const insertPayload = {
      email: data.email,
      password: hashedPassword,
      name: data.name,
      partnership_plan: data.partnershipPlan || null,
    };

    const { data: created, error } = await db
      .from('alunos')
      .insert(insertPayload)
      .select('*')
      .limit(1);
    if (error) throw new Error(`Failed to register aluno: ${error.message}`);
    const r = created?.[0];
    return {
      id: r.id,
      email: r.email,
      password: r.password,
      name: r.name,
      profilePhotoUrl: r.profile_photo_url ?? null,
      partnershipPlan: r.partnership_plan ?? null,
      createdAt: r.created_at ? new Date(r.created_at) : null,
      updatedAt: r.updated_at ? new Date(r.updated_at) : null,
    } as Aluno;
  }

  async loginAluno(data: LoginData): Promise<Aluno | null> {
    const aluno = await this.getAlunoByEmail(data.email);
    if (!aluno) return null;
    const isValid = await bcrypt.compare(data.password, aluno.password);
    return isValid ? aluno : null;
  }

  async getAluno(id: number): Promise<Aluno | undefined> {
    const { data, error } = await db
      .from('alunos')
      .select('*')
      .eq('id', id)
      .single();
    if (error && error.code !== 'PGRST116') throw new Error(`Failed to get aluno: ${error.message}`);
    if (!data) return undefined;
    return {
      id: data.id,
      email: data.email,
      password: data.password,
      name: data.name,
      profilePhotoUrl: data.profile_photo_url ?? null,
      partnershipPlan: data.partnership_plan ?? null,
      createdAt: data.created_at ? new Date(data.created_at) : null,
      updatedAt: data.updated_at ? new Date(data.updated_at) : null,
    } as Aluno;
  }

  async getAlunoByEmail(email: string): Promise<Aluno | undefined> {
    const { data, error } = await db
      .from('alunos')
      .select('*')
      .eq('email', email)
      .limit(1);
    if (error) throw new Error(`Failed to get aluno by email: ${error.message}`);
    const r = data?.[0];
    if (!r) return undefined;
    return {
      id: r.id,
      email: r.email,
      password: r.password,
      name: r.name,
      profilePhotoUrl: r.profile_photo_url ?? null,
      partnershipPlan: r.partnership_plan ?? null,
      createdAt: r.created_at ? new Date(r.created_at) : null,
      updatedAt: r.updated_at ? new Date(r.updated_at) : null,
    } as Aluno;
  }

  // Project operations
  async getAlunoProjects(alunoId: number): Promise<Project[]> {
    const { data, error } = await db
      .from('projects')
      .select('*')
      .eq('aluno_id', alunoId)
      .order('updated_at', { ascending: false });
    if (error) throw new Error(`Failed to fetch projects: ${error.message}`);
    return (data || []).map((r: any) => ({
      id: r.id,
      alunoId: r.aluno_id,
      name: r.name,
      clientName: r.client_name,
      companyName: r.company_name,
      siteType: r.site_type,
      segment: r.segment,
      location: r.location,
      email: r.email ?? null,
      whatsapp: r.whatsapp,
      businessSummary: r.business_summary ?? null,
      businessProposal: r.business_proposal ?? null,
      businessDescription: r.business_description ?? null,
      siteObjectives: r.site_objectives ?? null,
      companyAnalysis: r.company_analysis ?? null,
      status: r.status,
      currentStep: r.current_step,
      createdAt: r.created_at ? new Date(r.created_at) : null,
      updatedAt: r.updated_at ? new Date(r.updated_at) : null,
      completedAt: r.completed_at ? new Date(r.completed_at) : null,
    } as Project));
  }

  async createProject(project: InsertProject): Promise<Project> {
    const payload: any = {
      aluno_id: (project as any).alunoId,
      name: (project as any).name,
      client_name: (project as any).clientName,
      company_name: (project as any).companyName,
      site_type: (project as any).siteType,
      segment: (project as any).segment,
      location: (project as any).location,
      email: (project as any).email ?? null,
      whatsapp: (project as any).whatsapp,
      business_summary: (project as any).businessSummary ?? null,
      business_proposal: (project as any).businessProposal ?? null,
      business_description: (project as any).businessDescription ?? null,
      site_objectives: (project as any).siteObjectives ?? null,
      company_analysis: (() => {
        const ca = (project as any).companyAnalysis;
        if (!ca) return null;
        if (typeof ca === 'string') {
          try {
            return JSON.parse(ca);
          } catch {
            return null; // evita inserir string inválida em jsonb
          }
        }
        return ca;
      })(),
      status: (project as any).status ?? 'briefing',
      current_step: Number((project as any).currentStep ?? 1),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await db
      .from('projects')
      .insert(payload)
      .select('*')
      .limit(1);
    if (error) throw new Error(`Failed to create project: ${error.message}`);
    const r = data?.[0];
    return {
      id: r.id,
      alunoId: r.aluno_id,
      name: r.name,
      clientName: r.client_name,
      companyName: r.company_name,
      siteType: r.site_type,
      segment: r.segment,
      location: r.location,
      email: r.email ?? null,
      whatsapp: r.whatsapp,
      businessSummary: r.business_summary ?? null,
      businessProposal: r.business_proposal ?? null,
      businessDescription: r.business_description ?? null,
      siteObjectives: r.site_objectives ?? null,
      companyAnalysis: r.company_analysis ?? null,
      status: r.status,
      currentStep: r.current_step,
      createdAt: r.created_at ? new Date(r.created_at) : null,
      updatedAt: r.updated_at ? new Date(r.updated_at) : null,
      completedAt: r.completed_at ? new Date(r.completed_at) : null,
    } as Project;
  }

  async getProject(id: number, alunoId: number): Promise<Project | undefined> {
    const { data, error } = await db
      .from('projects')
      .select('*')
      .eq('id', id)
      .eq('aluno_id', alunoId)
      .limit(1);
    if (error) throw new Error(`Failed to get project: ${error.message}`);
    const r = data?.[0];
    if (!r) return undefined;
    return {
      id: r.id,
      alunoId: r.aluno_id,
      name: r.name,
      clientName: r.client_name,
      companyName: r.company_name,
      siteType: r.site_type,
      segment: r.segment,
      location: r.location,
      email: r.email ?? null,
      whatsapp: r.whatsapp,
      businessSummary: r.business_summary ?? null,
      businessProposal: r.business_proposal ?? null,
      businessDescription: r.business_description ?? null,
      siteObjectives: r.site_objectives ?? null,
      companyAnalysis: r.company_analysis ?? null,
      status: r.status,
      currentStep: r.current_step,
      createdAt: r.created_at ? new Date(r.created_at) : null,
      updatedAt: r.updated_at ? new Date(r.updated_at) : null,
      completedAt: r.completed_at ? new Date(r.completed_at) : null,
    } as Project;
  }

  async updateProject(id: number, alunoId: number, updates: Partial<Project>): Promise<Project | undefined> {
    const payload: any = {
      updated_at: new Date().toISOString(),
    };
    const map = (k: keyof Partial<Project>, v: any) => {
      switch (k) {
        case 'name': return { name: v };
        case 'clientName': return { client_name: v };
        case 'companyName': return { company_name: v };
        case 'siteType': return { site_type: v };
        case 'segment': return { segment: v };
        case 'location': return { location: v };
        case 'email': return { email: v ?? null };
        case 'whatsapp': return { whatsapp: v };
        case 'businessSummary': return { business_summary: v ?? null };
        case 'businessProposal': return { business_proposal: v ?? null };
        case 'businessDescription': return { business_description: v ?? null };
        case 'siteObjectives': return { site_objectives: v ?? null };
        case 'companyAnalysis': return { company_analysis: v ?? null };
        case 'status': return { status: v };
        case 'currentStep': return { current_step: v };
        default: return {};
      }
    };
    Object.entries(updates || {}).forEach(([k, v]) => Object.assign(payload, map(k as any, v)));

    const { data, error } = await db
      .from('projects')
      .update(payload)
      .eq('id', id)
      .eq('aluno_id', alunoId)
      .select('*')
      .limit(1);
    if (error) throw new Error(`Failed to update project: ${error.message}`);
    const r = data?.[0];
    if (!r) return undefined;
    return {
      id: r.id,
      alunoId: r.aluno_id,
      name: r.name,
      clientName: r.client_name,
      companyName: r.company_name,
      siteType: r.site_type,
      segment: r.segment,
      location: r.location,
      email: r.email ?? null,
      whatsapp: r.whatsapp,
      businessSummary: r.business_summary ?? null,
      businessProposal: r.business_proposal ?? null,
      businessDescription: r.business_description ?? null,
      siteObjectives: r.site_objectives ?? null,
      companyAnalysis: r.company_analysis ?? null,
      status: r.status,
      currentStep: r.current_step,
      createdAt: r.created_at ? new Date(r.created_at) : null,
      updatedAt: r.updated_at ? new Date(r.updated_at) : null,
      completedAt: r.completed_at ? new Date(r.completed_at) : null,
    } as Project;
  }

  async deleteProject(id: number, alunoId: number): Promise<boolean> {
    try {
      // Delete in correct order to handle foreign key constraints
      await db.from('prompts').delete().eq('project_id', id);
      await db.from('content_sections').delete().eq('project_id', id);
      await db.from('briefings').delete().eq('project_id', id);
      const { error } = await db.from('projects').delete().eq('id', id).eq('aluno_id', alunoId);
      if (error) throw error;
      return true;
    } catch (error) {
      console.error("Error deleting project:", error);
      return false;
    }
  }

  // Briefing operations
  async getBriefing(projectId: number): Promise<Briefing | undefined> {
    const { data, error } = await db
      .from('briefings')
      .select('*')
      .eq('project_id', projectId)
      .limit(1);
    if (error) throw new Error(`Failed to get briefing: ${error.message}`);
    const r = data?.[0];
    if (!r) return undefined;
    return {
      id: r.id,
      projectId: r.project_id,
      siteObjective: r.site_objective ?? null,
      targetAudience: r.target_audience ?? null,
      differentials: r.differentials ?? null,
      preferredColors: r.preferred_colors ?? null,
      visualStyle: r.visual_style ?? null,
      features: r.features ?? null,
      references: r.references ?? null,
      strategicVariables: r.strategic_variables ?? null,
      primaryColor: r.primary_color ?? null,
      secondaryColor: r.secondary_color ?? null,
      accentColor: r.accent_color ?? null,
      whatsappNumber: r.whatsapp_number ?? null,
      emailAddress: r.email_address ?? null,
      companyLocation: r.company_location ?? null,
      cta1: r.cta1 ?? null,
      cta2: r.cta2 ?? null,
      cta3: r.cta3 ?? null,
      instagram: r.instagram ?? null,
      businessHours: r.business_hours ?? null,
      createdAt: r.created_at ? new Date(r.created_at) : null,
      updatedAt: r.updated_at ? new Date(r.updated_at) : null,
    } as any;
  }

  async upsertBriefing(briefing: InsertBriefing): Promise<Briefing> {
    const existing = await this.getBriefing(briefing.projectId);
    const payload: any = {
      project_id: briefing.projectId,
      site_objective: (briefing as any).siteObjective ?? null,
      target_audience: (briefing as any).targetAudience ?? null,
      differentials: (briefing as any).differentials ?? null,
      preferred_colors: (briefing as any).preferredColors ?? null,
      visual_style: (briefing as any).visualStyle ?? null,
      features: (briefing as any).features ?? null,
      references: (briefing as any).references ?? null,
      strategic_variables: (briefing as any).strategicVariables ?? null,
      primary_color: (briefing as any).primaryColor ?? null,
      secondary_color: (briefing as any).secondaryColor ?? null,
      accent_color: (briefing as any).accentColor ?? null,
      whatsapp_number: (briefing as any).whatsappNumber ?? null,
      email_address: (briefing as any).emailAddress ?? null,
      company_location: (briefing as any).companyLocation ?? null,
      cta1: (briefing as any).cta1 ?? null,
      cta2: (briefing as any).cta2 ?? null,
      cta3: (briefing as any).cta3 ?? null,
      instagram: (briefing as any).instagram ?? null,
      business_hours: (briefing as any).businessHours ?? null,
      updated_at: new Date().toISOString(),
    };
    if (existing) {
      const { data, error } = await db
        .from('briefings')
        .update(payload)
        .eq('project_id', briefing.projectId)
        .select('*')
        .limit(1);
      if (error) throw new Error(`Failed to update briefing: ${error.message}`);
      const r = data?.[0];
      return {
        id: r.id,
        projectId: r.project_id,
        siteObjective: r.site_objective ?? null,
        targetAudience: r.target_audience ?? null,
        differentials: r.differentials ?? null,
        preferredColors: r.preferred_colors ?? null,
        visualStyle: r.visual_style ?? null,
        features: r.features ?? null,
        references: r.references ?? null,
        strategicVariables: r.strategic_variables ?? null,
        primaryColor: r.primary_color ?? null,
        secondaryColor: r.secondary_color ?? null,
        accentColor: r.accent_color ?? null,
        whatsappNumber: r.whatsapp_number ?? null,
        emailAddress: r.email_address ?? null,
        companyLocation: r.company_location ?? null,
        cta1: r.cta1 ?? null,
        cta2: r.cta2 ?? null,
        cta3: r.cta3 ?? null,
        instagram: r.instagram ?? null,
        businessHours: r.business_hours ?? null,
        createdAt: r.created_at ? new Date(r.created_at) : null,
        updatedAt: r.updated_at ? new Date(r.updated_at) : null,
      } as any;
    } else {
      const insertPayload = { ...payload, created_at: new Date().toISOString() };
      const { data, error } = await db
        .from('briefings')
        .insert(insertPayload)
        .select('*')
        .limit(1);
      if (error) throw new Error(`Failed to create briefing: ${error.message}`);
      const r = data?.[0];
      return {
        id: r.id,
        projectId: r.project_id,
        siteObjective: r.site_objective ?? null,
        targetAudience: r.target_audience ?? null,
        differentials: r.differentials ?? null,
        preferredColors: r.preferred_colors ?? null,
        visualStyle: r.visual_style ?? null,
        features: r.features ?? null,
        references: r.references ?? null,
        strategicVariables: r.strategic_variables ?? null,
        primaryColor: r.primary_color ?? null,
        secondaryColor: r.secondary_color ?? null,
        accentColor: r.accent_color ?? null,
        whatsappNumber: r.whatsapp_number ?? null,
        emailAddress: r.email_address ?? null,
        companyLocation: r.company_location ?? null,
        cta1: r.cta1 ?? null,
        cta2: r.cta2 ?? null,
        cta3: r.cta3 ?? null,
        instagram: r.instagram ?? null,
        businessHours: r.business_hours ?? null,
        createdAt: r.created_at ? new Date(r.created_at) : null,
        updatedAt: r.updated_at ? new Date(r.updated_at) : null,
      } as any;
    }
  }

  // Content operations
  async getContentSections(projectId: number): Promise<ContentSection[]> {
    const { data, error } = await db
      .from('content_sections')
      .select('*')
      .eq('project_id', projectId);
    if (error) throw new Error(`Failed to get content sections: ${error.message}`);
    return (data || []).map((r: any) => ({
      id: r.id,
      projectId: r.project_id,
      sectionKey: r.section_key,
      sectionName: r.section_name,
      content: r.content ?? null,
      createdAt: r.created_at ? new Date(r.created_at) : null,
      updatedAt: r.updated_at ? new Date(r.updated_at) : null,
    } as any));
  }

  async upsertContentSection(section: InsertContentSection): Promise<ContentSection> {
    const { data: existingData } = await db
      .from('content_sections')
      .select('*')
      .eq('project_id', section.projectId)
      .eq('section_key', section.sectionKey)
      .limit(1);

    const existing = existingData?.[0];
    const payload: any = {
      project_id: section.projectId,
      section_key: section.sectionKey,
      section_name: (section as any).sectionName,
      content: (section as any).content ?? null,
      updated_at: new Date().toISOString(),
    };

    if (existing) {
      const { data, error } = await db
        .from('content_sections')
        .update(payload)
        .eq('id', existing.id)
        .select('*')
        .limit(1);
      if (error) throw new Error(`Failed to update content section: ${error.message}`);
      const r = data?.[0];
      return {
        id: r.id,
        projectId: r.project_id,
        sectionKey: r.section_key,
        sectionName: r.section_name,
        content: r.content ?? null,
        createdAt: r.created_at ? new Date(r.created_at) : null,
        updatedAt: r.updated_at ? new Date(r.updated_at) : null,
      } as any;
    } else {
      const insertPayload = { ...payload, created_at: new Date().toISOString() };
      const { data, error } = await db
        .from('content_sections')
        .insert(insertPayload)
        .select('*')
        .limit(1);
      if (error) throw new Error(`Failed to create content section: ${error.message}`);
      const r = data?.[0];
      return {
        id: r.id,
        projectId: r.project_id,
        sectionKey: r.section_key,
        sectionName: r.section_name,
        content: r.content ?? null,
        createdAt: r.created_at ? new Date(r.created_at) : null,
        updatedAt: r.updated_at ? new Date(r.updated_at) : null,
      } as any;
    }
  }



  // Prompt operations
  async getPrompt(projectId: number): Promise<Prompt | undefined> {
    const { data, error } = await db
      .from('prompts')
      .select('*')
      .eq('project_id', projectId)
      .limit(1);
    if (error) throw new Error(`Failed to get prompt: ${error.message}`);
    const r = data?.[0];
    if (!r) return undefined;
    return {
      id: r.id,
      projectId: r.project_id,
      content: r.content ?? null,
      promptLight: r.prompt_light ?? null,
      businessContext: r.business_context ?? null,
      promptType: r.prompt_type ?? 'complete',
      characterCount: r.character_count ?? 0,
      generated: r.generated ?? true,
      createdAt: r.created_at ? new Date(r.created_at) : null,
      updatedAt: r.updated_at ? new Date(r.updated_at) : null,
    } as any;
  }

  async upsertPrompt(prompt: InsertPrompt): Promise<Prompt> {
    const existing = await this.getPrompt(prompt.projectId);
    const payload: any = {
      project_id: prompt.projectId,
      content: (prompt as any).content ?? null,
      prompt_light: (prompt as any).promptLight ?? null,
      business_context: (prompt as any).businessContext ?? null,
      prompt_type: (prompt as any).promptType ?? 'complete',
      character_count: (prompt as any).characterCount ?? ((prompt as any).content?.length || 0),
      generated: (prompt as any).generated ?? true,
      updated_at: new Date().toISOString(),
    };

    if (existing) {
      const { data, error } = await db
        .from('prompts')
        .update(payload)
        .eq('project_id', prompt.projectId)
        .select('*')
        .limit(1);
      if (error) throw new Error(`Failed to update prompt: ${error.message}`);
      const r = data?.[0];
      return {
        id: r.id,
        projectId: r.project_id,
        content: r.content ?? null,
        promptLight: r.prompt_light ?? null,
        businessContext: r.business_context ?? null,
        promptType: r.prompt_type ?? 'complete',
        characterCount: r.character_count ?? 0,
        generated: r.generated ?? true,
        createdAt: r.created_at ? new Date(r.created_at) : null,
        updatedAt: r.updated_at ? new Date(r.updated_at) : null,
      } as any;
    } else {
      const insertPayload = { ...payload, created_at: new Date().toISOString() };
      const { data, error } = await db
        .from('prompts')
        .insert(insertPayload)
        .select('*')
        .limit(1);
      if (error) throw new Error(`Failed to create prompt: ${error.message}`);
      const r = data?.[0];
      return {
        id: r.id,
        projectId: r.project_id,
        content: r.content ?? null,
        promptLight: r.prompt_light ?? null,
        businessContext: r.business_context ?? null,
        promptType: r.prompt_type ?? 'complete',
        characterCount: r.character_count ?? 0,
        generated: r.generated ?? true,
        createdAt: r.created_at ? new Date(r.created_at) : null,
        updatedAt: r.updated_at ? new Date(r.updated_at) : null,
      } as any;
    }
  }

  // Template operations
  async getTemplateStructure(templateType: string): Promise<TemplateStructure | undefined> {
    const { data, error } = await db
      .from('template_structures')
      .select('*')
      .eq('template_type', templateType)
      .eq('is_active', true)
      .limit(1);
    if (error) throw new Error(`Failed to get template structure: ${error.message}`);
    const r = data?.[0];
    if (!r) return undefined;
    return {
      id: r.id,
      templateType: r.template_type,
      templateName: r.template_name,
      isActive: r.is_active,
      structure: r.structure,
      description: r.description ?? null,
      version: r.version ?? null,
      createdAt: r.created_at ? new Date(r.created_at) : null,
      updatedAt: r.updated_at ? new Date(r.updated_at) : null,
    } as any;
  }

  async getTemplateByTemplateType(templateType: string): Promise<TemplateStructure | undefined> {
    const { data, error } = await db
      .from('template_structures')
      .select('*')
      .eq('template_type', templateType)
      .eq('is_active', true)
      .order('updated_at', { ascending: false })
      .limit(1);
    if (error) throw new Error(`Failed to get template by type: ${error.message}`);
    const r = data?.[0];
    if (!r) return undefined;
    return {
      id: r.id,
      templateType: r.template_type,
      templateName: r.template_name,
      isActive: r.is_active,
      structure: r.structure,
      description: r.description ?? null,
      version: r.version ?? null,
      createdAt: r.created_at ? new Date(r.created_at) : null,
      updatedAt: r.updated_at ? new Date(r.updated_at) : null,
    } as any;
  }

  async getActiveTemplates(): Promise<TemplateStructure[]> {
    const { data, error } = await db
      .from('template_structures')
      .select('*')
      .eq('is_active', true)
      .order('template_name');
    if (error) throw new Error(`Failed to get active templates: ${error.message}`);
    return (data || []).map((r: any) => ({
      id: r.id,
      templateType: r.template_type,
      templateName: r.template_name,
      isActive: r.is_active,
      structure: r.structure,
      description: r.description ?? null,
      version: r.version ?? null,
      createdAt: r.created_at ? new Date(r.created_at) : null,
      updatedAt: r.updated_at ? new Date(r.updated_at) : null,
    } as any));
  }

  // Profile management methods
  async updateAlunoProfile(alunoId: number, data: { name: string; email: string; profilePhotoUrl?: string }): Promise<Aluno> {
    const updateData: any = {
      name: data.name,
      email: data.email,
      updated_at: new Date().toISOString(),
    };
    if (data.profilePhotoUrl !== undefined) {
      updateData.profile_photo_url = data.profilePhotoUrl;
    }
    const { data: updated, error } = await db
      .from('alunos')
      .update(updateData)
      .eq('id', alunoId)
      .select('*')
      .limit(1);
    if (error) throw new Error(`Failed to update profile: ${error.message}`);
    const r = updated?.[0];
    return {
      id: r.id,
      email: r.email,
      password: r.password,
      name: r.name,
      profilePhotoUrl: r.profile_photo_url ?? null,
      partnershipPlan: r.partnership_plan ?? null,
      createdAt: r.created_at ? new Date(r.created_at) : null,
      updatedAt: r.updated_at ? new Date(r.updated_at) : null,
    } as Aluno;
  }

  async changeAlunoPassword(alunoId: number, currentPassword: string, newPassword: string): Promise<boolean> {
    const { data: user, error: userError } = await db
      .from('alunos')
      .select('*')
      .eq('id', alunoId)
      .single();
    if (userError && userError.code !== 'PGRST116') throw new Error(`Failed to fetch user: ${userError.message}`);
    if (!user) return false;
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) return false;
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    const { error } = await db
      .from('alunos')
      .update({ password: hashedNewPassword, updated_at: new Date().toISOString() })
      .eq('id', alunoId);
    if (error) throw new Error(`Failed to change password: ${error.message}`);
    return true;
  }

  // Credits operations
  async getUserCredits(alunoId: number): Promise<UserCredits | undefined> {
    const { data, error } = await db
      .from('user_credits')
      .select('*')
      .eq('aluno_id', alunoId)
      .limit(1);
    if (error) {
      console.error('Error fetching user credits:', error);
      throw new Error(`Failed to fetch user credits: ${error.message}`);
    }
    const r = (data && data[0]) || null;
    if (!r) return undefined;
    return {
      id: r.id,
      alunoId: r.aluno_id,
      totalCredits: r.total_credits,
      usedCredits: r.used_credits,
      remainingCredits: r.remaining_credits,
      createdAt: r.created_at ? new Date(r.created_at) : null,
      updatedAt: r.updated_at ? new Date(r.updated_at) : null,
    } as UserCredits;
  }

  // Get total credits based on user's plan
  async getUserTotalCredits(alunoId: number): Promise<number> {
    const aluno = await this.getAluno(alunoId);
    if (!aluno) return 100; // Default credits for regular users

    // If user has a partnership plan, get credits from plan
    if (aluno.partnershipPlan) {
      // Try to get credits from partnership_plans table first
      try {
        const { data, error } = await db
          .from('partnership_plans')
          .select('credits_amount')
          .eq('plan_name', aluno.partnershipPlan)
          .limit(1);
        if (!error) {
          const p = data?.[0];
          if (p && typeof p.credits_amount === 'number') return p.credits_amount;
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
      const { data, error } = await db
        .from('monthly_limits')
        .select('*')
        .eq('aluno_id', alunoId)
        .eq('month', month)
        .limit(1);
      if (error) throw error;
      return data?.[0];
    } catch (error) {
      console.error("Error finding monthly limit:", error);
      return undefined;
    }
  }

  async createMonthlyLimit(data: any): Promise<any> {
    try {
      const payload = { ...data, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
      const { data: created, error } = await db.from('monthly_limits').insert(payload).select('*').limit(1);
      if (error) throw error;
      return created?.[0];
    } catch (error) {
      console.error("Error creating monthly limit:", error);
      throw error;
    }
  }

  async updateMonthlyLimit(alunoId: number, month: string, updates: any): Promise<any> {
    try {
      const payload = { ...updates, updated_at: new Date().toISOString() };
      const { data, error } = await db
        .from('monthly_limits')
        .update(payload)
        .eq('aluno_id', alunoId)
        .eq('month', month)
        .select('*')
        .limit(1);
      if (error) throw error;
      return data?.[0];
    } catch (error) {
      console.error("Error updating monthly limit:", error);
      throw error;
    }
  }

  async getProjectCountByMonth(alunoId: number, startOfMonth: Date): Promise<number> {
    try {
      const { count, error } = await db
        .from('projects')
        .select('*', { count: 'exact', head: true })
        .eq('aluno_id', alunoId)
        .gte('created_at', startOfMonth.toISOString());
      if (error) throw error;
      return count ?? 0;
    } catch (error) {
      console.error("Error getting project count by month:", error);
      return 0;
    }
  }

  async createUserCredits(credits: InsertUserCredits): Promise<UserCredits> {
    const insertPayload = {
      aluno_id: credits.alunoId,
      total_credits: credits.totalCredits,
      used_credits: credits.usedCredits,
      remaining_credits: credits.totalCredits || 100,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as any;

    const { data, error } = await db
      .from('user_credits')
      .insert(insertPayload)
      .select('*')
      .limit(1);
    if (error) {
      console.error('Error creating user credits:', error);
      throw new Error(`Failed to create user credits: ${error.message}`);
    }
    const r = data?.[0];
    return {
      id: r.id,
      alunoId: r.aluno_id,
      totalCredits: r.total_credits,
      usedCredits: r.used_credits,
      remainingCredits: r.remaining_credits,
      createdAt: r.created_at ? new Date(r.created_at) : null,
      updatedAt: r.updated_at ? new Date(r.updated_at) : null,
    } as UserCredits;
  }

  async updateUserCredits(alunoId: number, newUsedCredits: number): Promise<UserCredits | undefined> {
    // Fetch current total credits to compute remaining
    const current = await this.getUserCredits(alunoId);
    if (!current) return undefined;
    const newRemaining = current.totalCredits - newUsedCredits;

    const { data, error } = await db
      .from('user_credits')
      .update({
        used_credits: newUsedCredits,
        remaining_credits: newRemaining,
        updated_at: new Date().toISOString(),
      })
      .eq('aluno_id', alunoId)
      .select('*')
      .limit(1);

    if (error) {
      console.error('Error updating user credits:', error);
      throw new Error(`Failed to update user credits: ${error.message}`);
    }

    const r = data?.[0];
    return r
      ? {
          id: r.id,
          alunoId: r.aluno_id,
          totalCredits: r.total_credits,
          usedCredits: r.used_credits,
          remainingCredits: r.remaining_credits,
          createdAt: r.created_at ? new Date(r.created_at) : null,
          updatedAt: r.updated_at ? new Date(r.updated_at) : null,
        }
      : undefined;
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

    const newTotal = existing.totalCredits + creditsToAdd;
    const newRemaining = newTotal - existing.usedCredits;

    const { data, error } = await db
      .from('user_credits')
      .update({
        total_credits: newTotal,
        remaining_credits: newRemaining,
        updated_at: new Date().toISOString(),
      })
      .eq('aluno_id', alunoId)
      .select('*')
      .limit(1);

    if (error) {
      console.error('Error adding credits to user:', error);
      throw new Error(`Failed to add credits: ${error.message}`);
    }

    const r = data?.[0];
    return r
      ? {
          id: r.id,
          alunoId: r.aluno_id,
          totalCredits: r.total_credits,
          usedCredits: r.used_credits,
          remainingCredits: r.remaining_credits,
          createdAt: r.created_at ? new Date(r.created_at) : null,
          updatedAt: r.updated_at ? new Date(r.updated_at) : null,
        }
      : undefined;
  }

  async logCreditUsage(usage: InsertCreditUsageLog): Promise<CreditUsageLog> {
    const insertPayload = {
      aluno_id: usage.alunoId,
      project_id: (usage as any).projectId ?? null,
      operation_type: (usage as any).operationType ?? (usage as any).action ?? 'unknown',
      credits_consumed: usage.creditsConsumed,
      api_tokens_used: (usage as any).apiTokensUsed ?? 0,
      operation_details: (usage as any).operationDetails ?? (usage as any).metadata ?? null,
      created_at: new Date().toISOString(),
    } as any;

    const { data, error } = await db
      .from('credit_usage_log')
      .insert(insertPayload)
      .select('*')
      .limit(1);
    if (error) {
      console.error('Error logging credit usage:', error);
      throw new Error(`Failed to log credit usage: ${error.message}`);
    }
    const r = data?.[0];
    return {
      id: r.id,
      alunoId: r.aluno_id,
      projectId: r.project_id,
      operationType: r.operation_type,
      creditsConsumed: r.credits_consumed,
      apiTokensUsed: r.api_tokens_used,
      operationDetails: r.operation_details,
      createdAt: r.created_at ? new Date(r.created_at) : null,
    } as CreditUsageLog;
  }

  async getCreditUsageHistory(alunoId: number, limit = 50): Promise<CreditUsageLog[]> {
    const { data, error } = await db
      .from('credit_usage_log')
      .select('*')
      .eq('aluno_id', alunoId)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) {
      console.error('Error fetching credit usage history:', error);
      throw new Error(`Failed to fetch credit usage history: ${error.message}`);
    }
    return (data || []).map((r: any) => ({
      id: r.id,
      alunoId: r.aluno_id,
      projectId: r.project_id,
      operationType: r.operation_type,
      creditsConsumed: r.credits_consumed,
      apiTokensUsed: r.api_tokens_used,
      operationDetails: r.operation_details,
      createdAt: r.created_at ? new Date(r.created_at) : null,
    } as CreditUsageLog));
  }

  // Credit packages operations
  async getCreditPackages(): Promise<CreditPackage[]> {
    const { data, error } = await db
      .from('credit_packages')
      .select('*')
      .eq('is_active', true)
      .order('credits_amount', { ascending: true });
    if (error) {
      console.error('Error fetching credit packages:', error);
      throw new Error(`Failed to fetch credit packages: ${error.message}`);
    }
    return (data || []).map((r: any) => ({
      id: r.id,
      name: r.name,
      creditsAmount: r.credits_amount,
      priceCents: r.price_cents,
      description: r.description,
      isActive: r.is_active,
      createdAt: r.created_at ? new Date(r.created_at) : null,
      updatedAt: r.updated_at ? new Date(r.updated_at) : null,
    } as CreditPackage));
  }

  async getCreditPackage(id: number): Promise<CreditPackage | undefined> {
    const { data, error } = await db
      .from('credit_packages')
      .select('*')
      .eq('id', id)
      .limit(1);
    if (error) {
      console.error('Error fetching credit package:', error);
      throw new Error(`Failed to fetch credit package: ${error.message}`);
    }
    const r = data?.[0];
    return r
      ? ({
          id: r.id,
          name: r.name,
          creditsAmount: r.credits_amount,
          priceCents: r.price_cents,
          description: r.description,
          isActive: r.is_active,
          createdAt: r.created_at ? new Date(r.created_at) : null,
          updatedAt: r.updated_at ? new Date(r.updated_at) : null,
        } as CreditPackage)
      : undefined;
  }

  async createCreditPackage(packageData: InsertCreditPackage): Promise<CreditPackage> {
    const insertPayload = {
      name: packageData.name,
      credits_amount: packageData.creditsAmount,
      price_cents: packageData.priceCents,
      description: packageData.description ?? null,
      is_active: packageData.isActive ?? true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as any;

    const { data, error } = await db
      .from('credit_packages')
      .insert(insertPayload)
      .select('*')
      .limit(1);
    if (error) {
      console.error('Error creating credit package:', error);
      throw new Error(`Failed to create credit package: ${error.message}`);
    }
    const r = data?.[0];
    return {
      id: r.id,
      name: r.name,
      creditsAmount: r.credits_amount,
      priceCents: r.price_cents,
      description: r.description,
      isActive: r.is_active,
      createdAt: r.created_at ? new Date(r.created_at) : null,
      updatedAt: r.updated_at ? new Date(r.updated_at) : null,
    } as CreditPackage;
  }

  async updateCreditPackage(id: number, updates: Partial<CreditPackage>): Promise<CreditPackage | undefined> {
    const payload: any = {
      updated_at: new Date().toISOString(),
    };
    if (updates.name !== undefined) payload.name = updates.name;
    if ((updates as any).creditsAmount !== undefined) payload.credits_amount = (updates as any).creditsAmount;
    if ((updates as any).priceCents !== undefined) payload.price_cents = (updates as any).priceCents;
    if (updates.description !== undefined) payload.description = updates.description;
    if ((updates as any).isActive !== undefined) payload.is_active = (updates as any).isActive;

    const { data, error } = await db
      .from('credit_packages')
      .update(payload)
      .eq('id', id)
      .select('*')
      .limit(1);
    if (error) {
      console.error('Error updating credit package:', error);
      throw new Error(`Failed to update credit package: ${error.message}`);
    }
    const r = data?.[0];
    return r
      ? ({
          id: r.id,
          name: r.name,
          creditsAmount: r.credits_amount,
          priceCents: r.price_cents,
          description: r.description,
          isActive: r.is_active,
          createdAt: r.created_at ? new Date(r.created_at) : null,
          updatedAt: r.updated_at ? new Date(r.updated_at) : null,
        } as CreditPackage)
      : undefined;
  }

  // Admin settings operations
  async getAdminSettings(category?: string): Promise<AdminSetting[]> {
    let query = db
      .from('admin_settings')
      .select('*')
      .eq('is_active', true);

    if (category) {
      query = query.eq('category', category);
    }

    const { data, error } = await query.order('setting_key');

    if (error) {
      throw new Error(`Failed to get admin settings: ${error.message}`);
    }

    return (data || []).map((r: any) => ({
      id: r.id,
      settingKey: r.setting_key,
      settingValue: r.setting_value,
      settingType: r.setting_type,
      category: r.category,
      description: r.description,
      isActive: r.is_active,
      lastModifiedBy: r.last_modified_by,
      createdAt: r.created_at ? new Date(r.created_at) : null,
      updatedAt: r.updated_at ? new Date(r.updated_at) : null,
    }));
  }

  async getAdminSetting(key: string): Promise<AdminSetting | undefined> {
    const { data, error } = await db
      .from('admin_settings')
      .select('*')
      .eq('setting_key', key)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw new Error(`Failed to get admin setting: ${error.message}`);
    }

    if (!data) return undefined;

    return {
      id: data.id,
      settingKey: data.setting_key,
      settingValue: data.setting_value,
      settingType: data.setting_type,
      category: data.category,
      description: data.description,
      isActive: data.is_active,
      lastModifiedBy: data.last_modified_by,
      createdAt: data.created_at ? new Date(data.created_at) : null,
      updatedAt: data.updated_at ? new Date(data.updated_at) : null,
    };
  }

  async upsertAdminSetting(setting: InsertAdminSetting): Promise<AdminSetting> {
    const existing = await this.getAdminSetting(setting.settingKey);

    const payload = {
      setting_key: setting.settingKey,
      setting_value: setting.settingValue,
      setting_type: setting.settingType,
      category: setting.category,
      description: setting.description,
      is_active: setting.isActive,
      last_modified_by: setting.lastModifiedBy ?? null,
      updated_at: new Date().toISOString(),
    } as any;

    if (existing) {
      const { data, error } = await db
        .from('admin_settings')
        .update(payload)
        .eq('setting_key', setting.settingKey)
        .select('*')
        .limit(1);

      if (error) throw new Error(`Failed to update admin setting: ${error.message}`);

      const r = data?.[0];
      return {
        id: r.id,
        settingKey: r.setting_key,
        settingValue: r.setting_value,
        settingType: r.setting_type,
        category: r.category,
        description: r.description,
        isActive: r.is_active,
        lastModifiedBy: r.last_modified_by,
        createdAt: r.created_at ? new Date(r.created_at) : null,
        updatedAt: r.updated_at ? new Date(r.updated_at) : null,
      } as AdminSetting;
    } else {
      const insertPayload = {
        ...payload,
        created_at: new Date().toISOString(),
      };

      const { data, error } = await db
        .from('admin_settings')
        .insert(insertPayload)
        .select('*')
        .limit(1);

      if (error) throw new Error(`Failed to create admin setting: ${error.message}`);

      const r = data?.[0];
      return {
        id: r.id,
        settingKey: r.setting_key,
        settingValue: r.setting_value,
        settingType: r.setting_type,
        category: r.category,
        description: r.description,
        isActive: r.is_active,
        lastModifiedBy: r.last_modified_by,
        createdAt: r.created_at ? new Date(r.created_at) : null,
        updatedAt: r.updated_at ? new Date(r.updated_at) : null,
      } as AdminSetting;
    }
  }

  async updateAdminSetting(key: string, value: string, modifiedBy?: number): Promise<AdminSetting | undefined> {
    const { data, error } = await db
      .from('admin_settings')
      .update({
        setting_value: value,
        last_modified_by: modifiedBy ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq('setting_key', key)
      .select('*')
      .limit(1);

    if (error) throw new Error(`Failed to update admin setting: ${error.message}`);

    const r = data?.[0];
    if (!r) return undefined;
    return {
      id: r.id,
      settingKey: r.setting_key,
      settingValue: r.setting_value,
      settingType: r.setting_type,
      category: r.category,
      description: r.description,
      isActive: r.is_active,
      lastModifiedBy: r.last_modified_by,
      createdAt: r.created_at ? new Date(r.created_at) : null,
      updatedAt: r.updated_at ? new Date(r.updated_at) : null,
    } as AdminSetting;
  }

  // Admin users operations
  async isUserAdmin(alunoId: number): Promise<boolean> {
    const { data, error } = await db
      .from('admin_users')
      .select('id')
      .eq('aluno_id', alunoId)
      .eq('is_active', true)
      .limit(1);
    if (error) throw new Error(`Failed to check admin: ${error.message}`);
    return !!(data && data[0]);
  }

  async getAdminUser(alunoId: number): Promise<AdminUser | undefined> {
    const { data, error } = await db
      .from('admin_users')
      .select('*')
      .eq('aluno_id', alunoId)
      .limit(1);
    if (error) throw new Error(`Failed to get admin user: ${error.message}`);
    const r = data?.[0];
    if (!r) return undefined;
    return {
      id: r.id,
      alunoId: r.aluno_id,
      role: r.role ?? null,
      isActive: r.is_active,
      createdAt: r.created_at ? new Date(r.created_at) : null,
      updatedAt: r.updated_at ? new Date(r.updated_at) : null,
    } as any;
  }

  async createAdminUser(adminUser: InsertAdminUser): Promise<AdminUser> {
    const payload: any = {
      aluno_id: (adminUser as any).alunoId,
      role: (adminUser as any).role ?? null,
      is_active: (adminUser as any).isActive ?? true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await db
      .from('admin_users')
      .insert(payload)
      .select('*')
      .limit(1);
    if (error) throw new Error(`Failed to create admin user: ${error.message}`);
    const r = data?.[0];
    return {
      id: r.id,
      alunoId: r.aluno_id,
      role: r.role ?? null,
      isActive: r.is_active,
      createdAt: r.created_at ? new Date(r.created_at) : null,
      updatedAt: r.updated_at ? new Date(r.updated_at) : null,
    } as any;
  }

  // Credit Analytics
  async getCreditAnalytics() {
    try {
      const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      const { data, error } = await db
        .from('credit_transactions')
        .select('*')
        .gte('created_at', since);
      if (error) throw error;
      const rows = (data || []) as any[];
      const byOp: Record<string, any[]> = {};
      rows.forEach((r) => {
        const op = r.operation_type || 'unknown';
        byOp[op] = byOp[op] || [];
        byOp[op].push(r);
      });
      const result = Object.entries(byOp).map(([operation_type, arr]) => {
        const total_transactions = arr.length;
        const total_credits_used = arr.reduce((sum, r) => sum + (r.credits_used ?? 0), 0);
        const avg_credits_per_transaction = total_transactions ? total_credits_used / total_transactions : 0;
        const unique_users = new Set(arr.map((r) => r.aluno_id)).size;
        return { operation_type, total_transactions, total_credits_used, avg_credits_per_transaction, unique_users };
      });
      return result;
    } catch (error) {
      console.error('Error fetching credit analytics:', error);
      return [];
    }
  }
}

export const storage = new DatabaseStorage();
