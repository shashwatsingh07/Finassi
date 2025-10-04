"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar, X } from "lucide-react";

interface DateRangeFilter {
  startDate: string;
  endDate: string;
}

interface CustomDateRangePickerProps {
  dateRange: DateRangeFilter;
  onDateRangeChange: React.Dispatch<React.SetStateAction<DateRangeFilter>>;
  onApply: () => void;
  onClear: () => void;
  hasCustomRange: () => boolean;
  showCustomRange: boolean;
}

export default function CustomDateRangePicker({
  dateRange,
  onDateRangeChange,
  onApply,
  onClear,
  hasCustomRange,
  showCustomRange,
}: CustomDateRangePickerProps) {
  if (!showCustomRange) {
    return null;
  }

  return (
    <div className="border-t border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
      <div className="px-4 py-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-6">
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-semibold text-gray-800">
              Custom Date Range
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 flex-1">
            <div className="flex items-center space-x-3">
              <Label
                htmlFor="analytics-start-date"
                className="text-sm font-medium text-gray-700 min-w-[50px]"
              >
                From:
              </Label>
              <Input
                id="analytics-start-date"
                type="date"
                value={dateRange.startDate}
                onChange={(e) =>
                  onDateRangeChange((prev) => ({
                    ...prev,
                    startDate: e.target.value,
                  }))
                }
                className="w-auto bg-white border-gray-200 shadow-sm focus:border-blue-500 focus:ring-blue-500 transition-colors duration-200"
              />
            </div>

            <div className="flex items-center space-x-3">
              <Label
                htmlFor="analytics-end-date"
                className="text-sm font-medium text-gray-700 min-w-[25px]"
              >
                To:
              </Label>
              <Input
                id="analytics-end-date"
                type="date"
                value={dateRange.endDate}
                onChange={(e) =>
                  onDateRangeChange((prev) => ({
                    ...prev,
                    endDate: e.target.value,
                  }))
                }
                className="w-auto bg-white border-gray-200 shadow-sm focus:border-blue-500 focus:ring-blue-500 transition-colors duration-200"
              />
            </div>

            {hasCustomRange() && <Button onClick={onApply}>Apply</Button>}

            {hasCustomRange() && (
              <Button
                variant="outline"
                size="sm"
                onClick={onClear}
                className="bg-white border-gray-200 hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-colors duration-200"
              >
                <X className="h-4 w-4 mr-1" />
                Clear Range
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
