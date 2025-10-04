/**
 * Analytics-specific interfaces and types
 */

// Category data with aggregated metrics
export interface CategoryData {
  category: string;
  amount: number;
  count: number;
  color: string;
}

// Analytics data structure for dashboard
export interface AnalyticsData {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  incomeByCategory: CategoryData[];
  expenseByCategory: CategoryData[];
  transactions: TransactionTrendData[];
}

// Transaction data for trend analysis
export interface TransactionTrendData {
  date: string;
  type: string;
  amount: number;
}

// Date range filter for analytics
export interface DateRangeFilter {
  startDate: string;
  endDate: string;
}

// Analytics state management
export interface AnalyticsState {
  data: AnalyticsData;
  timeRange: string;
  customDateRange: DateRangeFilter;
  isLoading: boolean;
  showCustomRange: boolean;
  isCustomMode: boolean;
}

// Analytics header props
export interface AnalyticsHeaderProps {
  timeRange: string;
  isCustomMode: boolean;
  customDateRange: DateRangeFilter;
  showCustomRange: boolean;
  onTimeRangeChange: (value: string) => void;
  onCustomDateRangeChange: (range: DateRangeFilter) => void;
  onApplyCustomRange: () => void;
  onClearCustomRange: () => void;
  hasCustomRange: () => boolean;
}

// Summary card data for dashboard
export interface SummaryCardData {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  incomeTransactionsCount: number;
  expenseTransactionsCount: number;
}

// Chart component props
export interface ChartProps {
  data: CategoryData[];
  title: string;
  description: string;
}

// Trend chart props
export interface TrendChartProps {
  data: TransactionTrendData[];
}

// Spending analytics props
export interface SpendingAnalyticsProps {
  expenseData: CategoryData[];
}
