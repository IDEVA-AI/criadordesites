import { storage } from './storage';
import { monthlyLimits, projects, userCredits } from '@shared/schema';
import { eq, and } from 'drizzle-orm';

export class MonthlyLimitsService {
  
  // Get current month in YYYY-MM format
  private getCurrentMonth(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    return `${year}-${month}`;
  }

  // Get or create monthly limit record for user
  async getOrCreateMonthlyLimit(alunoId: number) {
    const currentMonth = this.getCurrentMonth();
    
    // Try to find existing record
    const existing = await storage.findMonthlyLimit(alunoId, currentMonth);

    if (existing) {
      return existing;
    }

    // Create new monthly limit record
    const resetDate = new Date();
    resetDate.setMonth(resetDate.getMonth() + 1, 1); // First day of next month
    resetDate.setHours(0, 0, 0, 0);

    const newLimit = await storage.createMonthlyLimit({
      alunoId,
      month: currentMonth,
      projectsCreated: 0,
      creditsUsed: 0,
      freeProjectsLimit: 5, // Allow 5 free projects per month
      bonusCreditsGranted: 0,
      isFreeTier: true,
      resetDate,
    });

    return newLimit;
  }

  // Check if user can create a new project for free
  async canCreateFreeProject(alunoId: number): Promise<{ canCreate: boolean; projectsLeft: number; limit: number }> {
    const monthlyLimit = await this.getOrCreateMonthlyLimit(alunoId);
    
    const canCreate = monthlyLimit.projectsCreated < monthlyLimit.freeProjectsLimit;
    const projectsLeft = Math.max(0, monthlyLimit.freeProjectsLimit - monthlyLimit.projectsCreated);
    
    return {
      canCreate,
      projectsLeft,
      limit: monthlyLimit.freeProjectsLimit
    };
  }

  // Record a new project creation
  async recordProjectCreation(alunoId: number, projectId: number): Promise<void> {
    const currentMonth = this.getCurrentMonth();
    
    await db
      .update(monthlyLimits)
      .set({
        projectsCreated: db.sql`${monthlyLimits.projectsCreated} + 1`,
        updatedAt: new Date(),
      })
      .where(and(
        eq(monthlyLimits.alunoId, alunoId),
        eq(monthlyLimits.month, currentMonth)
      ));

    // Grant bonus credits for new users or monthly reset
    await this.grantBonusCreditsIfNeeded(alunoId);
  }

  // Grant bonus credits for the month (100 credits)
  async grantBonusCreditsIfNeeded(alunoId: number): Promise<void> {
    const monthlyLimit = await this.getOrCreateMonthlyLimit(alunoId);
    
    // If no bonus credits granted this month yet, grant them
    if (monthlyLimit.bonusCreditsGranted === 0) {
      const bonusAmount = 100; // 100 free credits per month
      
      // Update user credits
      await db
        .insert(userCredits)
        .values({
          alunoId,
          totalCredits: bonusAmount,
          usedCredits: 0,
        })
        .onConflictDoUpdate({
          target: userCredits.alunoId,
          set: {
            totalCredits: db.sql`${userCredits.totalCredits} + ${bonusAmount}`,
            updatedAt: new Date(),
          },
        });

      // Record bonus granted
      await db
        .update(monthlyLimits)
        .set({
          bonusCreditsGranted: bonusAmount,
          updatedAt: new Date(),
        })
        .where(and(
          eq(monthlyLimits.alunoId, alunoId),
          eq(monthlyLimits.month, this.getCurrentMonth())
        ));

      console.log(`✨ Granted ${bonusAmount} bonus credits to user ${alunoId} for ${this.getCurrentMonth()}`);
    }
  }

  // Get monthly usage summary
  async getMonthlyUsageSummary(alunoId: number) {
    const monthlyLimit = await this.getOrCreateMonthlyLimit(alunoId);
    
    return {
      currentMonth: monthlyLimit.month,
      projectsCreated: monthlyLimit.projectsCreated,
      projectsRemaining: Math.max(0, monthlyLimit.freeProjectsLimit - monthlyLimit.projectsCreated),
      freeProjectsLimit: monthlyLimit.freeProjectsLimit,
      creditsUsed: monthlyLimit.creditsUsed,
      bonusCreditsGranted: monthlyLimit.bonusCreditsGranted,
      isFreeTier: monthlyLimit.isFreeTier,
      resetDate: monthlyLimit.resetDate,
      canCreateFreeProject: monthlyLimit.projectsCreated < monthlyLimit.freeProjectsLimit,
    };
  }

  // Get user's current project count for the month
  async getCurrentMonthProjectCount(alunoId: number): Promise<number> {
    const currentMonth = this.getCurrentMonth();
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    
    const count = await db
      .select({ count: db.sql`count(*)` })
      .from(projects)
      .where(and(
        eq(projects.alunoId, alunoId),
        db.sql`${projects.createdAt} >= ${startOfMonth}`
      ));
    
    return parseInt(count[0]?.count?.toString() || '0');
  }

  // Check if user needs limit upgrade
  async shouldSuggestUpgrade(alunoId: number): Promise<boolean> {
    const summary = await this.getMonthlyUsageSummary(alunoId);
    return summary.projectsRemaining <= 1 && summary.isFreeTier;
  }
}

export const monthlyLimitsService = new MonthlyLimitsService();