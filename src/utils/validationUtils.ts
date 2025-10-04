import { VALIDATION, CATEGORY_LIMITS, ERROR_MESSAGES } from "@/constants";

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

// Validate required fields
export function validateRequired(
  value: any,
  fieldName: string
): ValidationResult {
  if (!value || (typeof value === "string" && !value.trim())) {
    return {
      isValid: false,
      error: `${fieldName} is required`,
    };
  }
  return { isValid: true };
}

// Validate amount using centralized constants
export function validateAmount(value: string): ValidationResult {
  const num = Number(value);

  if (
    isNaN(num) ||
    num < VALIDATION.MIN_AMOUNT ||
    num > VALIDATION.MAX_AMOUNT
  ) {
    return {
      isValid: false,
      error: ERROR_MESSAGES.INVALID_AMOUNT,
    };
  }

  return { isValid: true };
}

// Validate text length using constants
export function validateTextLength(
  value: string,
  minLength: number = CATEGORY_LIMITS.NAME_MIN_LENGTH,
  fieldName: string = "Field"
): ValidationResult {
  if (value.length < minLength) {
    return {
      isValid: false,
      error: `${fieldName} must be at least ${minLength} characters`,
    };
  }

  if (value.length > VALIDATION.MAX_DESCRIPTION_LENGTH) {
    return {
      isValid: false,
      error: `${fieldName} must be less than ${VALIDATION.MAX_DESCRIPTION_LENGTH} characters`,
    };
  }

  return { isValid: true };
}

// Validate category selection
export function validateCategoryId(categoryId: string): ValidationResult {
  if (!categoryId || categoryId.trim() === "") {
    return {
      isValid: false,
      error: "Please select a category",
    };
  }

  return { isValid: true };
}

// Category-specific validation
export function validateCategoryData(data: { name: string }): {
  isValid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  // Validate name
  const nameValidation = validateTextLength(data.name, 1, "Category name");
  if (!nameValidation.isValid) {
    errors.name = nameValidation.error!;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

// Transaction-specific validation (combines multiple validations)
export function validateTransactionData(data: {
  amount: string;
  description: string;
  categoryId: string;
}): { isValid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  // Validate amount
  const amountValidation = validateAmount(data.amount);
  if (!amountValidation.isValid) {
    errors.amount = amountValidation.error!;
  }

  // Validate description
  const descriptionValidation = validateTextLength(
    data.description,
    1,
    "Description"
  );
  if (!descriptionValidation.isValid) {
    errors.description = descriptionValidation.error!;
  }

  // Validate category
  const categoryValidation = validateCategoryId(data.categoryId);
  if (!categoryValidation.isValid) {
    errors.categoryId = categoryValidation.error!;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
