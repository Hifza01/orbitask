"use client";

import { useEffect, useState } from "react";

type User = {
  id: number;
  username: string;
  role?: string | number;
  role_name?: string;
};

type Props = {
  user: User;
  onSuccess?: () => void;
  currentUserRole: string | number;
};

export default function EditUser({ user, onSuccess, currentUserRole }: Props) {
  const [openDialog, setOpenDialog] = useState(false);

  const [username, setUsername] = useState(user.username);

  const getInitialRole = () => {
    if (user.role !== undefined) return String(user.role);
    return user.role_name?.toLowerCase() === "admin" ? "1" : "0";
  };
  const [role, setRole] = useState(getInitialRole());

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUsername(user.username);
    setRole(getInitialRole());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenDialog(false);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  useEffect(() => {
    if (!openDialog) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setErrorMsg("");
    }
  }, [openDialog]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    try {
      setLoading(true);
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/users/${user.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            username,
            role: Number(role),
          }),
        },
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Gagal memperbarui user");

      setOpenDialog(false);
      onSuccess?.();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.log(err);
      setErrorMsg(err.message || "Terjadi kesalahan sistem.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        onClick={() => setOpenDialog(true)}
        className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition"
      >
        Edit User
      </button>

      {openDialog && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4"
          onClick={() => setOpenDialog(false)}
        >
          <div
            className="bg-white rounded-xl w-full max-w-md p-6 shadow-lg flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold mb-4 pb-2 border-b-2 border-[#EFEDEC]">
              Edit User
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="bg-red-50 text-red-500 text-xs p-3 rounded-lg border border-red-100">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="block text-left text-sm font-medium mb-1">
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

              {(currentUserRole === "1" || currentUserRole === 1) && (
                <div>
                  <label className="block text-left text-sm font-medium mb-1">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full border border-[#EFEDEC] rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/20"
                  >
                    <option value="1">Admin</option>
                    <option value="0">Technician</option>
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 mt-2 border-t-2 border-[#EFEDEC]">
                <button
                  type="button"
                  onClick={() => setOpenDialog(false)}
                  className="px-4 py-2 text-sm border rounded-lg hover:bg-gray-100 transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 text-sm bg-black text-white rounded-lg hover:opacity-90 disabled:opacity-50 transition"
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
