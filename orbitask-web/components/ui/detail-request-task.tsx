"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CloseIcon } from "@/public/icons/close";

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

type Props = {
  open: boolean;
  onClose: () => void;
  task: Task | null;
  loading: boolean;
  onSuccess: () => void;
  currentUser: User | null;
};

export default function DetailRequestTask({
  open,
  onClose,
  task,
  loading,
  onSuccess,
  currentUser,
}: Props) {
  const [mounted, setMounted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  if (!open || !mounted) return null;

  const PRIORITY_STYLES = {
    Low: "bg-emerald-50 text-emerald-600 border-emerald-100",
    Medium: "bg-amber-50 text-amber-600 border-amber-100",
    High: "bg-red-50 text-red-600 border-red-100",
  };

  const handleApproval = async (status: number) => {
    if (!task) return;

    try {
      setIsSubmitting(true);
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/tasks/${task.id}/status-approval`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status_approval: status,
            status: status === 1 ? 0 : null,
            approved_by: currentUser?.id,
            approved_at: new Date().toISOString(),
          }),
        },
      );

      if (res.ok) {
        onSuccess();
        onClose();
      }
    } catch (error) {
      console.error("Approval error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const dialogContent = (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-[9999] px-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-md shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center p-5 border-b-2 border-[#EFEDEC] bg-[#F8F6F5]">
          <h2 className="text-lg font-bold text-gray-800">
            Detail Task Request
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-200 transition-colors"
          >
            <CloseIcon className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {loading ? (
          <div className="p-10 flex flex-col items-center gap-2">
            <div className="size-8 border-4 border-gray-200 border-t-black rounded-full animate-spin" />
            <p className="text-sm text-gray-500">Loading details...</p>
          </div>
        ) : task ? (
          <>
            <div className="p-6 border-b border-[#EFEDEC]">
              <div className="flex items-start justify-between gap-4 mb-2">
                <p className="text-lg font-bold text-gray-900 leading-tight">
                  {task.title}
                </p>
                <span
                  className={`px-2.5 py-1 text-[10px] uppercase tracking-wider font-bold rounded-md border ${
                    PRIORITY_STYLES[task.priority_name]
                  }`}
                >
                  {task.priority_name}
                </span>
              </div>
              <p className="text-xs font-bold text-[#EE6B42] uppercase tracking-widest">
                #{task.code}
              </p>
            </div>

            {task.ai_prediction === 1 && (
              <div className="px-6 pt-5 pb-1">
                <div className="bg-red-50/80 border border-red-200 p-4 rounded-xl flex items-start gap-3 shadow-sm">
                  <div className="text-2xl animate-pulse">🤖</div>
                  <div>
                    <h3 className="text-sm font-extrabold text-red-700 mb-1">
                      Peringatan AI: Potensi Backlog
                    </h3>
                    <p className="text-xs text-red-600/90 leading-relaxed font-medium">
                      Model Random Forest memprediksi tugas ini berisiko tinggi
                      mengalami keterlambatan (Backlog). Beban teknisi saat ini
                      terlalu berat untuk estimasi{" "}
                      <span className="font-bold underline decoration-red-300">
                        Due Date
                      </span>{" "}
                      yang diberikan.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="px-6 py-4 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">
                    Category
                  </p>
                  <p className="text-sm text-gray-800 font-bold">
                    {task.category_name}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">
                    Assigned To
                  </p>
                  <p className="text-sm text-gray-800 font-bold">
                    {task.user?.username || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">
                    Due Date
                  </p>
                  <p className="text-sm text-gray-800 font-bold">
                    {new Date(task.due_date).toLocaleDateString("id-ID", {
                      dateStyle: "medium",
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">
                    Reported By
                  </p>
                  <p className="text-sm text-gray-800 font-bold">
                    {task.reported_by || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">
                    Reported Address
                  </p>
                  <p className="text-sm text-gray-800 font-bold">
                    {task.reported_address || "-"}
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <p className="text-[10px] uppercase font-bold text-gray-400 mb-2">
                  Description
                </p>
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap italic">
                    {task.description}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex gap-3 p-6 border-t-2 border-[#EFEDEC] bg-[#F8F6F5]">
              <button
                onClick={() => handleApproval(2)}
                disabled={isSubmitting}
                className="flex-1 py-2.5 text-sm font-bold text-white bg-red-500 rounded-xl hover:bg-red-600 transition-all shadow-sm active:scale-95 disabled:opacity-50"
              >
                Reject
              </button>

              <button
                onClick={() => handleApproval(1)}
                disabled={isSubmitting}
                className="flex-1 py-2.5 text-sm font-bold text-white bg-emerald-500 rounded-xl hover:bg-emerald-600 transition-all shadow-sm active:scale-95 disabled:opacity-50"
              >
                Approve
              </button>
            </div>
          </>
        ) : (
          <div className="p-10 text-center">
            <p className="text-sm text-red-500 font-bold">
              Failed to load task data.
            </p>
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(dialogContent, document.body);
}
