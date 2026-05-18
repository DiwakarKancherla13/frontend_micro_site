import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Search,
  Download,
  TrendingDown,
  Receipt,
  AlertCircle,
  CheckCircle,
  XCircle,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { Transaction } from "../services/transactionService";
import {
  getTransactions,
  formatTransactionDate,
  formatTransactionTime,
  getTransactionStatusBadge,
} from "../services/transactionService";
import { formatCurrency } from "../services/customerService";

export const TransactionsPage = () => {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "approved" | "declined">("all");

  useEffect(() => {
    const loadTransactions = async () => {
      setLoading(true);
      const data = await getTransactions();
      setTransactions(data);
      setFilteredTransactions(data);
      setLoading(false);
    };
    loadTransactions();
  }, []);

  useEffect(() => {
    let filtered = transactions;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (txn) =>
          txn.merchant_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          txn.transaction_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          txn.merchant_category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (filterStatus === "approved") {
      filtered = filtered.filter((txn) => txn.decline_code === 0);
    } else if (filterStatus === "declined") {
      filtered = filtered.filter((txn) => txn.decline_code > 0);
    }

    setFilteredTransactions(filtered);
  }, [searchTerm, filterStatus, transactions]);

  const approvedCount = transactions.filter((txn) => txn.decline_code === 0).length;
  const declinedCount = transactions.filter((txn) => txn.decline_code > 0).length;
  const totalAmount = transactions
    .filter((txn) => txn.decline_code === 0)
    .reduce((sum, txn) => sum + txn.amount, 0);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading transactions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-gradient-to-br from-slate-50 via-white to-slate-50">
      <style>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-slide-up {
          animation: slideUp 0.6s ease-out forwards;
        }

        .table-row {
          transition: all 0.2s ease;
        }

        .table-row:hover {
          background: rgba(0, 134, 79, 0.05);
          transform: scale(1.01);
        }

        .glass-effect {
          background: rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate("/Bank_Virtual_Assistant")}
          className="gap-2 hover:bg-primary/10 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Chat
        </Button>

        {/* Header */}
        <div className="animate-slide-up">
          <div className="flex items-center gap-3 mb-2">
            <Receipt className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold text-slate-900">
              Transaction History
            </h1>
          </div>
          <p className="text-slate-600 text-sm">
            View and manage your recent transactions
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-4 animate-slide-up" style={{ animationDelay: "0.1s" }}>
          <Card className="p-4 glass-effect shadow-lg border-l-4 border-l-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-xs mb-1">Approved</p>
                <p className="text-2xl font-bold text-slate-900">{approvedCount}</p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="p-4 glass-effect shadow-lg border-l-4 border-l-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-xs mb-1">Declined</p>
                <p className="text-2xl font-bold text-slate-900">{declinedCount}</p>
              </div>
              <div className="p-2 bg-red-100 rounded-lg">
                <XCircle className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </Card>

          <Card className="p-4 glass-effect shadow-lg border-l-4 border-l-primary">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-xs mb-1">Total Spent</p>
                <p className="text-2xl font-bold text-slate-900">
                  {formatCurrency(totalAmount)}
                </p>
              </div>
              <div className="p-2 bg-primary/10 rounded-lg">
                <TrendingDown className="h-5 w-5 text-primary" />
              </div>
            </div>
          </Card>
        </div>

        {/* Filters */}
        <Card className="p-4 glass-effect shadow-lg animate-slide-up" style={{ animationDelay: "0.2s" }}>
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search by merchant, transaction ID, or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 text-sm border-slate-300 focus:border-primary focus:ring-primary"
              />
            </div>

            <div className="flex gap-2">
              <Button
                size="sm"
                variant={filterStatus === "all" ? "default" : "outline"}
                onClick={() => setFilterStatus("all")}
                className={filterStatus === "all" ? "bg-primary text-xs" : "text-xs"}
              >
                All
              </Button>
              <Button
                size="sm"
                variant={filterStatus === "approved" ? "default" : "outline"}
                onClick={() => setFilterStatus("approved")}
                className={filterStatus === "approved" ? "bg-green-600 hover:bg-green-700 text-xs" : "text-xs"}
              >
                Approved
              </Button>
              <Button
                size="sm"
                variant={filterStatus === "declined" ? "default" : "outline"}
                onClick={() => setFilterStatus("declined")}
                className={filterStatus === "declined" ? "bg-red-600 hover:bg-red-700 text-xs" : "text-xs"}
              >
                Declined
              </Button>
            </div>

            <Button size="sm" variant="outline" className="gap-2 text-xs">
              <Download className="h-3 w-3" />
              Export
            </Button>
          </div>
        </Card>

        {/* Transactions Table */}
        <Card className="glass-effect shadow-lg overflow-hidden animate-slide-up" style={{ animationDelay: "0.3s" }}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-100 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Transaction
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <AlertCircle className="h-12 w-12 text-slate-300" />
                        <p className="text-slate-500">No transactions found</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((txn, index) => (
                    <tr
                      key={txn.transaction_id}
                      className="table-row"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-semibold text-slate-900 text-sm">{txn.merchant_name}</p>
                          <p className="text-xs text-slate-500">{txn.transaction_id}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div>
                          <p className="text-xs text-slate-900">{formatTransactionDate(txn.transaction_date)}</p>
                          <p className="text-xs text-slate-500">{formatTransactionTime(txn.transaction_date)}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className="bg-slate-50 text-xs">
                          {txn.merchant_category}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs text-slate-700">{txn.transaction_location}</p>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <p className="font-semibold text-slate-900 text-sm">
                          {formatCurrency(txn.amount, txn.currency)}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {txn.decline_code === 0 ? (
                          <Badge className="bg-green-100 text-green-700 border-green-300 text-xs">
                            {getTransactionStatusBadge(txn.decline_code)}
                          </Badge>
                        ) : (
                          <div className="flex flex-col items-center gap-1">
                            <Badge className="bg-red-100 text-red-700 border-red-300 text-xs">
                              {getTransactionStatusBadge(txn.decline_code)}
                            </Badge>
                            <p className="text-xs text-slate-500">{txn.decline_reason}</p>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Summary */}
        <div className="text-center text-xs text-slate-600 animate-slide-up" style={{ animationDelay: "0.4s" }}>
          Showing {filteredTransactions.length} of {transactions.length} transactions
        </div>
      </div>
    </div>
  );
};
