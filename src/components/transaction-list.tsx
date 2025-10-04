"use client";

import { useState, useEffect, useCallback } from "react";
import { useUser } from "@clerk/nextjs";
import { useTransactions } from "@/hooks/useTransactions";
import { useCategories } from "@/hooks/useCategories";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import TransactionForm from "./transaction-form";
import TransactionFiltersComponent from "./transaction/TransactionFilters";
import TransactionTable from "./transaction/TransactionTable";
import TransactionPagination from "./transaction/TransactionPagination";
import { CreateTransactionData, Transaction } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { SummaryCardData } from "@/types/analytics";
import {
  calculateSummaryAfterDeletion,
  calculateSummaryAfterUpdate,
  calculateUpdatedSummary,
} from "@/utils/summaryCalculator";
import { Button } from "@/components/ui/button";
import { Filter, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface TransactionListProps {
  setSummary: React.Dispatch<React.SetStateAction<SummaryCardData>>;
}

interface TransactionFilters {
  startDate: string;
  endDate: string;
  categoryId: string;
  type: string; // 'all', 'INCOME', 'EXPENSE'
}

export default function TransactionList({ setSummary }: TransactionListProps) {
  const { user } = useUser();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<TransactionFilters>({
    startDate: "",
    endDate: "",
    categoryId: "all",
    type: "all",
  });

  const {
    transactions,
    isLoading,
    pagination,
    loadTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction,
  } = useTransactions();

  const { categories, loadCategories } = useCategories();

  useEffect(() => {
    if (user) {
      loadCategories();
      loadTransactionsWithFilters(1, 10); // Load first page with 10 items
    }
  }, [user, loadCategories]);

  const applyFilters = () => {
    loadTransactionsWithFilters(1, 10);
  };

  const loadTransactionsWithFilters = async (page = 1, limit = 10) => {
    let url = `/api/transactions?page=${page}&limit=${limit}`;

    // Add filters to URL
    if (filters.startDate) {
      url += `&startDate=${filters.startDate}`;
    }
    if (filters.endDate) {
      url += `&endDate=${filters.endDate}`;
    }
    if (filters.categoryId && filters.categoryId !== "all") {
      url += `&categoryId=${filters.categoryId}`;
    }
    if (filters.type && filters.type !== "all") {
      url += `&type=${filters.type}`;
    }

    await loadTransactions(page, limit, url);
  };

  const clearFilters = useCallback(() => {
    setFilters({
      startDate: "",
      endDate: "",
      categoryId: "all",
      type: "all",
    });
    loadTransactionsWithFilters(1, 10);
  }, [filters]);

  const hasActiveFilters = (): boolean => {
    return !!(
      filters.startDate ||
      filters.endDate ||
      (filters.categoryId && filters.categoryId !== "all") ||
      (filters.type && filters.type !== "all")
    );
  };

  const onTransactionChange = (transactionData: CreateTransactionData) => {
    setSummary((prevSummary) =>
      calculateUpdatedSummary(prevSummary, transactionData)
    );
  };

  const handleSubmit = async (transactionData: CreateTransactionData) => {
    try {
      setIsSubmitting(true);

      let result;
      if (editingTransaction) {
        result = await updateTransaction(
          editingTransaction.id,
          transactionData
        );
      } else {
        result = await createTransaction(transactionData);
      }

      if (result && editingTransaction) {
        setSummary((prevSummary) =>
          calculateSummaryAfterUpdate(
            prevSummary,
            editingTransaction,
            transactionData
          )
        );
      }
      if (result) {
        setIsFormOpen(false);
        setEditingTransaction(null);
        onTransactionChange(transactionData);
      }
    } catch (error) {
      console.error("Error saving transaction:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (transaction: Transaction) => {
    if (!confirm("Are you sure you want to delete this transaction?")) {
      return;
    }

    const success = await deleteTransaction(transaction.id);
    if (success) {
      setSummary((prevSummary) =>
        calculateSummaryAfterDeletion(prevSummary, transaction)
      );
    }
  };

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction({
      ...transaction,
      date: transaction.date,
    });
    setIsFormOpen(true);
  };

  const handleAddNew = () => {
    setEditingTransaction(null);
    setIsFormOpen(true);
  };

  const formatAmount = (amount: number, type: string) => {
    const formatted = formatCurrency(amount);
    return type === "INCOME" ? `+${formatted}` : `-${formatted}`;
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= pagination.pages) {
      loadTransactionsWithFilters(page, 10);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent>
          <p className="text-center py-8">Loading transactions...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>
              Your latest income and expense entries
            </CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="mr-2 h-4 w-4" />
              Filters
              {hasActiveFilters() && (
                <Badge variant="secondary" className="ml-2">
                  {
                    Object.values(filters).filter((v) => v && v !== "all")
                      .length
                  }
                </Badge>
              )}
            </Button>
            <Button onClick={handleAddNew}>
              <Plus className="mr-2 h-4 w-4" />
              Add Transaction
            </Button>
          </div>
        </CardHeader>
        <TransactionFiltersComponent
          filters={filters}
          setFilters={setFilters}
          categories={categories}
          onApplyFilters={applyFilters}
          onClearFilters={clearFilters}
          showFilters={showFilters}
          onToggleFilters={() => setShowFilters(!showFilters)}
          hasActiveFilters={hasActiveFilters}
        />

        <CardContent>
          <TransactionTable
            transactions={transactions}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onAddNew={handleAddNew}
            formatAmount={formatAmount}
          />

          <TransactionPagination
            pagination={pagination}
            onPageChange={handlePageChange}
          />
        </CardContent>
      </Card>

      <TransactionForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingTransaction(null);
        }}
        onSubmit={handleSubmit}
        transaction={editingTransaction || undefined}
        isLoading={isSubmitting}
      />
    </>
  );
}
