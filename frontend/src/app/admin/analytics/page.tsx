"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { formatCurrency } from "@/lib/utils";

interface Analytics {
  users: { total: number; verified: number; pending: number };
  cashback: Record<string, { count: number; totalAmount: string }>;
  withdrawals: { pendingCount: number; pendingAmount: string };
  brandActivity: { brandId: string; brandName: string; requestCount: number; totalApproved: string }[];
}

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<Analytics | null>(null);

  useEffect(() => {
    api.get("/admin/analytics").then((r) => setData(r.data.data));
  }, []);

  if (!data) {
    return <div className="animate-pulse space-y-4">
      {[1,2,3,4].map(i => <div key={i} className="h-32 bg-gray-200 rounded-lg" />)}
    </div>;
  }

  const totalCashbackAmount = Object.values(data.cashback).reduce(
    (sum, c) => sum + parseFloat(c.totalAmount || "0"), 0
  );
  const totalCashbackCount = Object.values(data.cashback).reduce((sum, c) => sum + c.count, 0);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Analytics</h2>

      {/* User Stats */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <h3 className="font-semibold mb-4">User Statistics</h3>
        <div className="grid grid-cols-3 gap-6 text-center">
          <div>
            <p className="text-3xl font-bold text-blue-600">{data.users.total}</p>
            <p className="text-sm text-gray-500">Total Users</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-green-600">{data.users.verified}</p>
            <p className="text-sm text-gray-500">Verified</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-amber-600">{data.users.pending}</p>
            <p className="text-sm text-gray-500">Pending</p>
          </div>
        </div>
      </div>

      {/* Cashback Stats */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <h3 className="font-semibold mb-4">Cashback Overview</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
          <div className="bg-gray-50 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold">{totalCashbackCount}</p>
            <p className="text-xs text-gray-500">Total Requests</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-green-600">{formatCurrency(totalCashbackAmount)}</p>
            <p className="text-xs text-gray-500">Total Approved Amount</p>
          </div>
        </div>
        <div className="grid grid-cols-5 gap-4">
          {["SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED", "PAID"].map((status) => {
            const item = data.cashback[status];
            return (
              <div key={status} className="text-center bg-gray-50 rounded-lg p-3">
                <p className="text-xl font-bold">{item?.count || 0}</p>
                <p className="text-xs text-gray-500">{status.replace(/_/g, " ")}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Withdrawal Stats */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <h3 className="font-semibold mb-4">Pending Withdrawals</h3>
        <div className="grid grid-cols-2 gap-6 text-center">
          <div>
            <p className="text-3xl font-bold text-purple-600">{data.withdrawals.pendingCount}</p>
            <p className="text-sm text-gray-500">Pending Requests</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-purple-600">{formatCurrency(data.withdrawals.pendingAmount)}</p>
            <p className="text-sm text-gray-500">Pending Amount</p>
          </div>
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
