"use client";

import { useState } from "react";
import { useAuthStore } from "@/lib/store";
import api from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import toast from "react-hot-toast";

export default function ProfilePage() {
  const { user, fetchMe } = useAuthStore();
  const [instagramUrl, setInstagramUrl] = useState(user?.instagramUrl || "");
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/user/profile", { instagramUrl });
      await fetchMe();
      toast.success("Profile updated");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Profile</h2>

      <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
        <div>
          <label className="text-sm text-gray-500">Name</label>
          <p className="font-medium">{user.name}</p>
        </div>
        <div>
          <label className="text-sm text-gray-500">Email</label>
          <p className="font-medium">{user.email}</p>
        </div>
        <div>
          <label className="text-sm text-gray-500">Verification Status</label>
          <div className="mt-1"><StatusBadge status={user.status} /></div>
        </div>
        {user.followerCount && (
          <div>
            <label className="text-sm text-gray-500">Followers</label>
            <p className="font-medium">{user.followerCount.toLocaleString()}</p>
          </div>
        )}

        <form onSubmit={handleSave} className="pt-4 border-t space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Instagram URL</label>
            <input
              type="text"
              value={instagramUrl}
              onChange={(e) => setInstagramUrl(e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 text-sm transition"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>

        <div className="pt-4 border-t">
          <h4 className="text-sm font-medium text-gray-500 mb-2">Need help?</h4>
          <a
            href="mailto:support@fynxx.com"
            className="text-primary-600 hover:underline text-sm"
          >
            Contact support via email
          </a>
        </div>
      </div>
    </div>
  );
}
