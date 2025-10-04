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
import { Plus } from "lucide-react";
import { Category } from "@/types";

interface CategorySelectorProps {
  label: string;
  value: string;
  onChange: (categoryId: string) => void;
  categories: Category[];
  onCreateCategory: () => void;
  isLoading?: boolean;
  error?: string;
}

export default function CategorySelector({
  label,
  value,
  onChange,
  categories,
  onCreateCategory,
  isLoading = false,
  error,
}: CategorySelectorProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label>{label}</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onCreateCategory}
          className="h-8 px-2"
        >
          <Plus className="h-3 w-3 mr-1" />
          New
        </Button>
      </div>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue placeholder="Select category" />
        </SelectTrigger>
        <SelectContent>
          {isLoading ? (
            <SelectItem value="loading" disabled>
              Loading categories...
            </SelectItem>
          ) : categories.length === 0 ? (
            <SelectItem value="empty" disabled>
              No categories available
            </SelectItem>
          ) : (
            categories.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                <div className="flex items-center">
                  {category.icon && (
                    <span className="mr-2">{category.icon}</span>
                  )}
                  {category.name}
                </div>
              </SelectItem>
            ))
          )}
        </SelectContent>
      </Select>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
