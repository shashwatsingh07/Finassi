"use client";

import { useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import CategoryPieChart from "@/components/category-pie-chart";
import TrendChart from "@/components/trend-chart";
import SpendingAnalytics from "@/components/spending-analytics";
import AnalyticsHeader from "@/components/analytics/AnalyticsHeader";
import AnalyticsSummaryCards from "@/components/analytics/AnalyticsSummaryCards";
import LoadingOverlay from "@/components/ui/LoadingOverlay";
import AuthGuard from "@/components/auth-guard";
import { useAnalytics } from "@/hooks/useAnalytics";

export default function AnalyticsPage() {
  const { user } = useUser();
  const {
    data,
    timeRange,
    customDateRange,
    isLoading,
    showCustomRange,
    isCustomMode,
    setCustomDateRange,
    loadAnalyticsData,
    handleTimeRangeChange,
    applyCustomRange,
    clearCustomRange,
    hasCustomRange,
  } = useAnalytics();

  // Load data when user is available
  useEffect(() => {
    if (user) {
      loadAnalyticsData();
    }
  }, [user, timeRange]);

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 relative">
        <LoadingOverlay isLoading={isLoading} />

        <AnalyticsHeader
          timeRange={timeRange}
          isCustomMode={isCustomMode}
          customDateRange={customDateRange}
          showCustomRange={showCustomRange}
          onTimeRangeChange={handleTimeRangeChange}
          onCustomDateRangeChange={setCustomDateRange}
          onApplyCustomRange={applyCustomRange}
          onClearCustomRange={clearCustomRange}
          hasCustomRange={hasCustomRange}
        />

        <main className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <AnalyticsSummaryCards data={data} />

          {/* Charts */}
          <div className="space-y-8">
            {/* Trend */}
            <TrendChart data={data.transactions} />

            {/* Category Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <CategoryPieChart
                data={data.expenseByCategory}
                title="Expenses by Category"
                description="Breakdown of your spending by category"
              />
              <CategoryPieChart
                data={data.incomeByCategory}
                title="Income by Category"
                description="Breakdown of your income sources"
              />
            </div>

            {/* Spending Analytics */}
            <SpendingAnalytics expenseData={data.expenseByCategory} />
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
