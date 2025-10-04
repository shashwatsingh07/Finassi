"use client";

import { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { useFormValidation } from "@/hooks/useFormValidation";
import { validateTransactionData } from "@/utils/validationUtils";
import { useCategories } from "@/hooks/useCategories";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Transaction, CreateTransactionData } from "@/types";
import CategoryForm from "./category-form";
import ReceiptScanner from "./receipt-scanner";
import DatePickerField from "./form/DatePickerField";
import CategorySelector from "./form/CategorySelector";
import ReceiptScannerButton from "./form/ReceiptScannerButton";

interface TransactionFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (transaction: CreateTransactionData) => void;
  transaction?: Transaction;
  isLoading?: boolean;
}

export default function TransactionForm({
  isOpen,
  onClose,
  onSubmit,
  transaction,
  isLoading = false,
}: TransactionFormProps) {
  const { user } = useUser();
  const [isCategoryFormOpen, setIsCategoryFormOpen] = useState(false);
  const [isReceiptScannerOpen, setIsReceiptScannerOpen] = useState(false);
  const [formData, setFormData] = useState({
    amount: "",
    description: "",
    date: new Date(),
    type: "EXPENSE" as "INCOME" | "EXPENSE",
    categoryId: "",
  });

  const { errors, setFieldError, clearFieldError, clearAllErrors, hasErrors } =
    useFormValidation();

  const {
    categories,
    isLoading: isCategoryLoading,
    loadCategories,
    createCategory,
    getCategoriesByType,
  } = useCategories();

  // Load categories when component mounts
  useEffect(() => {
    if (isOpen && user) {
      loadCategories();
    }
  }, [isOpen, user, loadCategories]);

  // Set form data when editing
  useEffect(() => {
    if (transaction) {
      setFormData({
        amount: transaction.amount.toString(),
        description: transaction.description,
        date: new Date(transaction.date),
        type: transaction.type,
        categoryId: transaction.categoryId,
      });
    } else {
      // Reset form for new transaction
      setFormData({
        amount: "",
        description: "",
        date: new Date(),
        type: "EXPENSE",
        categoryId: "",
      });
    }
    clearAllErrors();
  }, [transaction, isOpen]);

  const handleCreateCategory = async (categoryData: {
    name: string;
    type: "INCOME" | "EXPENSE";
    icon: string;
    color: string;
  }) => {
    const newCategory = await createCategory(categoryData);
    if (newCategory) {
      setFormData((prev) => ({ ...prev, categoryId: newCategory.id }));
      setIsCategoryFormOpen(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form data using utility function
    const validation = validateTransactionData(formData);

    if (!validation.isValid) {
      // Set errors for invalid fields
      Object.entries(validation.errors).forEach(([field, error]) => {
        setFieldError(field, error);
      });
      return;
    }

    onSubmit({
      amount: Number(formData.amount),
      description: formData.description.trim(),
      date: formData.date,
      type: formData.type,
      categoryId: formData.categoryId,
    });
  };

  const handleClose = () => {
    setFormData({
      amount: "",
      description: "",
      date: new Date(),
      type: "EXPENSE",
      categoryId: "",
    });
    clearAllErrors();
    onClose();
  };

  const handleReceiptAnalyzed = (receiptData: {
    amount: number;
    description: string;
    date: string;
    type: "EXPENSE";
    suggestedCategory: string;
  }) => {
    // Find matching category by name
    const matchingCategory = categories.find(
      (cat) =>
        cat.name === receiptData.suggestedCategory &&
        cat.type === receiptData.type
    );

    setFormData({
      amount: receiptData.amount.toString(),
      description: receiptData.description,
      date: new Date(receiptData.date),
      type: receiptData.type,
      categoryId: matchingCategory?.id || "",
    });

    // Clear any existing errors
    clearAllErrors();
  };

  const filteredCategories = getCategoriesByType(formData.type);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {transaction ? "Edit Transaction" : "Add Transaction"}
          </DialogTitle>
          <DialogDescription>
            {transaction
              ? "Update the transaction details below."
              : "Add a new income or expense transaction."}
          </DialogDescription>
        </DialogHeader>

        {/* Receipt Scanner Button - only show for new transactions */}
        {!transaction && (
          <ReceiptScannerButton onClick={() => setIsReceiptScannerOpen(true)} />
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <Select
              value={formData.type}
              onValueChange={(value: "INCOME" | "EXPENSE") => {
                setFormData((prev) => ({
                  ...prev,
                  type: value,
                  categoryId: "",
                }));
                clearFieldError("categoryId");
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="INCOME">Income</SelectItem>
                <SelectItem value="EXPENSE">Expense</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={formData.amount}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, amount: e.target.value }));
                clearFieldError("amount");
              }}
            />
            {errors.amount && (
              <p className="text-sm text-red-600">{errors.amount}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              placeholder="Enter description"
              value={formData.description}
              onChange={(e) => {
                setFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }));
                clearFieldError("description");
              }}
            />
            {errors.description && (
              <p className="text-sm text-red-600">{errors.description}</p>
            )}
          </div>

          <DatePickerField
            label="Date"
            value={formData.date}
            onChange={(date) => setFormData((prev) => ({ ...prev, date }))}
            error={errors.date}
          />

          <CategorySelector
            label="Category"
            value={formData.categoryId}
            onChange={(value) => {
              setFormData((prev) => ({ ...prev, categoryId: value }));
              clearFieldError("categoryId");
            }}
            categories={filteredCategories}
            onCreateCategory={() => setIsCategoryFormOpen(true)}
            isLoading={isCategoryLoading}
            error={errors.categoryId}
          />

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : transaction ? "Update" : "Add"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>

      <CategoryForm
        isOpen={isCategoryFormOpen}
        onClose={() => setIsCategoryFormOpen(false)}
        onSubmit={handleCreateCategory}
        type={formData.type}
        isLoading={isCategoryLoading}
      />

      <ReceiptScanner
        isOpen={isReceiptScannerOpen}
        onClose={() => setIsReceiptScannerOpen(false)}
        onReceiptAnalyzed={handleReceiptAnalyzed}
        isLoading={false}
      />
    </Dialog>
  );
}
