import { useState, useCallback } from "react";
import { AnalyticsData, DateRangeFilter } from "@/types/analytics";
import { DATE_RANGES } from "@/constants";
import {
  buildAnalyticsUrl,
  hasCustomDateRange,
  resetCustomDateRange,
} from "@/utils/dateUtils";

const initialAnalyticsData: AnalyticsData = {
  totalIncome: 0,
  totalExpenses: 0,
  netBalance: 0,
  incomeByCategory: [],
  expenseByCategory: [],
  transactions: [],
};

const initialDateRange: DateRangeFilter = {
  startDate: "",
  endDate: "",
};

export function useAnalytics() {
  // State management
  const [data, setData] = useState<AnalyticsData>(initialAnalyticsData);
  const [timeRange, setTimeRange] = useState<string>(DATE_RANGES.ALL);
  const [customDateRange, setCustomDateRange] =
    useState<DateRangeFilter>(initialDateRange);
  const [isLoading, setIsLoading] = useState(true);
  const [showCustomRange, setShowCustomRange] = useState(false);
  const [isCustomMode, setIsCustomMode] = useState(false);

  // Load analytics data from API
  const loadAnalyticsData = useCallback(async () => {
    try {
      setIsLoading(true);
      const url = buildAnalyticsUrl(timeRange, isCustomMode, customDateRange);

      const response = await fetch(url);
      if (response.ok) {
        const result = await response.json();
        setData(result);
      } else {
        console.error("Failed to load analytics data:", response.statusText);
      }
    } catch (error) {
      console.error("Error loading analytics data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [timeRange, customDateRange]);

  // Handle time range changes (predefined ranges or custom)
  const handleTimeRangeChange = useCallback((value: string) => {
    if (value === DATE_RANGES.CUSTOM) {
      setIsCustomMode(true);
      setShowCustomRange(true);
    } else {
      setIsCustomMode(false);
      setTimeRange(value);
      setCustomDateRange(resetCustomDateRange());
      setShowCustomRange(false);
    }
  }, []);

  // Apply custom date range
  const applyCustomRange = useCallback(() => {
    loadAnalyticsData();
  }, [loadAnalyticsData]);

  // Clear custom date range and return to default
  const clearCustomRange = useCallback(() => {
    setCustomDateRange(resetCustomDateRange());
    setShowCustomRange(false);
    setIsCustomMode(false);
    setTimeRange(DATE_RANGES.ALL);
  }, []);

  // Check if custom range has values
  const checkHasCustomRange = useCallback((): boolean => {
    return hasCustomDateRange(customDateRange);
  }, [customDateRange]);

  return {
    // State
    data,
    timeRange,
    customDateRange,
    isLoading,
    showCustomRange,
    isCustomMode,

    // Actions
    setCustomDateRange,
    loadAnalyticsData,
    handleTimeRangeChange,
    applyCustomRange,
    clearCustomRange,
    hasCustomRange: checkHasCustomRange,
  };
}
