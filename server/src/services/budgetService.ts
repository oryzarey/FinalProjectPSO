// FinalProjectPSO/server/src/services/budgetService.ts
import { PrismaClient } from '@prisma/client';
import { Budget, BudgetPeriod } from '../models/types';

const prisma = new PrismaClient();

export class BudgetService {
  /**
   * Get all budgets for a user and auto-reset those that have passed their end date
   */
  async getBudgets(userId: string): Promise<Budget[]> {
    let budgets = await prisma.budget.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { category: { select: { name: true } } },
    });

    const now = new Date();
    let needsRefresh = false;

    for (const budget of budgets) {
      if (now > budget.endDate) {
        await this.resetBudgetPeriod(budget.id, budget.period as BudgetPeriod);
        needsRefresh = true;
      }
    }

    if (needsRefresh) {
      budgets = await prisma.budget.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        include: { category: { select: { name: true } } },
      });
    }

    return budgets as unknown as Budget[];
  }

  /**
   * Reset a budget's period to the current one
   */
  private async resetBudgetPeriod(budgetId: string, period: BudgetPeriod): Promise<void> {
    const dates = this.calculateDates(period);
    await prisma.budget.update({
      where: { id: budgetId },
      data: {
        startDate: dates.startDate,
        endDate: dates.endDate,
      },
    });
  }

  /**
   * Create a new budget
   */
  async createBudget(userId: string, data: { title: string; amount: number; period: BudgetPeriod; categoryId?: string }): Promise<Budget> {
    const { startDate, endDate } = this.calculateDates(data.period);

    const budget = await prisma.budget.create({
      data: {
        userId,
        title: data.title,
        amount: data.amount,
        period: data.period,
        categoryId: data.categoryId,
        startDate,
        endDate,
      },
    });

    return budget as unknown as Budget;
  }

  /**
   * Helper to calculate start and end dates based on period
   */
  private calculateDates(period: BudgetPeriod): { startDate: Date; endDate: Date } {
    const now = new Date();
    let startDate = new Date();
    let endDate = new Date();

    if (period === 'daily') {
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(23, 59, 59, 999);
    } else if (period === 'weekly') {
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 7);
      endDate.setHours(23, 59, 59, 999);
    } else if (period === 'monthly') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    }

    return { startDate, endDate };
  }

  /**
   * Delete a budget
   */
  async deleteBudget(budgetId: string): Promise<void> {
    await prisma.budget.delete({
      where: { id: budgetId },
    });
  }
}
