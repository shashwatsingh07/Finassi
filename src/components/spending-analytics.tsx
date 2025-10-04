"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { UI_CONSTANTS, CURRENCY } from "@/constants";
import { SpendingAnalyticsProps } from "@/types/analytics";

export default function SpendingAnalytics({
  expenseData,
}: SpendingAnalyticsProps) {
  // Sort by amount and take top categories using constant
  const topCategories = expenseData
    .sort((a, b) => b.amount - a.amount)
    .slice(0, UI_CONSTANTS.TOP_CATEGORIES_LIMIT);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium">{label}</p>
          <p className="text-sm text-gray-600">
            Amount: {formatCurrency(data.amount)}
          </p>
          <p className="text-sm text-gray-600">Transactions: {data.count}</p>
          <p className="text-sm text-gray-600">
            Avg per transaction: {formatCurrency(data.amount / data.count)}
          </p>
        </div>
      );
    }
    return null;
  };

  if (topCategories.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Top Spending Categories</CardTitle>
          <CardDescription>Your highest expense categories</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-[300px] text-gray-500">
            No expense data available
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Bar Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Top Spending Categories</CardTitle>
          <CardDescription>
            Your highest expense categories this period
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topCategories}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="category"
                  angle={-15}
                  textAnchor="end"
                  height={80}
                />
                <YAxis
                  tickFormatter={(value) => `${CURRENCY.SYMBOL}${value}`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="amount" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Highest Category</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(topCategories[0]?.amount || 0)}
            </div>
            <p className="text-sm text-gray-600 mt-1">
              {topCategories[0]?.category || "None"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Most Frequent</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                expenseData.reduce(
                  (max, cat) => (cat.count > max.count ? cat : max),
                  expenseData[0] || { count: 0, category: "None" }
                ).count
              }
            </div>
            <p className="text-sm text-gray-600 mt-1">
              {
                expenseData.reduce(
                  (max, cat) => (cat.count > max.count ? cat : max),
                  expenseData[0] || { category: "None" }
                ).category
              }
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Categories</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{expenseData.length}</div>
            <p className="text-sm text-gray-600 mt-1">Active categories</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
