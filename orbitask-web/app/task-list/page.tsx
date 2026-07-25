"use client";

import { useEffect, useState, useCallback } from "react";
import TaskBoardList from "@/components/ui/task-list-board";
import TaskCalendarList from "@/components/ui/task-list-calendar";

type View = "board" | "calendar";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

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

export default function TaskListPage() {
  const today = new Date();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<View>("board");

  const [selectedMonth, setSelectedMonth] = useState(today.getMonth());
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/tasks/approve`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await res.json();
      setTasks(data.data?.tasks || []);
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTasks();
  }, [fetchTasks]);

  const views: { key: View; label: string }[] = [
    { key: "board", label: "Board View" },
    { key: "calendar", label: "Calendar View" },
  ];

  const years = [
    today.getFullYear() - 1,
    today.getFullYear(),
    today.getFullYear() + 1,
  ];

  return (
    <div className="space-y-4 md:space-y-6 w-full min-w-0 max-w-full overflow-x-hidden">
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-gray-900 truncate">
          Task List
        </h1>
        <p className="text-sm md:text-base text-gray-500 mt-1 truncate">
          Track and manage tasks via board or calendar.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 sm:items-end justify-between border-b border-[#EFEDEC]">
        <div className="flex gap-6 overflow-x-auto scrollbar-hide">
          {views.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveView(key)}
              className={`pb-3 text-xs md:text-sm font-bold uppercase tracking-widest border-b-2 transition-all whitespace-nowrap ${
                activeView === key
                  ? "text-black border-black"
                  : "text-gray-400 border-transparent hover:text-gray-600"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="pb-3 flex gap-2">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="px-3 py-2 border border-[#EFEDEC] rounded-lg text-xs md:text-sm font-bold hover:bg-gray-50 transition bg-white cursor-pointer outline-none focus:ring-2 focus:ring-black/20"
          >
            {MONTHS.map((month, i) => (
              <option key={i} value={i}>
                {month}
              </option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="px-3 py-2 border border-[#EFEDEC] rounded-lg text-xs md:text-sm font-bold hover:bg-gray-50 transition bg-white cursor-pointer outline-none focus:ring-2 focus:ring-black/20"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="w-full min-w-0">
        {loading ? (
          <div className="py-20 text-center flex flex-col items-center">
            <div className="size-8 border-4 border-gray-200 border-t-black rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-gray-500 text-sm font-medium">
              Loading tasks...
            </p>
          </div>
        ) : (
          <>
            {activeView === "board" && (
              <TaskBoardList
                tasks={tasks}
                month={selectedMonth}
                year={selectedYear}
                onUpdate={fetchTasks}
              />
            )}
            {activeView === "calendar" && (
              <TaskCalendarList
                tasks={tasks}
                month={selectedMonth}
                year={selectedYear}
                onUpdate={fetchTasks}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
