"use client";

import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

interface ReceiptScannerButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

export default function ReceiptScannerButton({
  onClick,
  disabled = false,
}: ReceiptScannerButtonProps) {
  return (
    <div className="border-b pb-4">
      <Button
        type="button"
        variant="outline"
        onClick={onClick}
        disabled={disabled}
        className="w-full"
      >
        <Sparkles className="h-4 w-4 mr-2" />
        Scan Receipt with AI
      </Button>
      <p className="text-xs text-gray-500 mt-2 text-center">
        Upload a receipt and let AI extract the transaction details
      </p>
    </div>
  );
}
