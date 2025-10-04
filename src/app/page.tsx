"use client";

import { useState, useEffect } from "react";
import { useUser, UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import TransactionList from "@/components/transaction-list";
import Link from "next/link";
import { BarChart3 } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import AuthGuard from "@/components/auth-guard";
import Image from "next/image";
import { SummaryCardData } from "@/types/analytics";

export default function Home() {
  const { user } = useUser();
  const [summary, setSummary] = useState<SummaryCardData>({
    totalIncome: 0,
    totalExpenses: 0,
    netBalance: 0,
    incomeTransactionsCount: 0,
    expenseTransactionsCount: 0,
  });
  const [isLoadingSummary, setIsLoadingSummary] = useState(true);

  useEffect(() => {
    if (user) {
      loadSummary();
    }
  }, [user]);

  const loadSummary = async () => {
    try {
      setIsLoadingSummary(true);
      const response = await fetch("/api/summary");
      if (response.ok) {
        const data = await response.json();
        setSummary(data);
      }
    } catch (error) {
      console.error("Error loading summary:", error);
    } finally {
      setIsLoadingSummary(false);
    }
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <header className="bg-white shadow-lg border-b border-gray-200 backdrop-blur-sm">
          <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              {/* Brand Section */}
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl blur opacity-20"></div>
                  <div className="relative p-2 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
                    <Image
                      src="/finassi-icon.svg"
                      alt="Finassi Icon"
                      width={48}
                      height={48}
                      className="drop-shadow-sm"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                    Finassi
                  </h1>
                  <p className="text-sm text-gray-600 font-medium">
                    Personal Finance Dashboard
                  </p>
                </div>
              </div>

              <div className="text-center flex items-center space-x-2">
                <p className="text-2xl font-medium text-gray-700">
                  Welcome back,
                </p>
                <p className="text-2xl text-gray-900">{user?.firstName}</p>
              </div>

              {/* Right Section */}
              <div className="flex items-center space-x-4">
                {/* Analytics Button */}
                <Link href="/analytics">
                  <Button
                    variant="outline"
                    size="lg"
                    className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 hover:from-blue-100 hover:to-indigo-100 hover:border-blue-300 text-blue-700 hover:text-blue-800 transition-all duration-200 shadow-sm hover:shadow-md"
                  >
                    <BarChart3 className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">View Analytics</span>
                    <span className="sm:hidden">Analytics</span>
                  </Button>
                </Link>

                {/* User Section */}
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-blue-500 rounded-full blur opacity-20"></div>
                    <div className="relative">
                      <UserButton
                        appearance={{
                          elements: {
                            avatarBox:
                              "w-16 h-16 rounded-full ring-2 ring-blue-200 ring-offset-2 transition-all duration-200 hover:ring-blue-300 hover:ring-offset-1",
                          },
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-600">
                  Total Income
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-green-600">
                  {isLoadingSummary
                    ? "Loading..."
                    : formatCurrency(summary.totalIncome)}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {summary.incomeTransactionsCount} transactions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-600">
                  Total Expenses
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-red-600">
                  {isLoadingSummary
                    ? "Loading..."
                    : formatCurrency(summary.totalExpenses)}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {summary.expenseTransactionsCount} transactions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-600">
                  Net Balance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p
                  className={`text-2xl font-bold ${
                    summary.netBalance >= 0 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {isLoadingSummary
                    ? "Loading..."
                    : formatCurrency(summary.netBalance)}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {summary.netBalance >= 0 ? "Positive" : "Negative"} balance
                </p>
              </CardContent>
            </Card>
          </div>

          <TransactionList setSummary={setSummary} />
        </main>
      </div>
    </AuthGuard>
  );
}
