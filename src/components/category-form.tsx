"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useFormValidation } from "@/hooks/useFormValidation";
import { validateCategoryData } from "@/utils/validationUtils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CategoryFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (category: {
    name: string;
    type: "INCOME" | "EXPENSE";
    icon: string;
    color: string;
  }) => void;
  type?: "INCOME" | "EXPENSE";
  isLoading?: boolean;
}

const defaultIcons = [
  "💰",
  "💳",
  "🏦",
  "📊",
  "🎯",
  "🏪",
  "🍔",
  "⛽",
  "🏠",
  "🚗",
  "🛍️",
  "🎬",
  "📚",
  "🏥",
  "✈️",
  "🎵",
  "☕",
  "🍕",
  "📱",
  "💡",
];

const defaultColors = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#06b6d4",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#64748b",
  "#84cc16",
];

export default function CategoryForm({
  isOpen,
  onClose,
  onSubmit,
  type = "EXPENSE",
  isLoading = false,
}: CategoryFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    type: type,
    icon: "💰",
    color: "#ef4444",
  });

  const { errors, setFieldError, clearFieldError, clearAllErrors } =
    useFormValidation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form data using utility function
    const validation = validateCategoryData(formData);

    if (!validation.isValid) {
      // Set errors for invalid fields
      Object.entries(validation.errors).forEach(([field, error]) => {
        setFieldError(field, error);
      });
      return;
    }

    onSubmit({
      name: formData.name.trim(),
      type: formData.type,
      icon: formData.icon,
      color: formData.color,
    });
  };

  const handleClose = () => {
    setFormData({
      name: "",
      type: type,
      icon: "💰",
      color: "#ef4444",
    });
    clearAllErrors();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Category</DialogTitle>
          <DialogDescription>
            Create a new category for your transactions.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Category Name</Label>
            <Input
              id="name"
              placeholder="Enter category name"
              value={formData.name}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, name: e.target.value }));
                clearFieldError("name");
              }}
            />
            {errors.name && (
              <p className="text-sm text-red-600">{errors.name}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <Select
              value={formData.type}
              onValueChange={(value: "INCOME" | "EXPENSE") =>
                setFormData((prev) => ({ ...prev, type: value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="INCOME">Income</SelectItem>
                <SelectItem value="EXPENSE">Expense</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Icon</Label>
            <div className="grid grid-cols-10 gap-2">
              {defaultIcons.map((icon) => (
                <button
                  key={icon}
                  type="button"
                  className={`p-1 rounded border text-lg hover:bg-gray-100 ${
                    formData.icon === icon ? "bg-blue-100 border-blue-500" : ""
                  }`}
                  onClick={() => setFormData((prev) => ({ ...prev, icon }))}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Color</Label>
            <div className="grid grid-cols-10 gap-2">
              {defaultColors.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`w-8 h-8 rounded border-2 ${
                    formData.color === color
                      ? "border-gray-800"
                      : "border-gray-300"
                  }`}
                  style={{ backgroundColor: color }}
                  onClick={() => setFormData((prev) => ({ ...prev, color }))}
                />
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Creating..." : "Create Category"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
