"use client";

import clsx from "clsx";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

const colors: Record<string, string> = {
  SUBMITTED: "bg-blue-100 text-blue-800",
  UNDER_REVIEW: "bg-yellow-100 text-yellow-800",
  APPROVED: "bg-green-100 text-green-800",
  REJECTED: "bg-red-100 text-red-800",
  PAID: "bg-emerald-100 text-emerald-800",
  PENDING: "bg-yellow-100 text-yellow-800",
  PENDING_VERIFICATION: "bg-amber-100 text-amber-800",
  ACTIVE: "bg-green-100 text-green-800",
  CREDIT_CASHBACK: "bg-green-100 text-green-800",
  DEBIT_WITHDRAWAL: "bg-red-100 text-red-800",
};

export default function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
        colors[status] || "bg-gray-100 text-gray-800",
        className
      )}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}
