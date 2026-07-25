"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { BellIcon } from "@/public/icons/bell";

type Notification = {
  id: number;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

export default function NotificationMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

  const getToken = () => {
    return document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
      ?.split("=")[1];
  };

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const token = getToken();

      if (!token) return;

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/notifications`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await res.json();
      setNotifications(data.data?.notifications || []);
    } catch (err) {
      console.log("Error fetching notifications:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchNotifications();
  }, [fetchNotifications]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleMarkAll = async () => {
    try {
      const token = getToken();
      await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/notifications/mark-all-as-read`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      fetchNotifications();
    } catch (err) {
      console.log(err);
    }
  };

  const handleReadOne = async (id: number) => {
    try {
      const token = getToken();
      await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/notifications/${id}/mark-as-read`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      fetchNotifications();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => {
          setOpen(!open);
          if (!open) fetchNotifications();
        }}
        className="relative p-2 rounded-full hover:bg-gray-200 transition"
      >
        <BellIcon className="size-6" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 text-[10px] bg-red-500 text-white px-1.5 py-0.5 rounded-full leading-none">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed left-4 right-4 top-[72px] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80 bg-white rounded-xl shadow-lg border border-[#EFEDEC] z-50 overflow-hidden sm:origin-top-right">
          <div className="px-4 py-3 text-sm font-semibold border-b border-[#EFEDEC] flex justify-between items-center bg-gray-50">
            <span>Notifications</span>
            {unreadCount > 0 && (
              <span className="text-xs font-normal text-gray-500">
                {unreadCount} unread
              </span>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto">
            {loading && notifications.length === 0 ? (
              <p className="p-4 text-sm text-center text-gray-500">
                Loading...
              </p>
            ) : notifications.length === 0 ? (
              <p className="p-4 text-sm text-center text-gray-500">
                No new notifications
              </p>
            ) : (
              notifications.map((notif) => (
                <button
                  key={notif.id}
                  onClick={() => {
                    if (!notif.is_read) handleReadOne(notif.id);
                  }}
                  className={`w-full text-left px-4 py-3 hover:bg-gray-100 transition border-b border-gray-50 last:border-0 ${
                    !notif.is_read ? "bg-blue-50/50" : ""
                  }`}
                >
                  <p
                    className={`text-sm ${
                      !notif.is_read
                        ? "font-semibold text-black"
                        : "font-medium text-gray-700"
                    }`}
                  >
                    {notif.title}
                  </p>
                  <p className="text-gray-500 text-xs mt-0.5 line-clamp-2">
                    {notif.message}
                  </p>
                  <p className="text-[10px] text-gray-400 mt-1">
                    {new Date(notif.created_at).toLocaleString("id-ID", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </button>
              ))
            )}
          </div>

          {notifications.length > 0 && unreadCount > 0 && (
            <div className="px-4 py-2 border-t border-[#EFEDEC] bg-gray-50 text-center">
              <button
                onClick={handleMarkAll}
                className="text-xs font-medium text-gray-600 hover:text-black hover:underline"
              >
                Mark all as read
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
