"use client";

import { CommentIcon } from "@/public/icons/comment";
import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import DetailMyTask from "./detail-my-task";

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
  user?: {
    username: string;
  };
};

type Props = {
  month: number;
  year: number;
  tasks: Task[];
  onUpdate?: () => void;
};

type Column = {
  label: string;
  status: number;
  tasks: Task[];
};

const PRIORITY_STYLES = {
  Low: "bg-[#E6F9EF] text-[#2F9E5E] border border-emerald-100",
  Medium: "bg-[#FFFBE6] text-[#FCD408] border border-amber-100",
  High: "bg-[#FDECEA] text-[#E53935] border border-red-100",
};

function MyTaskCard({
  task,
  onClick,
  onDragStart,
  onDragEnd,
  isDragging,
}: {
  task: Task;
  onClick: () => void;
  onDragStart: (e: React.DragEvent) => void;
  onDragEnd: (e: React.DragEvent) => void;
  isDragging: boolean;
}) {
  return (
    <button
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onClick}
      className={`w-full text-left bg-white p-4 rounded-xl shadow-sm border border-[#EFEDEC] hover:shadow-md hover:border-gray-300 transition-all flex flex-col gap-3 group cursor-grab active:cursor-grabbing ${
        isDragging ? "opacity-40 scale-95 rotate-1 shadow-lg" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-[11px] font-bold text-[#EE6B42] uppercase tracking-widest mt-1">
          #{task.code}
        </h2>
        <span
          className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md shrink-0 ${
            PRIORITY_STYLES[task.priority_name]
          }`}
        >
          {task.priority_name}
        </span>
      </div>

      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-bold text-gray-900 leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors">
          {task.title}
        </p>

        {task.ai_prediction === 1 && (
          <span className="bg-red-100 text-red-600 text-[9px] font-extrabold px-2 py-1 rounded-md animate-pulse border border-red-200 shrink-0">
            ⚠️ HIGH RISK
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="bg-gray-100 px-2 py-1 rounded text-[10px] font-bold text-gray-600 uppercase tracking-wide truncate max-w-[100px]">
          {task.category_name}
        </span>

        <p className="text-[11px] text-gray-400 font-bold shrink-0">
          Due:{" "}
          {new Date(task.due_date).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
          })}
        </p>
      </div>

      <div className="border-t border-[#EFEDEC] w-full mt-1"></div>

      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2 min-w-0">
          <Image
            src="/images/pic.svg"
            alt="User Image"
            width={24}
            height={24}
            className="rounded-full border border-gray-200 bg-gray-100 shrink-0"
          />
          <p className="text-xs text-gray-600 font-bold truncate">
            {task.user?.username || "Unassigned"}
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0 bg-orange-50 px-2 py-1 rounded-full">
          <CommentIcon className="w-3.5 text-[#EE6B42]" />
        </div>
      </div>
    </button>
  );
}

