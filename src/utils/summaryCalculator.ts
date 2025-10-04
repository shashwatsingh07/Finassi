import { CreateTransactionData } from "@/types";
import { SummaryCardData } from "@/types/analytics";

// Calculate updated summary when a transaction is added
export function calculateUpdatedSummary(
  prevSummary: SummaryCardData,
  transactionData: CreateTransactionData
): SummaryCardData {
  const isIncome = transactionData.type === "INCOME";
  const isExpense = transactionData.type === "EXPENSE";

  return {
    ...prevSummary,
    totalIncome:
      prevSummary.totalIncome + (isIncome ? transactionData.amount : 0),
    totalExpenses:
      prevSummary.totalExpenses + (isExpense ? transactionData.amount : 0),
    netBalance:
      prevSummary.netBalance +
      (isIncome ? transactionData.amount : -transactionData.amount),
    incomeTransactionsCount:
      prevSummary.incomeTransactionsCount + (isIncome ? 1 : 0),
    expenseTransactionsCount:
      prevSummary.expenseTransactionsCount + (isExpense ? 1 : 0),
  };
}

// Calculate updated summary when a transaction is deleted
export function calculateSummaryAfterDeletion(
  prevSummary: SummaryCardData,
  deletedTransaction: { type: "INCOME" | "EXPENSE"; amount: number }
): SummaryCardData {
  const isIncome = deletedTransaction.type === "INCOME";
  const isExpense = deletedTransaction.type === "EXPENSE";

  return {
    ...prevSummary,
    totalIncome:
      prevSummary.totalIncome - (isIncome ? deletedTransaction.amount : 0),
    totalExpenses:
      prevSummary.totalExpenses - (isExpense ? deletedTransaction.amount : 0),
    netBalance:
      prevSummary.netBalance -
      (isIncome ? deletedTransaction.amount : -deletedTransaction.amount),
    incomeTransactionsCount: Math.max(
      0,
      prevSummary.incomeTransactionsCount - (isIncome ? 1 : 0)
    ),
    expenseTransactionsCount: Math.max(
      0,
      prevSummary.expenseTransactionsCount - (isExpense ? 1 : 0)
    ),
  };
}

// Calculate net change when updating a transaction
export function calculateSummaryAfterUpdate(
  prevSummary: SummaryCardData,
  oldTransaction: { type: "INCOME" | "EXPENSE"; amount: number },
  newTransaction: CreateTransactionData
): SummaryCardData {
  // First remove the old transaction's impact
  const afterDeletion = calculateSummaryAfterDeletion(
    prevSummary,
    oldTransaction
  );

  // Then add the new transaction's impact
  return calculateUpdatedSummary(afterDeletion, newTransaction);
}

// Validate summary data for consistency
export function validateSummaryData(summary: SummaryCardData): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Check if net balance calculation is correct
  const expectedNetBalance = summary.totalIncome - summary.totalExpenses;
  if (Math.abs(summary.netBalance - expectedNetBalance) > 0.01) {
    errors.push("Net balance calculation mismatch");
  }

  // Check for negative counts
  if (
    summary.incomeTransactionsCount < 0 ||
    summary.expenseTransactionsCount < 0
  ) {
    errors.push("Transaction counts cannot be negative");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
