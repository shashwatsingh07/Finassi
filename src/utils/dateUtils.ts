import { DATE_RANGES, TIME_RANGE_DAYS } from "@/constants";
import { DateRangeFilter } from "@/types/analytics";

// Create date range based on predefined time range
export function createDateRangeFromTimeRange(
  timeRange: string
): { startDate: Date; endDate: Date } | null {
  if (timeRange === DATE_RANGES.ALL) {
    return null;
  }

  const endDate = new Date();
  const startDate = new Date();

  const days = TIME_RANGE_DAYS[timeRange as keyof typeof TIME_RANGE_DAYS];
  if (days) {
    startDate.setDate(startDate.getDate() - days);
    return { startDate, endDate };
  }

  return null;
}

// Convert custom date range to URL parameters
export function buildDateRangeParams(
  customDateRange: DateRangeFilter
): URLSearchParams {
  const params = new URLSearchParams();

  if (customDateRange.startDate) {
    params.append(
      "startDate",
      new Date(customDateRange.startDate).toISOString()
    );
  }

  if (customDateRange.endDate) {
    // Set end date to end of day to include transactions on that date
    const endDate = new Date(customDateRange.endDate);
    endDate.setHours(23, 59, 59, 999);
    params.append("endDate", endDate.toISOString());
  }

  return params;
}

// Build analytics API URL with filters
export function buildAnalyticsUrl(
  timeRange: string,
  isCustomMode: boolean,
  customDateRange: DateRangeFilter
): string {
  let url = "/api/summary";

  if (isCustomMode && (customDateRange.startDate || customDateRange.endDate)) {
    const params = buildDateRangeParams(customDateRange);
    url += `?${params.toString()}`;
  } else if (!isCustomMode && timeRange !== DATE_RANGES.ALL) {
    const dateRange = createDateRangeFromTimeRange(timeRange);
    if (dateRange) {
      url += `?startDate=${dateRange.startDate.toISOString()}&endDate=${dateRange.endDate.toISOString()}`;
    }
  }

  return url;
}

// Check if custom date range has values
export function hasCustomDateRange(customDateRange: DateRangeFilter): boolean {
  return !!(customDateRange.startDate || customDateRange.endDate);
}

// Reset custom date range to empty state
export function resetCustomDateRange(): DateRangeFilter {
  return { startDate: "", endDate: "" };
}

// Validate date range (start should be before end)
export function validateDateRange(customDateRange: DateRangeFilter): {
  isValid: boolean;
  error?: string;
} {
  if (!customDateRange.startDate || !customDateRange.endDate) {
    return { isValid: true }; // Allow partial ranges
  }

  const startDate = new Date(customDateRange.startDate);
  const endDate = new Date(customDateRange.endDate);

  if (startDate > endDate) {
    return {
      isValid: false,
      error: "Start date must be before end date",
    };
  }

  return { isValid: true };
}
