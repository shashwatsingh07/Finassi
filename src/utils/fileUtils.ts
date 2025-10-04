import { FILE_UPLOAD, ERROR_MESSAGES } from "@/constants";

export interface FileValidationResult {
  isValid: boolean;
  error?: string;
}

// Validate if file type is supported for receipt scanning
export function validateFileType(file: File): FileValidationResult {
  const isImage = file.type.startsWith("image/");
  const isPDF = file.type === "application/pdf";

  if (!isImage && !isPDF) {
    return {
      isValid: false,
      error: ERROR_MESSAGES.INVALID_FILE_TYPE,
    };
  }

  return { isValid: true };
}

// Validate file size using centralized constant
export function validateFileSize(file: File): FileValidationResult {
  if (file.size > FILE_UPLOAD.MAX_SIZE_BYTES) {
    return {
      isValid: false,
      error: `File too large. Please select a file smaller than ${FILE_UPLOAD.MAX_SIZE_MB}MB`,
    };
  }

  return { isValid: true };
}

// Convert file to base64 string
export function convertFileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Comprehensive file validation
export function validateFile(file: File): FileValidationResult {
  const typeValidation = validateFileType(file);
  if (!typeValidation.isValid) {
    return typeValidation;
  }

  const sizeValidation = validateFileSize(file);
  if (!sizeValidation.isValid) {
    return sizeValidation;
  }

  return { isValid: true };
}
