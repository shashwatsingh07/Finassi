import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Utility function to merge Tailwind CSS classes efficiently
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Centralized currency formatter (INR) for consistent formatting across the app
export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

// Utility function to format transaction data for trend charts
export function formatTransactionsForTrendChart(
  transactions: Array<{
    date: string;
    type: string;
    amount: number;
  }>
) {
  // Calculate date span to determine appropriate grouping
  if (transactions.length === 0) {
    return [];
  }

  const minDate = new Date(transactions[0].date);
  const maxDate = new Date(transactions[transactions.length - 1].date);
  const daysDiff = Math.ceil(
    (maxDate.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  // Determine grouping strategy based on date range
  let groupingStrategy: "daily" | "weekly" | "monthly";
  if (daysDiff <= 31) {
    groupingStrategy = "daily";
  } else if (daysDiff <= 120) {
    groupingStrategy = "weekly";
  } else {
    groupingStrategy = "monthly";
  }

  // Group transactions by time period
  const transactionMap = new Map<
    string,
    { income: number; expenses: number; startDate: Date; endDate: Date }
  >();

  let iterIncome = 0;
  let iterExpense = 0;

  // Group transactions based on strategy
  transactions.forEach((transaction) => {
    const date = new Date(transaction.date);
    let periodKey: string;
    let startDate: Date;
    let endDate: Date;

    switch (groupingStrategy) {
      case "daily":
        // Each day is its own period
        periodKey = date.toISOString().split("T")[0]; // YYYY-MM-DD
        startDate = new Date(date);
        endDate = new Date(date);
        break;

      case "weekly":
        // Group into 7-day chunks starting from the first transaction date
        const daysSinceStart = Math.floor(
          (date.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24)
        );
        const weekIndex = Math.floor(daysSinceStart / 7);

        startDate = new Date(minDate);
        startDate.setHours(0, 0, 0, 0);
        startDate.setDate(startDate.getDate() + weekIndex * 7);

        endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 6);
        endDate.setHours(23, 59, 59, 999);

        periodKey = startDate.toISOString().split("T")[0];
        break;

      case "monthly":
        // Group by calendar month
        periodKey = `${date.getFullYear()}-${String(
          date.getMonth() + 1
        ).padStart(2, "0")}`;
        startDate = new Date(date.getFullYear(), date.getMonth(), 1);
        endDate = new Date(date.getFullYear(), date.getMonth() + 1, 0);
        break;
    }

    iterIncome += transaction.type === "INCOME" ? transaction.amount : 0;
    iterExpense += transaction.type === "EXPENSE" ? transaction.amount : 0;

    transactionMap.set(periodKey, {
      income: iterIncome,
      expenses: iterExpense,
      startDate,
      endDate,
    });
  });

  // Convert to chart format and generate display labels
  const chartData = Array.from(transactionMap.entries()).map(
    ([periodKey, data]) => {
      let displayLabel: string;

      switch (groupingStrategy) {
        case "daily":
          displayLabel = data.startDate.toLocaleDateString("en-IN", {
            month: "short",
            day: "numeric",
          });
          break;

        case "weekly":
          // Show the week range
          const startLabel = data.startDate.toLocaleDateString("en-IN", {
            month: "short",
            day: "numeric",
          });
          const endLabel = data.endDate.toLocaleDateString("en-IN", {
            month: "short",
            day: "numeric",
          });
          displayLabel = `${startLabel} - ${endLabel}`;
          break;

        case "monthly":
          displayLabel = data.startDate.toLocaleDateString("en-IN", {
            month: "short",
            year: "2-digit",
          });
          break;
      }

      return {
        period: periodKey,
        periodLabel: displayLabel,
        income: data.income,
        expenses: data.expenses,
        net: data.income - data.expenses,
      };
    }
  );

  return chartData;
}
