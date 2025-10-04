import { useState, useCallback } from "react";
import { Category } from "@/types";

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCategories = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch("/api/categories");
      if (response.ok) {
        const data = await response.json();
        setCategories(data);

        // If no categories exist, create default ones
        if (data.length === 0) {
          await fetch("/api/categories/seed", { method: "POST" });
          // Reload categories
          const response2 = await fetch("/api/categories");
          if (response2.ok) {
            const data2 = await response2.json();
            setCategories(data2.categories || data2);
          }
        }
      } else {
        setError("Failed to load categories");
      }
    } catch (err) {
      console.error("Error loading categories:", err);
      setError("Error loading categories");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createCategory = async (categoryData: {
    name: string;
    type: "INCOME" | "EXPENSE";
    icon: string;
    color: string;
  }) => {
    try {
      setError(null);
      const response = await fetch("/api/categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(categoryData),
      });

      if (response.ok) {
        const newCategory = await response.json();
        setCategories((prev) => [...prev, newCategory]);
        return newCategory;
      } else {
        setError("Failed to create category");
        return null;
      }
    } catch (err) {
      console.error("Error creating category:", err);
      setError("Error creating category");
      return null;
    }
  };

  const getCategoriesByType = (type: "INCOME" | "EXPENSE") => {
    return categories.filter((cat) => cat.type === type);
  };

  return {
    categories,
    isLoading,
    error,
    loadCategories,
    createCategory,
    getCategoriesByType,
  };
}
