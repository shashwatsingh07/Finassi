import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { ensureUserExists } from "@/lib/user-utils";
import { UI_CONSTANTS, ERROR_MESSAGES } from "@/constants";

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Ensure user exists in our database
    await ensureUserExists();

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    // Build date filter
    let dateFilter = {};
    if (startDate || endDate) {
      dateFilter = {
        date: {},
      };
      if (startDate) {
        (dateFilter as any).date.gte = new Date(startDate);
      }
      if (endDate) {
        // Set end date to end of day to include transactions on that date
        const endDateTime = new Date(endDate);
        endDateTime.setHours(23, 59, 59, 999);
        (dateFilter as any).date.lte = endDateTime;
      }
    }

    // Get summary data
    const [
      totalIncome,
      totalExpenses,
      incomeTransactions,
      expenseTransactions,
      incomeByCategory,
      expenseByCategory,
      recentTransactions,
      allTransactions,
    ] = await Promise.all([
      // Total income
      db.transaction.aggregate({
        where: { userId, type: "INCOME", ...dateFilter },
        _sum: { amount: true },
      }),

      // Total expenses
      db.transaction.aggregate({
        where: { userId, type: "EXPENSE", ...dateFilter },
        _sum: { amount: true },
      }),

      // Count of income transactions
      db.transaction.count({
        where: { userId, type: "INCOME", ...dateFilter },
      }),

      // Count of expense transactions
      db.transaction.count({
        where: { userId, type: "EXPENSE", ...dateFilter },
      }),

      // Income by category
      db.transaction.groupBy({
        by: ["categoryId"],
        where: { userId, type: "INCOME", ...dateFilter },
        _sum: { amount: true },
        _count: { _all: true },
      }),

      // Expenses by category
      db.transaction.groupBy({
        by: ["categoryId"],
        where: { userId, type: "EXPENSE", ...dateFilter },
        _sum: { amount: true },
        _count: { _all: true },
      }),

      // Recent transactions (using constant for limit)
      db.transaction.findMany({
        where: { userId, ...dateFilter },
        include: { category: true },
        orderBy: { date: "desc" },
        take: UI_CONSTANTS.RECENT_TRANSACTIONS_LIMIT,
      }),

      // All transactions for trend (date, type, amount only)
      db.transaction.findMany({
        where: { userId, ...dateFilter },
        select: {
          date: true,
          type: true,
          amount: true,
        },
        orderBy: { date: "asc" },
      }),
    ]);

    // Get category details for grouped data
    const categoryIds = [
      ...incomeByCategory.map((item: any) => item.categoryId),
      ...expenseByCategory.map((item: any) => item.categoryId),
    ];

    const categories = await db.category.findMany({
      where: { id: { in: categoryIds } },
    });

    const categoryMap = categories.reduce((acc: any, cat: any) => {
      acc[cat.id] = cat;
      return acc;
    }, {} as Record<string, any>);

    // Format category data
    const incomeData = incomeByCategory.map((item: any) => ({
      category: categoryMap[item.categoryId]?.name || "Unknown",
      amount: Number(item._sum.amount || 0),
      count: item._count?._all ?? 0,
      color: categoryMap[item.categoryId]?.color || "#10B981",
    }));

    const expenseData = expenseByCategory.map((item: any) => ({
      category: categoryMap[item.categoryId]?.name || "Unknown",
      amount: Number(item._sum.amount || 0),
      count: item._count?._all ?? 0,
      color: categoryMap[item.categoryId]?.color || "#EF4444",
    }));

    const summary = {
      totalIncome: Number(totalIncome._sum.amount || 0),
      totalExpenses: Number(totalExpenses._sum.amount || 0),
      netBalance:
        Number(totalIncome._sum.amount || 0) -
        Number(totalExpenses._sum.amount || 0),
      incomeTransactionsCount: incomeTransactions,
      expenseTransactionsCount: expenseTransactions,
      incomeByCategory: incomeData,
      expenseByCategory: expenseData,
      recentTransactions: recentTransactions.map((transaction: any) => ({
        ...transaction,
        amount: Number(transaction.amount),
      })),
      transactions: allTransactions.map((transaction: any) => ({
        date: transaction.date,
        type: transaction.type,
        amount: Number(transaction.amount),
      })),
    };

    return NextResponse.json(summary);
  } catch (error) {
    console.error("Error fetching summary:", error);
    return NextResponse.json(
      { error: ERROR_MESSAGES.INTERNAL_SERVER_ERROR },
      { status: 500 }
    );
  }
}
