// FinalProjectPSO/server/src/controllers/budgetController.ts
import { Request, Response } from 'express';
import { BudgetService } from '../services/budgetService';

const budgetService = new BudgetService();

export class BudgetController {
  /**
   * Get all budgets for a user
   */
  async getBudgets(req: Request, res: Response) {
    try {
      const { userId } = req.params;
      const budgets = await budgetService.getBudgets(userId);
      res.status(200).json(budgets);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  }

  /**
   * Create a new budget
   */
  async createBudget(req: Request, res: Response) {
    try {
      const { userId } = req.params;
      const budget = await budgetService.createBudget(userId, req.body);
      res.status(201).json(budget);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  }

  /**
   * Delete a budget
   */
  async deleteBudget(req: Request, res: Response) {
    try {
      const { budgetId } = req.params;
      await budgetService.deleteBudget(budgetId);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  }
}
