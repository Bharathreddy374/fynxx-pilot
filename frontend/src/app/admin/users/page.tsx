"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import { formatDate } from "@/lib/utils";
import toast from "react-hot-toast";

interface User {
  id: string;
  name: string;
  email: string;
  instagramUrl: string | null;
  followerCount: number | null;
  status: string;
  rejectionReason: string | null;
  createdAt: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [filterStatus, setFilterStatus] = useState("PENDING_VERIFICATION");
  const [rejectModal, setRejectModal] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const fetchUsers = () => {
    api.get("/admin/users", { params: { status: filterStatus || undefined } }).then((r) => setUsers(r.data.data));
  };

  useEffect(() => { fetchUsers(); }, [filterStatus]);

  const approve = async (id: string) => {
    try {
      await api.patch(`/admin/users/${id}/review`, { action: "APPROVE" });
      toast.success("User approved");
      fetchUsers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  const reject = async () => {
    if (!rejectModal || !reason.trim()) return;
    try {
      await api.patch(`/admin/users/${rejectModal}/review`, { action: "REJECT", reason });
      toast.success("User rejected");
      setRejectModal(null);
      setReason("");
      fetchUsers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">User Management</h2>

      <div className="flex gap-2 mb-4">
        {["PENDING_VERIFICATION", "ACTIVE", "REJECTED", ""].map((s) => (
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
        {users.length === 0 ? (
          <p className="text-gray-500 p-6">No users found.</p>
        ) : (
          <table className="w-full text-sm min-w-[700px]">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Name</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Email</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Instagram</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Followers</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Joined</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{u.name}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">
                    {u.instagramUrl ? (
                      <a href={u.instagramUrl.startsWith("http") ? u.instagramUrl : `https://instagram.com/${u.instagramUrl}`} target="_blank" className="text-primary-600 hover:underline text-xs">
                        View
                      </a>
                    ) : "—"}
                  </td>
                  <td className="px-4 py-3">{u.followerCount?.toLocaleString() || "—"}</td>
                  <td className="px-4 py-3"><StatusBadge status={u.status} /></td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(u.createdAt)}</td>
                  <td className="px-4 py-3">
                    {u.status === "PENDING_VERIFICATION" && (
                      <div className="flex gap-2">
                        <button onClick={() => approve(u.id)} className="px-3 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700">
                          Approve
                        </button>
                        <button onClick={() => setRejectModal(u.id)} className="px-3 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700">
                          Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Reject modal */}
      {rejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold mb-4">Reject User</h3>
            <textarea
              required
              placeholder="Reason for rejection (required)"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 mb-4 h-24"
            />
            <div className="flex gap-2 justify-end">
              <button onClick={() => { setRejectModal(null); setReason(""); }} className="px-4 py-2 bg-gray-200 rounded-lg text-sm">
                Cancel
              </button>
              <button onClick={reject} className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700">
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
