"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import EditUser from "./edit-user";
import { useRouter } from "next/navigation";
import ChangePassword from "./change-password";

type User = {
  id: number;
  username: string;
  role?: string | number;
  role_name?: string;
};

type Props = {
  user: User;
};

export default function ProfileMenu({ user }: Props) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  function handleLogout() {
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    router.push("/");
  }

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isAdmin = user.role === 1 || user.role === "1";
  const currentRole = user.role !== undefined ? user.role : isAdmin ? "1" : "0";

  const getMenuStyles = () => {
    if (!buttonRef.current) return {};
    const rect = buttonRef.current.getBoundingClientRect();

    if (window.innerWidth >= 768) {
      return {
        position: "fixed" as const,
        left: `${rect.right + 8}px`,
        bottom: `${window.innerHeight - rect.bottom}px`,
        width: "208px",
      };
    }

    return {
      position: "fixed" as const,
      left: "16px",
      right: "16px",
      bottom: `${window.innerHeight - rect.top + 8}px`,
    };
  };

  const dropdownMenu = (
    <div
      ref={menuRef}
      // eslint-disable-next-line react-hooks/refs
      style={getMenuStyles()}
      className="bg-white border border-[#EFEDEC] rounded-lg shadow-xl py-2 z-[9999] animate-in fade-in zoom-in duration-200"
    >
      <div className="py-1">
        {isAdmin && (
          <Link
            href="/user-list"
            className="block px-4 py-2 text-sm hover:bg-gray-100"
          >
            User List
          </Link>
        )}
        <EditUser user={user} currentUserRole={currentRole} />
        <ChangePassword user={user} />
        <div className="border-t my-1" />
        <button
          onClick={handleLogout}
          className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50"
        >
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="mt-auto">
      <button
        ref={buttonRef}
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 transition"
      >
        <Image
          src="/images/pic.svg"
          alt="User Image"
          width={40}
          height={40}
          className="rounded-full border border-gray-200 bg-gray-100"
        />
        <div className="text-left">
          <p className="text-sm font-semibold truncate max-w-[120px]">
            {user.username}
          </p>
          <p className="text-xs text-gray-500">{user.role_name || "-"}</p>
        </div>
      </button>

      {open && mounted && createPortal(dropdownMenu, document.body)}
    </div>
  );
}
