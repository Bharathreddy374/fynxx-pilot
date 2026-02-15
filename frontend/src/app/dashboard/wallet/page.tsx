"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import toast from "react-hot-toast";

interface Transaction {
  id: string;
  type: string;
  amount: string;
  balance: string;
  description: string | null;
  createdAt: string;
}

interface Withdrawal {
  id: string;
  amount: string;
  upiId: string;
  status: string;
  utr: string | null;
  createdAt: string;
}

export default function WalletPage() {
  const [balance, setBalance] = useState("0.00");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ amount: "", upiId: "" });
  const [submitting, setSubmitting] = useState(false);
  const [tab, setTab] = useState<"transactions" | "withdrawals">("transactions");

  const fetchData = () => {
    api.get("/wallet/balance").then((r) => setBalance(r.data.data.balance));
    api.get("/wallet/transactions").then((r) => setTransactions(r.data.data));
    api.get("/wallet/withdrawals").then((r) => setWithdrawals(r.data.data));
  };

  useEffect(() => { fetchData(); }, []);

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/wallet/withdraw", {
        amount: parseFloat(form.amount),
        upiId: form.upiId,
      });
      toast.success("Withdrawal request submitted!");
      setShowForm(false);
      setForm({ amount: "", upiId: "" });
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Withdrawal failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Wallet</h2>
        <button
          onClick={() => setShowForm(true)}
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 text-sm transition"
        >
          Withdraw
        </button>
      </div>

      {/* Balance card */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl p-6 mb-6">
        <p className="text-sm opacity-80">Available Balance</p>
        <p className="text-3xl font-bold mt-1">{formatCurrency(balance)}</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-4">
        {(["transactions", "withdrawals"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              tab === t ? "bg-primary-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === "transactions" && (
        <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
          {transactions.length === 0 ? (
            <p className="text-gray-500 p-6">No transactions yet.</p>
          ) : (
            <table className="w-full text-sm min-w-[600px]">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Date</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Type</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Amount</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Balance</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-500">{formatDateTime(tx.createdAt)}</td>
                    <td className="px-4 py-3"><StatusBadge status={tx.type} /></td>
                    <td className={`px-4 py-3 font-medium ${tx.type === "CREDIT_CASHBACK" ? "text-green-600" : "text-red-600"}`}>
                      {tx.type === "CREDIT_CASHBACK" ? "+" : "-"}{formatCurrency(tx.amount)}
                    </td>
                    <td className="px-4 py-3">{formatCurrency(tx.balance)}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs max-w-[200px] truncate">{tx.description || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === "withdrawals" && (
        <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
          {withdrawals.length === 0 ? (
            <p className="text-gray-500 p-6">No withdrawal requests yet.</p>
          ) : (
            <table className="w-full text-sm min-w-[600px]">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Date</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Amount</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">UPI ID</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">UTR</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {withdrawals.map((w) => (
                  <tr key={w.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-500">{formatDateTime(w.createdAt)}</td>
                    <td className="px-4 py-3 font-medium">{formatCurrency(w.amount)}</td>
                    <td className="px-4 py-3">{w.upiId}</td>
                    <td className="px-4 py-3"><StatusBadge status={w.status} /></td>
                    <td className="px-4 py-3 text-gray-500">{w.utr || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Withdrawal modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Request Withdrawal</h3>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
            </div>
            <form onSubmit={handleWithdraw} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Amount (INR)</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2"
                />
                <p className="text-xs text-gray-400 mt-1">Available: {formatCurrency(balance)}</p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">UPI ID</label>
                <input
                  type="text"
                  required
                  value={form.upiId}
                  onChange={(e) => setForm((p) => ({ ...p, upiId: e.target.value }))}
                  placeholder="name@upi"
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-primary-600 text-white py-2.5 rounded-lg hover:bg-primary-700 disabled:opacity-50 transition"
              >
                {submitting ? "Submitting..." : "Submit Withdrawal"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
