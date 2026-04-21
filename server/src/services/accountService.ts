// FinalProjectPSO/server/src/services/accountService.ts
import { PrismaClient } from '@prisma/client';
import { Account, AccountType } from '../models/types';

const prisma = new PrismaClient();

export class AccountService {
  /**
   * Get all accounts for a specific user
   */
  async getAccounts(userId: string): Promise<Account[]> {
    const accounts = await prisma.account.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return accounts as Account[];
  }

  /**
   * Save a new account
   */
  async createAccount(userId: string, data: { name: string; type: string; balance: number }): Promise<Account> {
    const account = await prisma.account.create({
      data: {
        userId,
        name: data.name,
        type: data.type,
        balance: data.balance,
      },
    });
    return account as Account;
  }

  /**
   * Update an account
   */
  async updateAccount(accountId: string, data: Partial<Omit<Account, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>): Promise<Account> {
    const account = await prisma.account.update({
      where: { id: accountId },
      data,
    });
    return account as Account;
  }

  /**
   * Delete an account
   */
  async deleteAccount(accountId: string): Promise<void> {
    await prisma.account.delete({
      where: { id: accountId },
    });
  }
}
