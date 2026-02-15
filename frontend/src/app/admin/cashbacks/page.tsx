"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import { formatDate, formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

interface CashbackItem {
  id: string;
  socialPostUrl: string;
  invoiceFileUrl: string;
  note: string | null;
  status: string;
  approvedAmount: string | null;
  rejectionReason: string | null;
  createdAt: string;
  user: { id: string; name: string; email: string; instagramUrl: string | null };
  brand: { id: string; name: string };
}

export default function AdminCashbacksPage() {
  const [cashbacks, setCashbacks] = useState<CashbackItem[]>([]);
  const [filterStatus, setFilterStatus] = useState("SUBMITTED");
  const [selected, setSelected] = useState<CashbackItem | null>(null);
  const [action, setAction] = useState<"APPROVE" | "REJECT" | null>(null);
  const [approvedAmount, setApprovedAmount] = useState("");
  const [reason, setReason] = useState("");

  const fetchCashbacks = () => {
    api.get("/admin/cashbacks", { params: { status: filterStatus || undefined } }).then((r) => setCashbacks(r.data.data));
  };

  useEffect(() => { fetchCashbacks(); }, [filterStatus]);

  const handleReview = async () => {
    if (!selected || !action) return;
    try {
      const body: any = { action };
      if (action === "APPROVE") body.approvedAmount = parseFloat(approvedAmount);
      if (action === "REJECT") body.reason = reason;
      await api.patch(`/admin/cashbacks/${selected.id}/review`, body);
      toast.success(`Cashback ${action.toLowerCase()}d`);
      setSelected(null);
      setAction(null);
      setApprovedAmount("");
      setReason("");
      fetchCashbacks();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Cashback Verification</h2>

      <div className="flex gap-2 mb-4 flex-wrap">
        {["SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED", "PAID", ""].map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 rounded-lg text-sm transition ${
              filterStatus === s ? "bg-primary-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            {s ? s.replace(/_/g, " ") : "ALL"}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        {cashbacks.length === 0 ? (
          <p className="text-gray-500 p-6">No cashback requests found.</p>
        ) : (
          <table className="w-full text-sm min-w-[700px]">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-600">User</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Brand</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Date</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Amount</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {cashbacks.map((cb) => (
                <tr key={cb.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-medium">{cb.user.name}</div>
                    <div className="text-xs text-gray-400">{cb.user.email}</div>
                  </td>
                  <td className="px-4 py-3">{cb.brand.name}</td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(cb.createdAt)}</td>
                  <td className="px-4 py-3"><StatusBadge status={cb.status} /></td>
                  <td className="px-4 py-3">{cb.approvedAmount ? formatCurrency(cb.approvedAmount) : "—"}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setSelected(cb)}
                      className="text-primary-600 hover:underline text-xs"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail + Review modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[85vh] overflow-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Cashback Request</h3>
              <button onClick={() => { setSelected(null); setAction(null); }} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm mb-6">
              <div><span className="text-gray-500">User:</span> {selected.user.name}</div>
              <div><span className="text-gray-500">Email:</span> {selected.user.email}</div>
              <div><span className="text-gray-500">Brand:</span> {selected.brand.name}</div>
              <div><span className="text-gray-500">Status:</span> <StatusBadge status={selected.status} /></div>
              <div>
                <span className="text-gray-500">Social Post:</span>{" "}
                <a href={selected.socialPostUrl} target="_blank" className="text-primary-600 hover:underline">View</a>
              </div>
              <div>
                <span className="text-gray-500">Invoice:</span>{" "}
                <a href={selected.invoiceFileUrl} target="_blank" className="text-primary-600 hover:underline">View</a>
              </div>
              {selected.user.instagramUrl && (
                <div>
                  <span className="text-gray-500">Instagram:</span>{" "}
                  <a href={selected.user.instagramUrl.startsWith("http") ? selected.user.instagramUrl : `https://instagram.com/${selected.user.instagramUrl}`} target="_blank" className="text-primary-600 hover:underline">View</a>
                </div>
              )}
              {selected.note && <div className="col-span-2"><span className="text-gray-500">Note:</span> {selected.note}</div>}
            </div>

            {(selected.status === "SUBMITTED" || selected.status === "UNDER_REVIEW") && (
              <div className="border-t pt-4">
                {!action && (
                  <div className="flex gap-3">
                    <button onClick={() => setAction("APPROVE")} className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700">
                      Approve
                    </button>
                    <button onClick={() => setAction("REJECT")} className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700">
                      Reject
                    </button>
                  </div>
                )}
                {action === "APPROVE" && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium mb-1">Approved Amount (INR)</label>
                      <input type="number" required min="0.01" step="0.01" value={approvedAmount} onChange={(e) => setApprovedAmount(e.target.value)} className="w-full border rounded-lg px-3 py-2" />
                    </div>
                    <div className="flex gap-2">
                      <button onClick={handleReview} className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700">Confirm Approve</button>
                      <button onClick={() => setAction(null)} className="px-4 py-2 bg-gray-200 rounded-lg text-sm">Cancel</button>
                    </div>
                  </div>
                )}
                {action === "REJECT" && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium mb-1">Rejection Reason (required)</label>
                      <textarea required value={reason} onChange={(e) => setReason(e.target.value)} className="w-full border rounded-lg px-3 py-2 h-20" />
                    </div>
                    <div className="flex gap-2">
                      <button onClick={handleReview} className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700">Confirm Reject</button>
                      <button onClick={() => setAction(null)} className="px-4 py-2 bg-gray-200 rounded-lg text-sm">Cancel</button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {selected.rejectionReason && (
              <div className="mt-4 bg-red-50 p-3 rounded-lg text-sm text-red-800">
                <strong>Rejection reason:</strong> {selected.rejectionReason}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