export default function MyTask({ month, year, tasks, onUpdate }: Props) {
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [draggingTaskId, setDraggingTaskId] = useState<number | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<number | null>(null);
  const [updatingTaskId, setUpdatingTaskId] = useState<number | null>(null);

  const [localTasks, setLocalTasks] = useState<Task[]>(tasks);

  const prevTasksRef = useRef(tasks);
  // eslint-disable-next-line react-hooks/refs
  if (prevTasksRef.current !== tasks) {
    // eslint-disable-next-line react-hooks/refs
    prevTasksRef.current = tasks;
    setLocalTasks(tasks);
  }

  const getToken = useCallback(
    () =>
      document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1],
    [],
  );

  const updateTaskStatus = useCallback(
    async (taskId: number, newStatus: number) => {
      try {
        setUpdatingTaskId(taskId);

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/tasks/${taskId}/status`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${getToken()}`,
            },
            body: JSON.stringify({ status: newStatus }),
          },
        );

        if (!res.ok) {
          throw new Error("Failed to update status");
        }

        if (onUpdate) {
          onUpdate();
        }
      } catch (err) {
        console.error("Gagal update status:", err);
        alert("Terjadi kesalahan saat mengubah status task.");
        setLocalTasks(tasks);
      } finally {
        setUpdatingTaskId(null);
      }
    },
    [getToken, onUpdate, tasks],
  );

  const filteredTasks = localTasks.filter((task) => {
    const date = new Date(task.due_date);
    return date.getMonth() === month && date.getFullYear() === year;
  });

  const columns: Column[] = [
    {
      label: "To Do",
      status: 0,
      tasks: filteredTasks.filter((task) => task.status === 0),
    },
    {
      label: "In Progress",
      status: 1,
      tasks: filteredTasks.filter((task) => task.status === 1),
    },
    {
      label: "Done",
      status: 2,
      tasks: filteredTasks.filter((task) => task.status === 2),
    },
    {
      label: "Backlog",
      status: 3,
      tasks: filteredTasks.filter((task) => task.status === 3),
    },
  ];

  const handleDragStart = (e: React.DragEvent, taskId: number) => {
    setDraggingTaskId(taskId);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("taskId", String(taskId));
  };

  const handleDragEnd = () => {
    setDraggingTaskId(null);
    setDragOverStatus(null);
  };

  const handleDragOver = (e: React.DragEvent, status: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverStatus(status);
  };

  const handleDragLeave = () => {
    setDragOverStatus(null);
  };

  const handleDrop = async (e: React.DragEvent, newStatus: number) => {
    e.preventDefault();
    setDragOverStatus(null);

    const taskId = Number(e.dataTransfer.getData("taskId"));
    const task = localTasks.find((t) => t.id === taskId);

    if (!task || task.status === newStatus) return;

    setLocalTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)),
    );

    await updateTaskStatus(taskId, newStatus);
  };

  return (
    <>
      <div className="w-full min-w-0 max-w-[100vw]">
        <div className="flex flex-nowrap md:grid md:grid-cols-4 gap-4 md:gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide w-full">
          {columns.map((col) => {
            const isDropTarget = dragOverStatus === col.status;
            const isDraggingActive = draggingTaskId !== null;

            return (
              <div
                key={col.label}
                onDragOver={(e) => handleDragOver(e, col.status)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, col.status)}
                className={`flex flex-col gap-3 w-[280px] min-w-[280px] md:w-auto md:min-w-0 shrink-0 snap-center rounded-2xl p-3 md:p-0 border md:border transition-all duration-150 ${
                  isDropTarget
                    ? "bg-orange-50 border-orange-300 ring-2 ring-orange-200 scale-[1.01] md:bg-orange-50"
                    : isDraggingActive
                      ? "bg-[#F8F6F5] md:bg-gray-50 border-[#EFEDEC] opacity-80"
                      : "bg-[#F8F6F5] md:bg-transparent border-[#EFEDEC] md:border-transparent"
                }`}
              >
                <div className="flex items-center justify-between px-1 mb-1">
                  <h1 className="font-bold text-sm text-gray-800 uppercase tracking-widest">
                    {col.label}
                  </h1>
                  <span className="bg-gray-200 text-gray-500 text-xs px-2 py-0.5 rounded-full font-bold">
                    {col.tasks.length}
                  </span>
                </div>

                <div className="flex flex-col gap-3 overflow-y-auto max-h-[65vh] md:max-h-none scrollbar-hide pr-1 min-h-[80px]">
                  {isDropTarget && col.tasks.length === 0 && (
                    <div className="border-2 border-dashed border-orange-300 rounded-xl p-6 text-center bg-orange-50 animate-pulse">
                      <p className="text-xs font-bold text-orange-400">
                        Drop here
                      </p>
                    </div>
                  )}

                  {col.tasks.length > 0 ? (
                    col.tasks.map((task) => (
                      <div key={task.id} className="relative">
                        {updatingTaskId === task.id && (
                          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-white/70 backdrop-blur-sm">
                            <svg
                              className="animate-spin h-5 w-5 text-[#EE6B42]"
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                            >
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                              />
                              <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8v8H4z"
                              />
                            </svg>
                          </div>
                        )}
                        <MyTaskCard
                          task={task}
                          isDragging={draggingTaskId === task.id}
                          onDragStart={(e) => handleDragStart(e, task.id)}
                          onDragEnd={handleDragEnd}
                          onClick={() => setSelectedTask(task)}
                        />
                      </div>
                    ))
                  ) : !isDropTarget ? (
                    <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center">
                      <p className="text-xs font-bold text-gray-400">
                        No tasks here
                      </p>
                    </div>
                  ) : null}

                  {isDropTarget && col.tasks.length > 0 && (
                    <div className="border-2 border-dashed border-orange-300 rounded-xl p-3 text-center bg-orange-50 animate-pulse">
                      <p className="text-xs font-bold text-orange-400">
                        Drop here
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <DetailMyTask
        open={!!selectedTask}
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
        onUpdate={() => {
          if (onUpdate) onUpdate();
          setSelectedTask(null);
        }}
      />
    </>
  );
}
