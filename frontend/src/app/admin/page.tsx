"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { Users, CheckCircle, Clock, Wallet } from "lucide-react";

interface Analytics {
  users: { total: number; verified: number; pending: number };
  cashback: Record<string, { count: number; totalAmount: string }>;
  withdrawals: { pendingCount: number; pendingAmount: string };
  brandActivity: { brandId: string; brandName: string; requestCount: number; totalApproved: string }[];
}

export default function AdminDashboard() {
  const [data, setData] = useState<Analytics | null>(null);

  useEffect(() => {
    api.get("/admin/analytics").then((r) => setData(r.data.data));
  }, []);

  if (!data) {
    return <div className="animate-pulse space-y-4">
      {[1,2,3].map(i => <div key={i} className="h-24 bg-gray-200 rounded-lg" />)}
    </div>;
  }

  const cards = [
    { label: "Total Users", value: data.users.total, icon: Users, color: "bg-blue-500" },
    { label: "Verified Users", value: data.users.verified, icon: CheckCircle, color: "bg-green-500" },
    { label: "Pending Verification", value: data.users.pending, icon: Clock, color: "bg-amber-500" },
    { label: "Pending Withdrawals", value: `${data.withdrawals.pendingCount} (${formatCurrency(data.withdrawals.pendingAmount)})`, icon: Wallet, color: "bg-purple-500" },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Admin Dashboard</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-white rounded-xl shadow-sm p-6 flex items-center gap-4">
              <div className={`${card.color} text-white p-3 rounded-lg`}>
                <Icon size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-500">{card.label}</p>
                <p className="text-xl font-semibold">{card.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Cashback Summary */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
        <h3 className="font-semibold mb-4">Cashback Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {["SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED", "PAID"].map((status) => {
            const item = data.cashback[status];
            return (
              <div key={status} className="text-center">
                <p className="text-2xl font-bold">{item?.count || 0}</p>
                <p className="text-xs text-gray-500">{status.replace(/_/g, " ")}</p>
                {item?.totalAmount && item.totalAmount !== "0" && (
                  <p className="text-xs text-green-600 mt-1">{formatCurrency(item.totalAmount)}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Brand Activity */}
      {data.brandActivity.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-semibold mb-4">Brand-wise Activity</h3>
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left">Brand</th>
                <th className="px-4 py-2 text-left">Requests</th>
                <th className="px-4 py-2 text-left">Total Approved</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.brandActivity.map((b) => (
                <tr key={b.brandId}>
                  <td className="px-4 py-2 font-medium">{b.brandName}</td>
                  <td className="px-4 py-2">{b.requestCount}</td>
                  <td className="px-4 py-2">{formatCurrency(b.totalApproved)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
