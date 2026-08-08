export interface Register {
  fullName: string;
  email: string;
  passwordHash: string;
}

export interface LoginDTO {
  email: string;
  passwordHash: string;
}

export interface LoginResponse {
  message: string;
  token: string;
  userId: number;
}

export interface UserProfile {
  userId: number;
  fullName: string;
  email: string;
  createdAt: string;
  updatedAt: string | null;
  isActive: boolean;
}

export interface Category {
  userId: number;
  categoryName: string;
  type: string;
  categoryId?: number;
}

export interface Transaction {
  transactionId: number;
  userId: number;
  categoryId: number;
  amount: number;
  description: string | null;
  transactionType: string;
  transactionDate: string;
}

export interface TransactionSummary {
  total_Transactions: number;
  total_Income: number;
  total_Expense: number;
  balance: number;
}

export interface AddTransactionRequest {
  userId: number;
  categoryId: number;
  amount: number;
  description: string | null;
  transactionType: string;
  transactionDate: string;
}

export interface UpdateTransactionDTO {
  transactionId: number;
  userId: number;
  categoryId: number;
  amount: number;
  description: string | null;
  transactionType: string;
  transactionDate: string;
}
