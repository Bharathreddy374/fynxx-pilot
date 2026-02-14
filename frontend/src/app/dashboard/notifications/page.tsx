"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { formatDateTime } from "@/lib/utils";
import { Bell } from "lucide-react";

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const fetchNotifications = () => {
    api.get("/user/notifications").then((r) => setNotifications(r.data.data));
  };

  useEffect(() => { fetchNotifications(); }, []);

  const markRead = async (id: string) => {
    await api.patch(`/user/notifications/${id}/read`);
    fetchNotifications();
  };

  const markAllRead = async () => {
    await api.patch("/user/notifications/read-all");
    fetchNotifications();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Notifications</h2>
        <button
          onClick={markAllRead}
          className="text-sm text-primary-600 hover:underline"
        >
          Mark all as read
        </button>
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <Bell size={48} className="mx-auto mb-4 opacity-50" />
          <p>No notifications yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.isRead && markRead(n.id)}
              className={`bg-white rounded-lg p-4 shadow-sm cursor-pointer transition ${
                !n.isRead ? "border-l-4 border-primary-500" : "opacity-60"
              }`}
            >
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-sm">{n.title}</h4>
                <span className="text-xs text-gray-400">{formatDateTime(n.createdAt)}</span>
              </div>
              <p className="text-sm text-gray-600 mt-1">{n.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
