"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import { formatDate, formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

interface WithdrawalItem {
  id: string;
  amount: string;
  upiId: string;
  status: string;
  utr: string | null;
  rejectionReason: string | null;
  createdAt: string;
  user: { id: string; name: string; email: string };
}

export default function AdminWithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<WithdrawalItem[]>([]);
  const [filterStatus, setFilterStatus] = useState("PENDING");
  const [selected, setSelected] = useState<WithdrawalItem | null>(null);
  const [utr, setUtr] = useState("");
  const [reason, setReason] = useState("");

  const fetchWithdrawals = () => {
    api.get("/admin/withdrawals", { params: { status: filterStatus || undefined } }).then((r) => setWithdrawals(r.data.data));
  };

  useEffect(() => { fetchWithdrawals(); }, [filterStatus]);

  const process = async (id: string, action: string) => {
    try {
      const body: any = { action };
      if (action === "MARK_PAID") body.utr = utr;
      if (action === "REJECT") body.reason = reason;
      await api.patch(`/admin/withdrawals/${id}/process`, body);
      toast.success("Withdrawal processed");
      setSelected(null);
      setUtr("");
      setReason("");
      fetchWithdrawals();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Withdrawal Management</h2>

      <div className="flex gap-2 mb-4">
        {["PENDING", "APPROVED", "PAID", "REJECTED", ""].map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 rounded-lg text-sm transition ${
              filterStatus === s ? "bg-primary-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            {s || "ALL"}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        {withdrawals.length === 0 ? (
          <p className="text-gray-500 p-6">No withdrawals found.</p>
        ) : (
          <table className="w-full text-sm min-w-[700px]">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-600">User</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Amount</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">UPI ID</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Date</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">UTR</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {withdrawals.map((w) => (
                <tr key={w.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-medium">{w.user.name}</div>
                    <div className="text-xs text-gray-400">{w.user.email}</div>
                  </td>
                  <td className="px-4 py-3 font-medium">{formatCurrency(w.amount)}</td>
                  <td className="px-4 py-3">{w.upiId}</td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(w.createdAt)}</td>
                  <td className="px-4 py-3"><StatusBadge status={w.status} /></td>
                  <td className="px-4 py-3 text-gray-500">{w.utr || "—"}</td>
                  <td className="px-4 py-3">
                    {(w.status === "PENDING" || w.status === "APPROVED") && (
                      <button onClick={() => setSelected(w)} className="text-primary-600 hover:underline text-xs">
                        Process
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Process modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Process Withdrawal</h3>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
            </div>
            <div className="text-sm space-y-2 mb-4">
              <p><strong>User:</strong> {selected.user.name}</p>
              <p><strong>Amount:</strong> {formatCurrency(selected.amount)}</p>
              <p><strong>UPI ID:</strong> {selected.upiId}</p>
            </div>

            <div className="space-y-4">
              {selected.status === "PENDING" && (
                <button onClick={() => process(selected.id, "APPROVE")} className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
                  Approve Withdrawal
                </button>
              )}

              <div>
                <label className="block text-sm font-medium mb-1">Mark as Paid (enter UTR)</label>
                <input type="text" value={utr} onChange={(e) => setUtr(e.target.value)} placeholder="UPI Transaction Reference" className="w-full border rounded-lg px-3 py-2 mb-2" />
                <button onClick={() => process(selected.id, "MARK_PAID")} disabled={!utr.trim()} className="w-full px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 disabled:opacity-50">
                  Mark as Paid
                </button>
              </div>

              {selected.status === "PENDING" && (
                <div>
                  <label className="block text-sm font-medium mb-1">Reject (reason required)</label>
                  <textarea value={reason} onChange={(e) => setReason(e.target.value)} className="w-full border rounded-lg px-3 py-2 h-16 mb-2" />
                  <button onClick={() => process(selected.id, "REJECT")} disabled={!reason.trim()} className="w-full px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 disabled:opacity-50">
                    Reject Withdrawal
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
