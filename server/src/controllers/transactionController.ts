// FinalProjectPSO/server/src/controllers/transactionController.ts
import { Request, Response } from 'express';
import { TransactionService } from '../services/transactionService';

const transactionService = new TransactionService();

export class TransactionController {
  /**
   * Get all transactions for a user
   */
  async getTransactions(req: Request, res: Response) {
    try {
      const { userId } = req.params;
      const transactions = await transactionService.getTransactions(userId);
      res.status(200).json(transactions);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  }

  /**
   * Create a new transaction
   */
  async createTransaction(req: Request, res: Response) {
    try {
      const { userId } = req.params;
      const transaction = await transactionService.createTransaction(userId, req.body);
      res.status(201).json(transaction);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  }

  /**
   * Delete a transaction
   */
  async deleteTransaction(req: Request, res: Response) {
    try {
      const { transactionId } = req.params;
      await transactionService.deleteTransaction(transactionId);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  }
}
