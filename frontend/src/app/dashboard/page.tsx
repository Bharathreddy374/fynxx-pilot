"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { Wallet, Receipt, Clock, CheckCircle } from "lucide-react";

interface DashboardData {
  walletBalance: string;
  cashbackSummary: Record<string, number>;
  unreadNotifications: number;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    api.get("/user/dashboard").then((res) => setData(res.data.data));
  }, []);

  if (!data) {
    return <div className="animate-pulse space-y-4">
      {[1,2,3].map(i => <div key={i} className="h-24 bg-gray-200 rounded-lg" />)}
    </div>;
  }

  const cards = [
    {
      label: "Wallet Balance",
      value: formatCurrency(data.walletBalance),
      icon: Wallet,
      color: "bg-emerald-500",
    },
    {
      label: "Submitted",
      value: data.cashbackSummary.SUBMITTED || 0,
      icon: Clock,
      color: "bg-blue-500",
    },
    {
      label: "Approved",
      value: data.cashbackSummary.APPROVED || 0,
      icon: CheckCircle,
      color: "bg-green-500",
    },
    {
      label: "Total Requests",
      value: Object.values(data.cashbackSummary).reduce((a, b) => a + b, 0),
      icon: Receipt,
      color: "bg-purple-500",
    },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Dashboard</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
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

      {data.unreadNotifications > 0 && (
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4 text-blue-800 text-sm">
          You have {data.unreadNotifications} unread notification{data.unreadNotifications > 1 ? "s" : ""}.
        </div>
      )}
    </div>
  );
}
