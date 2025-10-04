"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Edit2, Trash2, Plus } from "lucide-react";
import { Transaction } from "@/types";

interface TransactionTableProps {
  transactions: Transaction[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
  onAddNew: () => void;
  formatAmount: (amount: number, type: string) => string;
}

export default function TransactionTable({
  transactions,
  onEdit,
  onDelete,
  onAddNew,
  formatAmount,
}: TransactionTableProps) {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500 mb-4">
          No transactions yet. Start by adding your first transaction!
        </p>
        <Button onClick={onAddNew}>
          <Plus className="mr-2 h-4 w-4" />
          Add Transaction
        </Button>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Date</TableHead>
          <TableHead>Description</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Type</TableHead>
          <TableHead className="text-right">Amount</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {transactions.map((transaction) => (
          <TableRow key={transaction.id}>
            <TableCell>
              {format(new Date(transaction.date), "MMM dd, yyyy")}
            </TableCell>
            <TableCell className="font-medium">
              {transaction.description}
            </TableCell>
            <TableCell>
              <div className="flex items-center">
                {transaction.category?.icon && (
                  <span className="mr-2">{transaction.category.icon}</span>
                )}
                {transaction.category?.name || "Unknown Category"}
              </div>
            </TableCell>
            <TableCell>
              <Badge
                variant={
                  transaction.type === "INCOME" ? "default" : "secondary"
                }
                className={
                  transaction.type === "INCOME"
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }
              >
                {transaction.type}
              </Badge>
            </TableCell>
            <TableCell className="text-right font-medium">
              <span
                className={
                  transaction.type === "INCOME"
                    ? "text-green-600"
                    : "text-red-600"
                }
              >
                {formatAmount(transaction.amount, transaction.type)}
              </span>
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onEdit(transaction)}
                >
                  <Edit2 className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete(transaction)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
