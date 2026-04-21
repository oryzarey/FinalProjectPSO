// FinalProjectPSO/server/src/services/categoryService.ts
import { PrismaClient } from '@prisma/client';
import { Category, CategoryType, defaultExpenseCategories, defaultIncomeCategories } from '../models/types';

const prisma = new PrismaClient();

export class CategoryService {
  /**
   * Get all categories
   */
  async getCategories(): Promise<Category[]> {
    const categories = await prisma.category.findMany();
    return categories as unknown as Category[];
  }

  /**
   * Initialize default categories if not exists
   */
  async initDefaultCategories(): Promise<void> {
    const count = await prisma.category.count();
    if (count > 0) return;

    for (const name of defaultExpenseCategories) {
      await prisma.category.create({
        data: { name, type: 'expense' },
      });
    }

    for (const name of defaultIncomeCategories) {
      await prisma.category.create({
        data: { name, type: 'income' },
      });
    }

    // Add transfer category
    await prisma.category.create({
      data: { name: 'Transfer', type: 'transfer' },
    });
  }
}
