"use client";

import AddUser from "@/components/ui/add-user";
import EditUser from "@/components/ui/edit-user";
import { useEffect, useState } from "react";

type User = {
  id: number;
  username: string;
  role_name?: string;
  role?: string | number;
};

export default function UserListPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [currentUserRole, setCurrentUserRole] = useState<string | number>("");

  const fetchUsers = async () => {
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      setUsers(data.data.users || []);
    } catch (error) {
      console.log("Error fetching users:", error);
    }
  };

  const fetchCurrentUser = async () => {
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      if (!token) return;

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/profile`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await res.json();
      setCurrentUserRole(data.data.role);
    } catch (error) {
      console.log("Error fetching current user:", error);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUsers();
    fetchCurrentUser();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <h1 className="text-2xl font-semibold">User List</h1>
        <AddUser onSuccess={fetchUsers} />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-[#EFEDEC] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b-2 border-[#EFEDEC]">
              <tr>
                <th className="px-4 py-3 font-medium text-left">Username</th>
                <th className="px-4 py-3 font-medium text-left">Role</th>
                <th className="px-4 py-3 font-medium text-left">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={3} className="text-center py-4 text-gray-400">
                    No users
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3">{user.username}</td>
                    <td className="px-4 py-3">{user.role_name || "-"}</td>
                    <td className="px-4 py-3 text-left">
                      <EditUser
                        user={user}
                        onSuccess={fetchUsers}
                        currentUserRole={currentUserRole}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
