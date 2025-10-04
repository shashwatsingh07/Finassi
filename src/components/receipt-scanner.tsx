"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Upload, Camera, Loader2, CheckCircle, XCircle } from "lucide-react";
import { validateFile, convertFileToBase64 } from "@/utils/fileUtils";

interface ReceiptScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onReceiptAnalyzed: (data: {
    amount: number;
    description: string;
    date: string;
    type: "EXPENSE";
    suggestedCategory: string;
  }) => void;
  isLoading?: boolean;
}

export default function ReceiptScanner({
  isOpen,
  onClose,
  onReceiptAnalyzed,
  isLoading = false,
}: ReceiptScannerProps) {
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisStatus, setAnalysisStatus] = useState<
    "idle" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (file: File) => {
    // Validate file using utility function
    const validation = validateFile(file);
    if (!validation.isValid) {
      setAnalysisStatus("error");
      setErrorMessage(validation.error!);
      return;
    }

    setAnalyzing(true);
    setAnalysisStatus("idle");
    setErrorMessage("");

    try {
      // Convert file to base64 using utility function
      const base64Data = await convertFileToBase64(file);

      // Send to API for analysis using simplified Gemini Vision approach
      const response = await fetch("/api/receipt/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fileData: base64Data,
          mimeType: file.type,
          fileName: file.name,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to analyze receipt");
      }

      const result = await response.json();

      if (result.success && result.data) {
        setAnalysisStatus("success");
        onReceiptAnalyzed(result.data);

        // Auto-close after showing success message
        setTimeout(() => {
          onClose();
        }, 1500);
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (error) {
      console.error("Receipt analysis error:", error);
      setAnalysisStatus("error");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to analyze receipt. Please try again."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFileSelect(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      handleFileSelect(files[0]);
    }
  };

  const handleClose = () => {
    setAnalyzing(false);
    setAnalysisStatus("idle");
    setErrorMessage("");
    setDragActive(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onClose();
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            Scan Receipt with AI
          </DialogTitle>
          <DialogDescription>
            Upload an image or PDF of your receipt to automatically extract
            transaction details
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* File Upload Area */}
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              dragActive
                ? "border-primary bg-primary/5"
                : "border-gray-300 hover:border-gray-400"
            }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={openFileDialog}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf,application/pdf"
              className="hidden"
              onChange={handleFileInputChange}
              disabled={analyzing}
            />

            {analyzing ? (
              <div className="flex flex-col items-center space-y-2">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-sm text-gray-600">Analyzing receipt...</p>
              </div>
            ) : analysisStatus === "success" ? (
              <div className="flex flex-col items-center space-y-2">
                <CheckCircle className="h-8 w-8 text-green-600" />
                <p className="text-sm text-green-600">
                  Receipt analyzed successfully!
                </p>
              </div>
            ) : analysisStatus === "error" ? (
              <div className="flex flex-col items-center space-y-2">
                <XCircle className="h-8 w-8 text-red-600" />
                <p className="text-sm text-red-600">{errorMessage}</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAnalysisStatus("idle");
                    setErrorMessage("");
                  }}
                >
                  Try Again
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-4">
                <Upload className="h-12 w-12 text-gray-400" />
                <div>
                  <p className="text-sm font-medium">
                    Drop your receipt here, or click to browse
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Supports images (PNG, JPG, JPEG, WebP) and PDF files (max
                    10MB)
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={openFileDialog}>
                  <Camera className="h-4 w-4 mr-2" />
                  Choose File
                </Button>
              </div>
            )}
          </div>

          {/* Tips */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-blue-900 mb-2">
              📸 Tips for best results:
            </h4>
            <ul className="text-xs text-blue-800 space-y-1">
              <li>• Ensure the receipt is well-lit and clearly visible</li>
              <li>• Capture the entire receipt, including total amount</li>
              <li>• Avoid shadows and blurry images</li>
              <li>• Make sure text is readable</li>
              <li>• PDF receipts work great for digital receipts</li>
            </ul>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={analyzing}>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
