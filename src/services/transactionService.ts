import { CreateTransactionData, Transaction } from "@/types";

export class TransactionService {
  // Create a new transaction
  static async create(data: CreateTransactionData): Promise<Transaction> {
    const response = await fetch("/api/transactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to create transaction");
    }

    return response.json();
  }

  // Update an existing transaction
  static async update(
    id: string,
    data: Partial<CreateTransactionData>
  ): Promise<Transaction> {
    const response = await fetch(`/api/transactions/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to update transaction");
    }

    return response.json();
  }

  // Delete a transaction
  static async delete(id: string): Promise<void> {
    const response = await fetch(`/api/transactions/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to delete transaction");
    }
  }

  // Fetch transactions with filters
  static async fetchWithFilters(params: {
    page?: number;
    limit?: number;
    startDate?: string;
    endDate?: string;
    type?: string;
    categoryId?: string;
  }) {
    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.append(key, value.toString());
      }
    });

    const response = await fetch(
      `/api/transactions?${searchParams.toString()}`
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to fetch transactions");
    }

    return response.json();
  }
}
