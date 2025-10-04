"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Calendar } from "lucide-react";
import Link from "next/link";
import CustomDateRangePicker from "./CustomDateRangePicker";

interface DateRangeFilter {
  startDate: string;
  endDate: string;
}

interface AnalyticsHeaderProps {
  timeRange: string;
  isCustomMode: boolean;
  customDateRange: DateRangeFilter;
  showCustomRange: boolean;
  onTimeRangeChange: (value: string) => void;
  onCustomDateRangeChange: React.Dispatch<
    React.SetStateAction<DateRangeFilter>
  >;
  onApplyCustomRange: () => void;
  onClearCustomRange: () => void;
  hasCustomRange: () => boolean;
}

export default function AnalyticsHeader({
  timeRange,
  isCustomMode,
  customDateRange,
  showCustomRange,
  onTimeRangeChange,
  onCustomDateRangeChange,
  onApplyCustomRange,
  onClearCustomRange,
  hasCustomRange,
}: AnalyticsHeaderProps) {
  return (
    <header className="bg-white shadow-lg border-b border-gray-200 backdrop-blur-sm">
      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Header Row */}
        <div className="flex items-center justify-between py-6">
          <div className="flex items-center space-x-4">
            <Link href="/">
              <Button
                variant="ghost"
                size="sm"
                className="hover:bg-gray-100 transition-colors duration-200 rounded-lg px-3 py-2"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Back to Dashboard</span>
                <span className="sm:hidden">Back</span>
              </Button>
            </Link>
            <div className="h-6 w-px bg-gray-300 hidden sm:block" />
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-50 rounded-lg">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                  Analytics Dashboard
                </h1>
                <p className="text-sm text-gray-600 hidden sm:block">
                  Comprehensive view of your financial data
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* Time Range Selector with improved styling */}
            <div className="flex items-center space-x-2">
              <Label className="text-sm font-medium text-gray-700 hidden sm:block">
                Time Period:
              </Label>
              <Select
                value={isCustomMode ? "custom" : timeRange}
                onValueChange={onTimeRangeChange}
              >
                <SelectTrigger className="w-[160px] sm:w-[180px] bg-white border-gray-200 shadow-sm hover:border-gray-300 transition-colors duration-200">
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent className="shadow-lg border-gray-200">
                  <SelectItem value="all" className="hover:bg-gray-50">
                    All time
                  </SelectItem>
                  <SelectItem value="7d" className="hover:bg-gray-50">
                    Last 7 days
                  </SelectItem>
                  <SelectItem value="30d" className="hover:bg-gray-50">
                    Last 30 days
                  </SelectItem>
                  <SelectItem value="90d" className="hover:bg-gray-50">
                    Last 90 days
                  </SelectItem>
                  <SelectItem value="1y" className="hover:bg-gray-50">
                    Last year
                  </SelectItem>
                  <SelectItem value="custom" className="hover:bg-gray-50">
                    Custom range
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Enhanced Custom Date Range Panel */}
        <CustomDateRangePicker
          dateRange={customDateRange}
          onDateRangeChange={onCustomDateRangeChange}
          onApply={onApplyCustomRange}
          onClear={onClearCustomRange}
          hasCustomRange={hasCustomRange}
          showCustomRange={showCustomRange}
        />
      </div>
    </header>
  );
}
