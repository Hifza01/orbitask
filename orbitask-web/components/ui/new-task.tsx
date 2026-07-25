"use client";

import { useState, useEffect } from "react";
import { PlusIcon } from "@/public/icons/plus";
import toast from "react-hot-toast";

type User = {
  id: number;
  username: string;
  role_name?: string;
};

export default function NewTask({
  onTaskCreated,
}: {
  onTaskCreated?: () => void;
}) {
  const [openDialog, setOpenDialog] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    user_id: "",
    category: "",
    priority: "",
    due_date: "",
    reported_address: "",
    reported_by: "",
  });

  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoadingUsers(true);
        const token = document.cookie
          .split("; ")
          .find((row) => row.startsWith("token="))
          ?.split("=")[1];

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/users/technician`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await res.json();

        setUsers(data.data.users || []);
      } catch (err) {
        console.log("Gagal mengambil data user", err);
      } finally {
        setLoadingUsers(false);
      }
    };

    if (openDialog) {
      fetchUsers();
    }
  }, [openDialog]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const toastId = toast.loading("Saving new task...");

    try {
      setLoading(true);

      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          user_id: Number(form.user_id),
          category: Number(form.category),
          priority: Number(form.priority),
          due_date: form.due_date,
          reported_address: form.reported_address
            ? form.reported_address
            : undefined,
          reported_by: form.reported_by ? form.reported_by : undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Gagal membuat task baru");
      }

      setForm({
        title: "",
        description: "",
        user_id: "",
        category: "",
        priority: "",
        due_date: "",
        reported_address: "",
        reported_by: "",
      });

      setOpenDialog(false);

      toast.success("Task berhasil dibuat!", { id: toastId });

      if (onTaskCreated) {
        onTaskCreated();
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.log(error);
      toast.error(error.message || "Terjadi kesalahan pada sistem", {
        id: toastId,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpenDialog(true)}
        className="flex items-center gap-2 px-3 h-9 bg-[#373737] text-white rounded-lg text-sm font-medium hover:opacity-90 transition"
      >
        <PlusIcon className="size-4" />
        <span className="hidden md:inline">New task</span>
      </button>

      {openDialog && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4"
          onClick={() => setOpenDialog(false)}
        >
          <div
            className="bg-white rounded-xl w-full max-w-md p-6 shadow-lg animate-in fade-in zoom-in duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold mb-4 pb-2 border-b-2 border-[#EFEDEC]">
              Add New Task
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex gap-2">
                <select
                  name="user_id"
                  required
                  value={form.user_id}
                  onChange={handleChange}
                  className="w-full border border-[#EFEDEC] rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/20"
                >
                  <option value="" disabled>
                    {loadingUsers ? "Loading users..." : "Select Technician"}
                  </option>

                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.username}
                    </option>
                  ))}
                </select>

                <select
                  name="category"
                  required
                  value={form.category}
                  onChange={handleChange}
                  className="w-full border border-[#EFEDEC] rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/20"
                >
                  <option value="" disabled>
                    Category
                  </option>
                  <option value="0">Installation</option>
                  <option value="1">Maintenance</option>
                  <option value="2">Upgrade</option>
                </select>
              </div>

              <div className="flex gap-2">
                <select
                  name="priority"
                  required
                  value={form.priority}
                  onChange={handleChange}
                  className="w-full border border-[#EFEDEC] rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/20"
                >
                  <option value="" disabled>
                    Priority
                  </option>
                  <option value="0">Low</option>
                  <option value="1">Medium</option>
                  <option value="2">High</option>
                </select>

                <input
                  type="date"
                  name="due_date"
                  required
                  value={form.due_date}
                  onChange={handleChange}
                  className="w-full border border-[#EFEDEC] rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/20"
                />
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  name="reported_by"
                  value={form.reported_by}
                  onChange={handleChange}
                  placeholder="Reported By (opt)"
                  className="w-full border border-[#EFEDEC] rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/20"
                />

                <input
                  type="text"
                  name="reported_address"
                  value={form.reported_address}
                  onChange={handleChange}
                  placeholder="Reported Address (opt)"
                  className="w-full border border-[#EFEDEC] rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/20"
                />
              </div>

              <input
                type="text"
                name="title"
                required
                value={form.title}
                onChange={handleChange}
                placeholder="Title"
                className="w-full border border-[#EFEDEC] rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/20"
              />

              <textarea
                name="description"
                required
                value={form.description}
                onChange={handleChange}
                placeholder="Description"
                className="w-full border border-[#EFEDEC] rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/20 min-h-[80px]"
              />

              <div className="flex justify-end gap-2 pt-2 border-t-2 border-[#EFEDEC]">
                <button
                  type="button"
                  onClick={() => setOpenDialog(false)}
                  className="px-3 py-1.5 text-sm rounded-lg border hover:bg-gray-100 transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="px-3 py-1.5 text-sm rounded-lg bg-black text-white disabled:opacity-50 hover:opacity-90 transition"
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
