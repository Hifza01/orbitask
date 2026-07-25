"use client";

import { CloseIcon } from "@/public/icons/close";
import { useEffect, useState, useCallback } from "react";
import { createPortal } from "react-dom";

type Tab = "description" | "comments";

type Comment = {
  id: number;
  content: string;
  created_at: string;
  user: { username: string };
};

type Task = {
  id: number;
  code: number;
  title: string;
  description: string;
  status: number;
  status_name: string;
  due_date: string;
  priority_name: "Low" | "Medium" | "High";
  category_name: string;
  reported_address: string;
  reported_by: string;
  user?: { username: string };
};

export default function DetailTask({
  open,
  onClose,
  task,
}: {
  open: boolean;
  onClose: () => void;
  task: Task | null;
  onUpdate?: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("description");
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const getToken = useCallback(
    () =>
      document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1],
    [],
  );

  const fetchComments = useCallback(async () => {
    if (!task) return;
    try {
      setLoadingComments(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/tasks/${task.id}/comments`,
        {
          headers: { Authorization: `Bearer ${getToken()}` },
        },
      );
      const data = await res.json();
      setComments(data.data?.comments || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingComments(false);
    }
  }, [task, getToken]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (open && task && activeTab === "comments") fetchComments();
  }, [open, task, activeTab, fetchComments]);

  if (!open || !task || !mounted) return null;

  const handleSend = async () => {
    if (!comment.trim()) return;
    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/tasks/${task.id}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify({ content: comment }),
        },
      );
      setComment("");
      fetchComments();
    } catch (err) {
      console.error(err);
    }
  };

  const PRIORITY_STYLES = {
    Low: "bg-emerald-50 text-emerald-600 border-emerald-100",
    Medium: "bg-amber-50 text-amber-600 border-amber-100",
    High: "bg-red-50 text-red-600 border-red-100",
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
        <div className="flex-shrink-0 flex justify-between items-center p-5 border-b-2 border-[#EFEDEC] bg-[#F8F6F5]">
          <h2 className="text-lg font-bold text-gray-800">Detail Task</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-200 transition-colors"
          >
            <CloseIcon className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="flex-shrink-0 px-6 py-4 border-b border-[#EFEDEC]">
          <div className="flex items-start justify-between gap-4 mb-1">
            <p className="text-lg font-bold text-gray-900 leading-tight flex-1">
              {task.title}
            </p>
            <span
              className={`px-2.5 py-1 text-[10px] uppercase font-bold rounded-md border ${PRIORITY_STYLES[task.priority_name]}`}
            >
              {task.priority_name}
            </span>
          </div>
        </div>

        <div className="flex-shrink-0 px-6 py-4 border-b border-[#EFEDEC] bg-gray-50/50 grid grid-cols-2 gap-y-4 gap-x-2">
          <div>
            <p className="text-[10px] uppercase font-bold text-gray-400 mb-0.5">
              Status
            </p>
            <p className="text-sm text-gray-800 font-bold">
              {task.status_name}
            </p>
          </div>

          <div>
            <p className="text-[10px] uppercase font-bold text-gray-400 mb-0.5">
              Category
            </p>
            <p className="text-sm text-gray-800 font-bold">
              {task.category_name}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-gray-400 mb-0.5">
              Assigned To
            </p>
            <p className="text-sm text-gray-800 font-bold">
              {task.user?.username || "-"}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-gray-400 mb-0.5">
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

        <div className="flex-shrink-0 flex gap-8 px-6 border-b border-[#EFEDEC] bg-white">
          {(["description", "comments"] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-3 text-xs font-bold uppercase tracking-widest border-b-2 transition-all ${
                activeTab === tab
                  ? "border-black text-black"
                  : "border-transparent text-gray-400 hover:text-gray-600"
              }`}
            >
              {tab}{" "}
              {tab === "comments" && (
                <span className="ml-1 opacity-50">{comments.length}</span>
              )}
            </button>
          ))}
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4">
          {activeTab === "description" ? (
            <div className="bg-white border border-gray-100 p-4 rounded-xl shadow-sm italic text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
              {task.description}
            </div>
          ) : (
            <div className="space-y-4">
              {loadingComments ? (
                <div className="text-center py-4 text-xs text-gray-400">
                  Loading comments...
                </div>
              ) : comments.length === 0 ? (
                <div className="text-center py-4 text-xs text-gray-400 italic">
                  No comments yet.
                </div>
              ) : (
                comments.map((c) => (
                  <div
                    key={c.id}
                    className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs font-bold text-gray-900">
                        {c.user?.username}
                      </p>
                      <p className="text-[10px] text-gray-400">
                        {new Date(c.created_at).toLocaleString("id-ID", {
                          timeStyle: "short",
                          dateStyle: "short",
                        })}
                      </p>
                    </div>
                    <p className="text-sm text-gray-600">{c.content}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {activeTab === "comments" && (
          <div className="flex-shrink-0 p-4 border-t-2 border-[#EFEDEC] bg-[#F8F6F5]">
            <div className="flex gap-2 bg-white p-2 rounded-xl border border-[#EFEDEC] shadow-sm">
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write a response..."
                rows={1}
                className="flex-1 px-2 py-1 text-sm outline-none resize-none bg-transparent"
              />
              <button
                onClick={handleSend}
                disabled={!comment.trim()}
                className="px-4 py-1.5 text-xs font-bold rounded-lg bg-black text-white disabled:opacity-30 transition-all active:scale-95"
              >
                Send
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(dialogContent, document.body);
}
