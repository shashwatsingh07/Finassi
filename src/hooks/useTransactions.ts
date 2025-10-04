import { useState, useCallback } from "react";
import { Transaction, CreateTransactionData } from "@/types";
import { TransactionService } from "@/services/transactionService";

interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  });

  const loadTransactions = useCallback(
    async (page = 1, limit = 20, customUrl?: string) => {
      try {
        setIsLoading(true);
        setError(null);

        const url =
          customUrl || `/api/transactions?page=${page}&limit=${limit}`;

        const response = await fetch(url);
        if (response.ok) {
          const data = await response.json();
          setTransactions(data.transactions || []);
          setPagination(data.pagination || { page, limit, total: 0, pages: 0 });
        } else {
          setError("Failed to load transactions");
        }
      } catch (err) {
        console.error("Error loading transactions:", err);
        setError("Error loading transactions");
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const createTransaction = async (transactionData: CreateTransactionData) => {
    try {
      setError(null);
      const newTransaction = await TransactionService.create(transactionData);

      // Refresh current page to get updated pagination info
      await loadTransactions(pagination.page, pagination.limit);
      return newTransaction;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to create transaction";
      setError(errorMessage);
      return null;
    }
  };

  const updateTransaction = async (
    id: string,
    transactionData: CreateTransactionData
  ) => {
    try {
      setError(null);
      const response = await fetch(`/api/transactions/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(transactionData),
      });

      if (response.ok) {
        const updatedTransaction = await response.json();
        // Refresh current page to maintain pagination accuracy
        await loadTransactions(pagination.page, pagination.limit);
        return updatedTransaction;
      } else {
        const errorData = await response.json();
        setError(errorData.error || "Failed to update transaction");
        return null;
      }
    } catch (err) {
      console.error("Error updating transaction:", err);
      setError("Error updating transaction");
      return null;
    }
  };

  const deleteTransaction = async (id: string) => {
    try {
      setError(null);
      const response = await fetch(`/api/transactions/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        // After deletion, check if we need to go to previous page
        const currentPageHasItems = transactions.length > 1;
        const targetPage =
          !currentPageHasItems && pagination.page > 1
            ? pagination.page - 1
            : pagination.page;

        await loadTransactions(targetPage, pagination.limit);
        return true;
      } else {
        setError("Failed to delete transaction");
        return false;
      }
    } catch (err) {
      console.error("Error deleting transaction:", err);
      setError("Error deleting transaction");
      return false;
    }
  };

  return {
    transactions,
    isLoading,
    error,
    pagination,
    loadTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction,
  };
}
