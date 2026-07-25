"use client";

import { useState, useEffect } from "react";
import { PlusIcon } from "@/public/icons/plus";

type Props = {
  onSuccess?: () => void;
};

export default function AddUser({ onSuccess }: Props) {
  const [openDialog, setOpenDialog] = useState(false);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenDialog(false);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);

      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            username,
            password,
          }),
        },
      );

      if (!res.ok) {
        throw new Error("Gagal menambahkan user");
      }

      setUsername("");
      setPassword("");

      setOpenDialog(false);
      onSuccess?.();
    } catch (err) {
      console.log(err);
      alert("Terjadi kesalahan saat menambahkan user.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        onClick={() => setOpenDialog(true)}
        className="flex items-center gap-2 px-3 h-9 mx-4 text-sm border border-[#EFEDEC] rounded-lg hover:bg-gray-100 transition"
      >
        <PlusIcon className="size-4" />
        <span>Add User</span>
      </button>

      {openDialog && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4"
          onClick={() => setOpenDialog(false)}
        >
          <div
            className="bg-white rounded-xl w-full max-w-lg shadow-lg flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#EFEDEC]">
              <h2 className="text-lg font-semibold">Add User</h2>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full border border-[#EFEDEC] rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/20"
                />
              </div>

              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full border border-[#EFEDEC] rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/20"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#EFEDEC]">
                <button
                  type="button"
                  onClick={() => setOpenDialog(false)}
                  className="px-4 py-2 text-sm border rounded-lg hover:bg-gray-100"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 text-sm bg-black text-white rounded-lg hover:opacity-90 disabled:opacity-50"
                >
                  {loading ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
