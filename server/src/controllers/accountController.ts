// FinalProjectPSO/server/src/controllers/accountController.ts
import { Request, Response } from 'express';
import { AccountService } from '../services/accountService';

const accountService = new AccountService();

export class AccountController {
  /**
   * Get all accounts for a user
   */
  async getAccounts(req: Request, res: Response) {
    try {
      const { userId } = req.params;
      const accounts = await accountService.getAccounts(userId);
      res.status(200).json(accounts);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  }

  /**
   * Create a new account
   */
  async createAccount(req: Request, res: Response) {
    try {
      const { userId } = req.params;
      const { name, type, balance } = req.body;
      const account = await accountService.createAccount(userId, { name, type, balance });
      res.status(201).json(account);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  }

  /**
   * Update an account
   */
  async updateAccount(req: Request, res: Response) {
    try {
      const { accountId } = req.params;
      const account = await accountService.updateAccount(accountId, req.body);
      res.status(200).json(account);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  }

  /**
   * Delete an account
   */
  async deleteAccount(req: Request, res: Response) {
    try {
      const { accountId } = req.params;
      await accountService.deleteAccount(accountId);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  }
}
