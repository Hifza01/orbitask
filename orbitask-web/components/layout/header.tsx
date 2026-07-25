"use client";

import { useEffect, useState, useCallback } from "react";
import NotificationMenu from "../ui/notification";
import NewTask from "../ui/new-task";
import { MenuIcon } from "@/public/icons/menu";
import { useSidebar } from "./sidebar-provider";
import Link from "next/link";

type User = {
  role: number;
  role_name?: string;
};

export default function Header() {
  const { setIsOpen } = useSidebar();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const getToken = useCallback(() => {
    if (typeof window === "undefined") return null;
    return document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
      ?.split("=")[1];
  }, []);

  const fetchProfile = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/profile`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (res.ok) {
        const result = await res.json();
        setUser(result.data);
      }
    } catch (error) {
      console.error("Failed to fetch profile:", error);
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProfile();
  }, [fetchProfile]);

  const isUser = user?.role === 0;

  return (
    <header className="h-16 bg-[#F8F6F5] flex items-center justify-between px-4 border-b border-[#EFEDEC]">
      <div className="flex-1 max-w-md flex items-center gap-2">
        <button
          onClick={() => setIsOpen(true)}
          className="p-2 -ml-2 rounded-lg hover:bg-gray-200 transition md:hidden"
        >
          <MenuIcon className="size-6" />
        </button>
      </div>

      <div className="flex items-center gap-3">
        <NotificationMenu />

        {!loading && isUser && (
          <Link
            href="/my-task"
            className="flex px-3 h-9 items-center border border-[#EFEDEC] rounded-lg text-sm font-medium hover:bg-[#EFEDEC] transition"
          >
            My tasks
          </Link>
        )}

        <NewTask />
      </div>
    </header>
  );
}
