"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import { formatDate, formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

interface Brand {
  id: string;
  name: string;
}

interface Cashback {
  id: string;
  socialPostUrl: string;
  invoiceFileUrl: string;
  note: string | null;
  status: string;
  approvedAmount: string | null;
  rejectionReason: string | null;
  createdAt: string;
  brand: { id: string; name: string; logoUrl: string | null };
}

export default function CashbacksPage() {
  const [cashbacks, setCashbacks] = useState<Cashback[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ brandId: "", socialPostUrl: "", note: "" });
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchCashbacks = () => {
    api.get("/cashbacks").then((res) => setCashbacks(res.data.data));
  };

  useEffect(() => {
    fetchCashbacks();
    api.get("/brands").then((res) => setBrands(res.data.data));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return toast.error("Please upload an invoice");
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("brandId", form.brandId);
      fd.append("socialPostUrl", form.socialPostUrl);
      if (form.note) fd.append("note", form.note);
      fd.append("invoice", file);
      await api.post("/cashbacks", fd, { headers: { "Content-Type": "multipart/form-data" } });
      toast.success("Cashback request submitted!");
      setShowForm(false);
      setForm({ brandId: "", socialPostUrl: "", note: "" });
      setFile(null);
      fetchCashbacks();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Cashback Requests</h2>
        <button
          onClick={() => setShowForm(true)}
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 text-sm transition"
        >
          + New Request
        </button>
      </div>

      {/* Submit form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Submit Cashback Request</h3>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Brand</label>
                <select
                  required
                  value={form.brandId}
                  onChange={(e) => setForm((p) => ({ ...p, brandId: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2"
                >
                  <option value="">Select brand</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Social Media Post URL</label>
                <input
                  type="url"
                  required
                  value={form.socialPostUrl}
                  onChange={(e) => setForm((p) => ({ ...p, socialPostUrl: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Invoice / Payslip</label>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="w-full border rounded-lg px-3 py-2"
                />
                <p className="text-xs text-gray-400 mt-1">JPG, PNG, or PDF. Max 5MB.</p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Note (optional)</label>
                <input
                  type="text"
                  value={form.note}
                  onChange={(e) => setForm((p) => ({ ...p, note: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-primary-600 text-white py-2.5 rounded-lg hover:bg-primary-700 disabled:opacity-50 transition"
              >
                {submitting ? "Submitting..." : "Submit Request"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Cashback list */}
      {cashbacks.length === 0 ? (
        <p className="text-gray-500">No cashback requests yet.</p>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
          <table className="w-full text-sm min-w-[600px]">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Brand</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Date</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Amount</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {cashbacks.map((cb) => (
                <tr key={cb.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{cb.brand.name}</td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(cb.createdAt)}</td>
                  <td className="px-4 py-3"><StatusBadge status={cb.status} /></td>
                  <td className="px-4 py-3">{cb.approvedAmount ? formatCurrency(cb.approvedAmount) : "—"}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs max-w-[200px] truncate">{cb.rejectionReason || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
