"use client";

import { useState } from "react";
import DetailTask from "./detail-task";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const EVENT_COLORS = {
  blue: "bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-100",
  green:
    "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-100",
  amber:
    "bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-100",
  rose: "bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-100",
};

type EventColor = keyof typeof EVENT_COLORS;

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
  reported_address: string;
  reported_by: string;
  user?: {
    username: string;
  };
};

type CalendarEvent = {
  task: Task;
  color: EventColor;
};

type DayCell = {
  date: number;
  currentMonth: boolean;
  isToday?: boolean;
  events?: CalendarEvent[];
};

type Props = {
  month: number;
  year: number;
  tasks: Task[];
  onUpdate?: () => void;
};

function getEventColor(status: number): EventColor {
  switch (status) {
    case 0:
      return "blue";
    case 1:
      return "amber";
    case 2:
      return "green";
    case 3:
      return "rose";
    default:
      return "blue";
  }
}

function buildCalendarDays(
  year: number,
  month: number,
  tasks: Task[],
): DayCell[] {
  const today = new Date();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const cells: DayCell[] = [];
  const eventsMap: Record<string, CalendarEvent[]> = {};

  tasks.forEach((task) => {
    const due = new Date(task.due_date);

    if (due.getMonth() !== month || due.getFullYear() !== year) {
      return;
    }

    const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(due.getDate()).padStart(2, "0")}`;

    if (!eventsMap[key]) {
      eventsMap[key] = [];
    }

    eventsMap[key].push({
      task,
      color: getEventColor(task.status),
    });
  });

  for (let i = firstDay - 1; i >= 0; i--) {
    cells.push({
      date: prevMonthDays - i,
      currentMonth: false,
    });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

    cells.push({
      date: d,
      currentMonth: true,
      isToday:
        today.getFullYear() === year &&
        today.getMonth() === month &&
        today.getDate() === d,
      events: eventsMap[key],
    });
  }

  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++) {
    cells.push({
      date: d,
      currentMonth: false,
    });
  }

  return cells;
}

export default function TaskCalendarList({
  month,
  year,
  tasks,
  onUpdate,
}: Props) {
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const cells = buildCalendarDays(year, month, tasks);
  const [expandedCellIdx, setExpandedCellIdx] = useState<number | null>(null);

  return (
    <>
      <div className="w-full min-w-0 max-w-[100vw] overflow-x-auto pb-4 scrollbar-hide">
        <div className="w-[768px] min-w-[768px] md:w-full md:min-w-0 bg-white rounded-xl md:rounded-2xl overflow-hidden shadow-sm border border-[#EFEDEC]">
          <div className="grid grid-cols-7 bg-[#F8F6F5] border-b border-[#EFEDEC]">
            {DAYS.map((d, i) => (
              <div
                key={d}
                className={`py-3 md:py-4 px-2 text-center text-[10px] md:text-xs font-bold tracking-widest uppercase ${
                  i === 0 || i === 6 ? "text-[#EE6B42]" : "text-gray-500"
                }`}
              >
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {cells.map((cell, idx) => {
              const isWeekend = idx % 7 === 0 || idx % 7 === 6;

              const MAX_VISIBLE = 2;
              const extraCount = (cell.events?.length || 0) - MAX_VISIBLE;
              const isExpanded = expandedCellIdx === idx;
              const visibleEvents = isExpanded
                ? cell.events
                : cell.events?.slice(0, MAX_VISIBLE);

              return (
                <div
                  key={idx}
                  className={`min-h-[100px] md:min-h-[120px] p-1.5 md:p-2 transition-colors
                  ${idx < cells.length - 7 ? "border-b border-[#EFEDEC]" : ""}
                  ${idx % 7 !== 6 ? "border-r border-[#EFEDEC]" : ""}
                  ${!cell.currentMonth ? "bg-gray-50/50" : "bg-white"}
                  ${cell.isToday ? "bg-orange-50/30" : ""}
                `}
                >
                  <div className="flex justify-end mb-1">
                    <span
                      className={`text-xs md:text-sm font-bold w-[24px] h-[24px] md:w-[28px] md:h-[28px] inline-flex items-center justify-center rounded-full
                      ${cell.isToday ? "bg-black text-white" : ""}
                      ${!cell.isToday && !cell.currentMonth ? "text-gray-300" : ""}
                      ${!cell.isToday && cell.currentMonth && isWeekend ? "text-[#EE6B42]" : ""}
                      ${!cell.isToday && cell.currentMonth && !isWeekend ? "text-gray-800" : ""}
                    `}
                    >
                      {cell.date}
                    </span>
                  </div>

                  {cell.events && cell.events.length > 0 && (
                    <div className="flex flex-col gap-1 pr-0.5">
                      {visibleEvents?.map((ev, ei) => (
                        <button
                          key={ei}
                          onClick={() => setSelectedTask(ev.task)}
                          className={`text-[10px] md:text-[11px] text-left font-bold px-1.5 py-1 rounded truncate cursor-pointer transition-colors ${
                            EVENT_COLORS[ev.color]
                          }`}
                        >
                          {ev.task.title}
                        </button>
                      ))}

                      {!isExpanded && extraCount > 0 && (
                        <button
                          onClick={() => setExpandedCellIdx(idx)}
                          className="text-[10px] md:text-[11px] font-bold text-gray-500 hover:text-[#EE6B42] text-left px-1 mt-0.5 transition-colors"
                        >
                          +{extraCount} more
                        </button>
                      )}

                      {isExpanded && extraCount > 0 && (
                        <button
                          onClick={() => setExpandedCellIdx(null)}
                          className="text-[10px] md:text-[11px] font-bold text-gray-500 hover:text-gray-800 text-left px-1 mt-0.5 transition-colors"
                        >
                          Close
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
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
