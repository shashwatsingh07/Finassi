/**
 * Application-wide constants and configuration values
 */

// API and Pagination Constants
export const PAGINATION_DEFAULTS = {
  PAGE: 1,
  LIMIT: 10,
  MAX_LIMIT: 100,
} as const;

// File Upload Constants
export const FILE_UPLOAD = {
  MAX_SIZE_BYTES: 10 * 1024 * 1024, // 10MB
  MAX_SIZE_MB: 10,
  SUPPORTED_IMAGE_TYPES: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
  SUPPORTED_FILE_TYPES: [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "application/pdf",
  ],
} as const;

// Date and Time Constants
export const DATE_RANGES = {
  ALL: "all",
  LAST_7_DAYS: "7d",
  LAST_30_DAYS: "30d",
  LAST_90_DAYS: "90d",
  LAST_YEAR: "1y",
  CUSTOM: "custom",
} as const;

export const TIME_RANGE_DAYS = {
  [DATE_RANGES.LAST_7_DAYS]: 7,
  [DATE_RANGES.LAST_30_DAYS]: 30,
  [DATE_RANGES.LAST_90_DAYS]: 90,
  [DATE_RANGES.LAST_YEAR]: 365,
} as const;

// Transaction and Category Constants
export const TRANSACTION_TYPES = {
  INCOME: "INCOME",
  EXPENSE: "EXPENSE",
} as const;

export const CATEGORY_LIMITS = {
  NAME_MIN_LENGTH: 1,
  NAME_MAX_LENGTH: 50,
  DESCRIPTION_MAX_LENGTH: 255,
} as const;

// UI Constants
export const UI_CONSTANTS = {
  RECENT_TRANSACTIONS_LIMIT: 5,
  TOP_CATEGORIES_LIMIT: 5,
  CHART_HEIGHT: 300,
  DEBOUNCE_DELAY: 300,
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  UNAUTHORIZED: "Unauthorized access",
  INVALID_FILE_TYPE:
    "Unsupported file type. Please upload an image (JPEG, PNG, WebP) or PDF file.",
  FILE_TOO_LARGE: "File too large. Please upload a smaller file.",
  INVALID_AMOUNT: "Please enter a valid amount greater than 0",
  REQUIRED_FIELD: "This field is required",
  CATEGORY_EXISTS: "Category with this name already exists",
  TRANSACTION_NOT_FOUND: "Transaction not found",
  CATEGORY_NOT_FOUND: "Category not found",
  INTERNAL_SERVER_ERROR: "Internal server error",
} as const;

// API Response Messages
export const SUCCESS_MESSAGES = {
  TRANSACTION_CREATED: "Transaction created successfully",
  TRANSACTION_UPDATED: "Transaction updated successfully",
  TRANSACTION_DELETED: "Transaction deleted successfully",
  CATEGORY_CREATED: "Category created successfully",
  CATEGORY_UPDATED: "Category updated successfully",
  RECEIPT_ANALYZED: "Receipt analyzed successfully",
  DEFAULT_CATEGORIES_CREATED: "Default categories created successfully",
} as const;

// Default Category Data
export const DEFAULT_CATEGORIES = [
  // Income categories
  { name: "Salary", type: "INCOME" as const, icon: "💰", color: "#10B981" },
  { name: "Freelance", type: "INCOME" as const, icon: "💻", color: "#059669" },
  { name: "Investment", type: "INCOME" as const, icon: "📈", color: "#047857" },
  { name: "Gift", type: "INCOME" as const, icon: "🎁", color: "#065F46" },

  // Expense categories
  {
    name: "Food & Dining",
    type: "EXPENSE" as const,
    icon: "🍕",
    color: "#EF4444",
  },
  {
    name: "Transportation",
    type: "EXPENSE" as const,
    icon: "🚗",
    color: "#F97316",
  },
  { name: "Shopping", type: "EXPENSE" as const, icon: "🛍️", color: "#EAB308" },
  {
    name: "Entertainment",
    type: "EXPENSE" as const,
    icon: "🎬",
    color: "#8B5CF6",
  },
  {
    name: "Bills & Utilities",
    type: "EXPENSE" as const,
    icon: "💡",
    color: "#06B6D4",
  },
  {
    name: "Healthcare",
    type: "EXPENSE" as const,
    icon: "🏥",
    color: "#EC4899",
  },
  { name: "Education", type: "EXPENSE" as const, icon: "📚", color: "#3B82F6" },
  { name: "Travel", type: "EXPENSE" as const, icon: "✈️", color: "#14B8A6" },
  { name: "Other", type: "EXPENSE" as const, icon: "📦", color: "#6B7280" },
] as const;

// AI/Receipt Analysis Constants
export const AI_CONSTANTS = {
  GEMINI_MODEL: "gemini-1.5-flash",
  DEFAULT_DESCRIPTION: "Receipt transaction",
  DEFAULT_CATEGORY: "Other",
  MAX_DESCRIPTION_LENGTH: 50,
} as const;

// Currency and Formatting
export const CURRENCY = {
  CODE: "INR",
  LOCALE: "en-IN",
  SYMBOL: "₹",
} as const;

// Validation Constants
export const VALIDATION = {
  MIN_AMOUNT: 0.01,
  MAX_AMOUNT: 999999999,
  MIN_DESCRIPTION_LENGTH: 1,
  MAX_DESCRIPTION_LENGTH: 255,
} as const;
