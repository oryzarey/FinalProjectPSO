// FinalProjectPSO/server/src/routes/index.ts
import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { AccountController } from '../controllers/accountController';
import { TransactionController } from '../controllers/transactionController';
import { BudgetController } from '../controllers/budgetController';

const router = Router();
const authController = new AuthController();
const accountController = new AccountController();
const transactionController = new TransactionController();
const budgetController = new BudgetController();

// Auth Routes
router.post('/auth/register', (req, res) => authController.register(req, res));
router.post('/auth/login', (req, res) => authController.login(req, res));

// Accounts Routes
router.get('/users/:userId/accounts', (req, res) => accountController.getAccounts(req, res));
router.post('/users/:userId/accounts', (req, res) => accountController.createAccount(req, res));
router.patch('/accounts/:accountId', (req, res) => accountController.updateAccount(req, res));
router.delete('/accounts/:accountId', (req, res) => accountController.deleteAccount(req, res));

// Transactions Routes
router.get('/users/:userId/transactions', (req, res) => transactionController.getTransactions(req, res));
router.post('/users/:userId/transactions', (req, res) => transactionController.createTransaction(req, res));
router.delete('/transactions/:transactionId', (req, res) => transactionController.deleteTransaction(req, res));

// Budgets Routes
router.get('/users/:userId/budgets', (req, res) => budgetController.getBudgets(req, res));
router.post('/users/:userId/budgets', (req, res) => budgetController.createBudget(req, res));
router.delete('/budgets/:budgetId', (req, res) => budgetController.deleteBudget(req, res));

export default router;
