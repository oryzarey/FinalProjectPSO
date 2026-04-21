// FinalProjectPSO/server/src/services/transactionService.ts
import { PrismaClient } from '@prisma/client';
import { Transaction, TransactionType } from '../models/types';

const prisma = new PrismaClient();

export class TransactionService {
  /**
   * Get all transactions for a specific user
   */
  async getTransactions(userId: string): Promise<Transaction[]> {
    const transactions = await prisma.transaction.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      include: {
        account: { select: { name: true } },
        category: { select: { name: true } },
        destinationAccount: { select: { name: true } },
      },
    });

    return transactions.map(t => ({
      ...t,
      accountName: t.account.name,
      categoryName: t.category.name,
      destinationAccountName: t.destinationAccount?.name,
    })) as Transaction[];
  }

  /**
   * Create a new transaction with automatic balance updates
   */
  async createTransaction(userId: string, data: Omit<Transaction, 'id' | 'createdAt'>): Promise<Transaction> {
    return await prisma.$transaction(async (tx) => {
      // 1. Create the transaction record
      const transaction = await tx.transaction.create({
        data: {
          userId,
          accountId: data.accountId,
          destinationAccountId: data.destinationAccountId,
          categoryId: data.categoryId,
          type: data.type,
          amount: data.amount,
          date: new Date(data.date),
          description: data.description,
        },
      });

      // 2. Update the account balances based on transaction type
      if (data.type === 'income') {
        await tx.account.update({
          where: { id: data.accountId },
          data: { balance: { increment: data.amount } },
        });
      } else if (data.type === 'expense') {
        await tx.account.update({
          where: { id: data.accountId },
          data: { balance: { decrement: data.amount } },
        });
      } else if (data.type === 'transfer' && data.destinationAccountId) {
        // Transfer: subtract from source, add to destination
        await tx.account.update({
          where: { id: data.accountId },
          data: { balance: { decrement: data.amount } },
        });
        await tx.account.update({
          where: { id: data.destinationAccountId },
          data: { balance: { increment: data.amount } },
        });
      }

      return transaction as Transaction;
    });
  }

  /**
   * Delete a transaction and reverse its balance updates
   */
  async deleteTransaction(transactionId: string): Promise<void> {
    await prisma.$transaction(async (tx) => {
      const transaction = await tx.transaction.findUnique({
        where: { id: transactionId },
      });

      if (!transaction) return;

      // Reverse the balance updates
      if (transaction.type === 'income') {
        await tx.account.update({
          where: { id: transaction.accountId },
          data: { balance: { decrement: transaction.amount } },
        });
      } else if (transaction.type === 'expense') {
        await tx.account.update({
          where: { id: transaction.accountId },
          data: { balance: { increment: transaction.amount } },
        });
      } else if (transaction.type === 'transfer' && transaction.destinationAccountId) {
        await tx.account.update({
          where: { id: transaction.accountId },
          data: { balance: { increment: transaction.amount } },
        });
        await tx.account.update({
          where: { id: transaction.destinationAccountId },
          data: { balance: { decrement: transaction.amount } },
        });
      }

      // Delete the transaction record
      await tx.transaction.delete({
        where: { id: transactionId },
      });
    });
  }
}
