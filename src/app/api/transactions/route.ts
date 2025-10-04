import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { z } from "zod";
import { ensureUserExists } from "@/lib/user-utils";
import {
  parseTransactionFilters,
  buildTransactionWhereClause,
  formatPaginationResponse,
  validateCategoryForTransaction,
} from "@/utils/apiUtils";

const createTransactionSchema = z.object({
  amount: z.number().positive("Amount must be positive"),
  description: z.string().min(1, "Description is required"),
  date: z.string().transform((str) => new Date(str)),
  type: z.enum(["INCOME", "EXPENSE"]),
  categoryId: z.string().min(1, "Category is required"),
});

// GET - List transactions with filters
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Ensure user exists in our database
    await ensureUserExists();

    // Parse filters from URL parameters
    const filters = parseTransactionFilters(request);

    // Build database query conditions
    const where = buildTransactionWhereClause(userId, filters);

    // Execute database queries
    const [transactions, total] = await Promise.all([
      db.transaction.findMany({
        where,
        include: {
          category: true,
        },
        orderBy: { date: "desc" },
        skip: (filters.page - 1) * filters.limit,
        take: filters.limit,
      }),
      db.transaction.count({ where }),
    ]);

    // Format and return response
    const response = formatPaginationResponse(transactions, {
      page: filters.page,
      limit: filters.limit,
      total,
    });

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST - Create new transaction
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Ensure user exists in our database
    await ensureUserExists();

    const body = await request.json();
    const { amount, description, date, type, categoryId } =
      createTransactionSchema.parse(body);

    // Validate category ownership and type compatibility
    const categoryValidation = await validateCategoryForTransaction(
      categoryId,
      userId,
      type
    );

    if (!categoryValidation.isValid) {
      return NextResponse.json(
        { error: categoryValidation.error },
        { status: categoryValidation.status }
      );
    }

    // Create transaction
    const transaction = await db.transaction.create({
      data: {
        amount,
        description,
        date,
        type,
        categoryId,
        userId,
      },
      include: {
        category: true,
      },
    });

    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Error creating transaction:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
