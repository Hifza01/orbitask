"use client";

import DetailRequestTask from "@/components/ui/detail-request-task";
import { useEffect, useState, useCallback } from "react";

type User = {
  id: number;
  username: string;
};

type Task = {
  id: number;
  code: number;
  title: string;
  description: string;
  status: number;
  status_name: string;
  due_date: string;
  start_date?: string;
  finish_date?: string;
  is_approved: boolean;
  priority_name: "Low" | "Medium" | "High";
  category_name: string;
  ai_prediction: number;
  reported_address: string;
  reported_by: string;
  user?: {
    username: string;
  };
};

export default function RequestTaskPage() {
  const [openDetail, setOpenDetail] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const [loadingDetail, setLoadingDetail] = useState(false);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [profileData, setProfileData] = useState<User | null>(null);

  const getToken = useCallback(() => {
    return document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
      ?.split("=")[1];
  }, []);

  const fetchTasks = useCallback(async () => {
    try {
      setLoadingTasks(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/tasks/pending`,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        },
      );

      const data = await res.json();
      setTasks(data.data?.tasks || []);
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    } finally {
      setLoadingTasks(false);
    }
  }, [getToken]);

  const fetchProfile = useCallback(async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/profile`,
        {
          headers: { Authorization: `Bearer ${getToken()}` },
        },
      );
      const data = await res.json();
      setProfileData(data.data);
    } catch (error) {
      console.error("Failed to fetch profile:", error);
    }
  }, [getToken]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProfile();
    fetchTasks();
  }, [fetchProfile, fetchTasks]);

  const handleDetail = async (id: number) => {
    try {
      setOpenDetail(true);
      setLoadingDetail(true);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/tasks/${id}`,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        },
      );

      const data = await res.json();
      setSelectedTask(data.data);
    } catch (error) {
      console.error("Failed to fetch task details:", error);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleAfterApprove = () => {
    setSelectedTask(null);
    setOpenDetail(false);
    fetchTasks();
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:gap-6 w-full">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-900 truncate">
            Request Task
          </h1>
          <p className="text-sm md:text-base text-gray-500 mt-1 truncate">
            Manage and review pending task requests.
          </p>
        </div>

        <div className="bg-white rounded-xl md:rounded-2xl shadow-sm border border-[#EFEDEC] w-full max-w-full">
          <div className="overflow-x-auto w-full rounded-xl md:rounded-2xl">
            {loadingTasks ? (
              <div className="px-6 py-10 text-center">
                <div className="size-8 border-4 border-gray-200 border-t-black rounded-full animate-spin mx-auto mb-3"></div>
                <p className="text-gray-500 text-sm font-medium">
                  Loading requests...
                </p>
              </div>
            ) : tasks.length > 0 ? (
              <table className="w-full text-sm text-left min-w-[600px]">
                <thead className="bg-gray-50/50 border-b border-[#EFEDEC] text-gray-500 uppercase text-[10px] md:text-[11px] font-bold tracking-wider">
                  <tr>
                    <th className="px-4 md:px-6 py-3 md:py-4 w-[20%]">Name</th>
                    <th className="px-4 md:px-6 py-3 md:py-4 w-[15%]">
                      Category
                    </th>
                    <th className="px-4 md:px-6 py-3 md:py-4 w-[35%]">Title</th>
                    <th className="px-4 md:px-6 py-3 md:py-4 w-[15%]">
                      Due Date
                    </th>
                    <th className="px-4 md:px-6 py-3 md:py-4 w-[15%] text-center">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#EFEDEC]">
                  {tasks.map((task) => (
                    <tr
                      key={task.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-4 md:px-6 py-3 md:py-4 font-semibold text-gray-900 whitespace-nowrap">
                        {task.user?.username || "Unknown"}
                      </td>

                      <td className="px-4 md:px-6 py-3 md:py-4 font-medium text-gray-700 whitespace-nowrap">
                        {task.category_name}
                      </td>

                      <td className="px-4 md:px-6 py-3 md:py-4 text-gray-700">
                        <p className="line-clamp-2 leading-snug">
                          {task.title}
                        </p>
                      </td>

                      <td className="px-4 md:px-6 py-3 md:py-4 text-gray-500 font-medium whitespace-nowrap">
                        {new Date(task.due_date).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>

                      <td className="px-4 md:px-6 py-3 md:py-4 text-center">
                        <button
                          onClick={() => handleDetail(task.id)}
                          className="px-4 py-1.5 text-xs font-bold border border-gray-300 rounded-lg bg-white text-gray-700 hover:bg-gray-50 hover:text-black transition-all shadow-sm active:scale-95"
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="px-6 py-12 text-center flex flex-col items-center">
                <div className="size-16 bg-gray-50 rounded-full flex items-center justify-center mb-3 border border-gray-100">
                  <span className="text-2xl">📝</span>
                </div>
                <p className="text-gray-900 font-bold text-base">
                  No pending requests
                </p>
                <p className="text-gray-500 text-sm mt-1">
                  Youre all caught up! There are no task requests waiting for
                  approval.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <DetailRequestTask
        open={openDetail}
        loading={loadingDetail}
        task={selectedTask}
        onClose={() => {
          setOpenDetail(false);
          setSelectedTask(null);
        }}
        onSuccess={handleAfterApprove}
        currentUser={profileData}
      />
    </>
  );
}
