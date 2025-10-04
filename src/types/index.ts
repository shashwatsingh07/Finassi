export interface User {
  id: string;
  email: string;
  name?: string;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Category {
  id: string;
  name: string;
  type: "INCOME" | "EXPENSE";
  icon?: string;
  color?: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Transaction {
  id: string;
  amount: number;
  description: string;
  date: Date;
  type: "INCOME" | "EXPENSE";
  categoryId: string;
  category?: Category;
  userId: string;
  receiptImageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTransactionData {
  amount: number;
  description: string;
  date: Date;
  type: "INCOME" | "EXPENSE";
  categoryId: string;
  receiptImageUrl?: string;
}

export interface UpdateTransactionData {
  amount?: number;
  description?: string;
  date?: Date;
  type?: "INCOME" | "EXPENSE";
  categoryId?: string;
  receiptImageUrl?: string;
}

export interface CreateCategoryData {
  name: string;
  type: "INCOME" | "EXPENSE";
  icon?: string;
  color?: string;
}

export interface TransactionFilters {
  startDate?: string;
  endDate?: string;
  type?: "INCOME" | "EXPENSE";
  categoryId?: string;
}

export interface ReceiptAnalysisResult {
  amount: number;
  description: string;
  date: string;
  type: "EXPENSE";
  suggestedCategory: string;
}

export interface ReceiptAnalysisResponse {
  success: boolean;
  data: ReceiptAnalysisResult;
  originalText?: string;
}
