import { useState } from "react";

// Simplified form validation hook for assignment purposes
export function useFormValidation() {
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Set error for a specific field
  const setFieldError = (field: string, error: string) => {
    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  // Clear error for a specific field
  const clearFieldError = (field: string) => {
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[field];
      return newErrors;
    });
  };

  // Clear all errors
  const clearAllErrors = () => {
    setErrors({});
  };

  // Check if there are any errors
  const hasErrors = () => {
    return Object.keys(errors).length > 0;
  };

  // Get error for a specific field
  const getFieldError = (field: string) => {
    return errors[field];
  };

  return {
    errors,
    setFieldError,
    clearFieldError,
    clearAllErrors,
    hasErrors,
    getFieldError,
  };
}
