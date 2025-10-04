// API helper functions for transaction routes
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { PAGINATION_DEFAULTS } from "@/constants";

// Extract and parse query parameters for transaction filtering
export function parseTransactionFilters(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  return {
    startDate: searchParams.get("startDate"),
    endDate: searchParams.get("endDate"),
    type: searchParams.get("type"),
    categoryId: searchParams.get("categoryId"),
    page: parseInt(
      searchParams.get("page") || PAGINATION_DEFAULTS.PAGE.toString()
    ),
    limit: parseInt(
      searchParams.get("limit") || PAGINATION_DEFAULTS.LIMIT.toString()
    ),
  };
}

// Build database where clause from filters
export function buildTransactionWhereClause(
  userId: string,
  filters: {
    startDate?: string | null;
    endDate?: string | null;
    type?: string | null;
    categoryId?: string | null;
  }
) {
  const where: any = { userId };

  // Date range filter
  if (filters.startDate || filters.endDate) {
    where.date = {};

    if (filters.startDate) {
      where.date.gte = new Date(filters.startDate);
    }

    if (filters.endDate) {
      // Set end date to end of day to include transactions on that date
      const endDateTime = new Date(filters.endDate);
      endDateTime.setHours(23, 59, 59, 999);
      where.date.lte = endDateTime;
    }
  }

  // Transaction type filter
  if (
    filters.type &&
    (filters.type === "INCOME" || filters.type === "EXPENSE")
  ) {
    where.type = filters.type;
  }

  // Category filter
  if (filters.categoryId) {
    where.categoryId = filters.categoryId;
  }

  return where;
}

// Format pagination response
export function formatPaginationResponse(
  transactions: any[],
  pagination: { page: number; limit: number; total: number }
) {
  return {
    transactions,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total: pagination.total,
      pages: Math.ceil(pagination.total / pagination.limit),
    },
  };
}

// Validate category ownership and type compatibility
export async function validateCategoryForTransaction(
  categoryId: string,
  userId: string,
  transactionType: "INCOME" | "EXPENSE"
) {
  const category = await db.category.findFirst({
    where: { id: categoryId, userId },
  });

  if (!category) {
    return {
      isValid: false,
      error: "Category not found or unauthorized",
      status: 404,
    };
  }

  // Enforce that transaction type matches category type
  if (category.type !== transactionType) {
    return {
      isValid: false,
      error: "Transaction type must match the selected category type",
      status: 400,
    };
  }

  return { isValid: true, category };
}
