import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { z } from "zod";
import { ensureUserExists } from "@/lib/user-utils";

const updateTransactionSchema = z.object({
  amount: z.number().positive("Amount must be positive").optional(),
  description: z.string().min(1, "Description is required").optional(),
  date: z
    .string()
    .transform((str) => new Date(str))
    .optional(),
  type: z.enum(["INCOME", "EXPENSE"]).optional(),
  categoryId: z.string().min(1, "Category is required").optional(),
});

// GET - Get single transaction
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Ensure user record exists (first access edge case)
    await ensureUserExists();
    const params = await context.params;
    const { id } = params;
    const transaction = await db.transaction.findFirst({
      where: { id, userId },
      include: { category: true },
    });

    if (!transaction) {
      return NextResponse.json(
        { error: "Transaction not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(transaction);
  } catch (error) {
    console.error("Error fetching transaction:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// PUT - Update transaction
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = updateTransactionSchema.parse(body);

    // Ensure user record exists
    await ensureUserExists();
    const params = await context.params;
    const { id } = params;
    // Check if transaction exists and belongs to user
    const existingTransaction = await db.transaction.findFirst({
      where: { id, userId },
    });

    if (!existingTransaction) {
      return NextResponse.json(
        { error: "Transaction not found" },
        { status: 404 }
      );
    }

    // If categoryId is being updated, check if it belongs to user
    if (validatedData.categoryId) {
      const category = await db.category.findFirst({
        where: { id: validatedData.categoryId, userId },
      });

      if (!category) {
        return NextResponse.json(
          { error: "Category not found or unauthorized" },
          { status: 404 }
        );
      }

      // If type is also being updated ensure consistency; if not provided, ensure existing transaction type still aligns after potential change
      const effectiveType = validatedData.type || existingTransaction.type;
      if (category.type !== effectiveType) {
        return NextResponse.json(
          { error: "Transaction type must match the selected category type" },
          { status: 400 }
        );
      }
    } else if (validatedData.type) {
      // If only type changes, ensure current category matches new type
      const currentCategory = await db.category.findFirst({
        where: { id: existingTransaction.categoryId, userId },
      });
      if (currentCategory && currentCategory.type !== validatedData.type) {
        return NextResponse.json(
          {
            error: "Current category type conflicts with new transaction type",
          },
          { status: 400 }
        );
      }
    }

    const transaction = await db.transaction.update({
      where: { id },
      data: validatedData,
      include: { category: true },
    });

    return NextResponse.json(transaction);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Error updating transaction:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE - Delete transaction
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await ensureUserExists();
    const params = await context.params;
    const { id } = params;
    // Check if transaction exists and belongs to user
    const existingTransaction = await db.transaction.findFirst({
      where: { id, userId },
    });

    if (!existingTransaction) {
      return NextResponse.json(
        { error: "Transaction not found" },
        { status: 404 }
      );
    }

    await db.transaction.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Transaction deleted successfully" });
  } catch (error) {
    console.error("Error deleting transaction:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
