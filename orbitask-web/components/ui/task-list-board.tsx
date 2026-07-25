"use client";

import { CommentIcon } from "@/public/icons/comment";
import Image from "next/image";
import { useState } from "react";
import DetailTask from "./detail-task";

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

function TaskCard({ task, onClick }: { task: Task; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left bg-white p-4 rounded-xl shadow-sm border border-[#EFEDEC] hover:shadow-md hover:border-gray-300 transition-all flex flex-col gap-3 group"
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

export default function TaskBoardList({ month, year, tasks, onUpdate }: Props) {
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const filteredTasks = tasks.filter((task) => {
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

  return (
    <>
      <div className="w-full min-w-0 max-w-[100vw]">
        <div className="flex flex-nowrap md:grid md:grid-cols-4 gap-4 md:gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide w-full">
          {columns.map((col) => (
            <div
              key={col.label}
              className="flex flex-col gap-3 w-[280px] min-w-[280px] md:w-auto md:min-w-0 shrink-0 snap-center rounded-2xl p-3 md:p-0 border border-[#EFEDEC] md:border-transparent bg-[#F8F6F5] md:bg-transparent"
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
                {col.tasks.length > 0 ? (
                  col.tasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onClick={() => setSelectedTask(task)}
                    />
                  ))
                ) : (
                  <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center">
                    <p className="text-xs font-bold text-gray-400">
                      No tasks here
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <DetailTask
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
