import { cookies } from "next/headers";
import { TaskIcon } from "@/public/icons/task";
import { TaskDoneIcon } from "@/public/icons/task-done";
import { TaskOverdueIcon } from "@/public/icons/task-overdue";

type Task = {
  status: number;
  user_id: number;
  created_at: string;
  user?: {
    username: string;
  };
};

type Summary = {
  todo: number;
  done: number;
  backlog: number;
};

async function getTaskApprove() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tasks/approve`, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) throw new Error("Failed to fetch tasks approve");
  return res.json();
}

async function getTasks() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tasks`, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) throw new Error("Failed to fetch tasks");
  return res.json();
}

async function getProfile() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/profile`, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) throw new Error("Failed to fetch profile");
  return res.json();
}

export default async function HomePage() {
  const [tasksApprove, tasksResponse, profileResponse] = await Promise.all([
    getTaskApprove(),
    getTasks(),
    getProfile(),
  ]);

  const taskApprove: Task[] = tasksApprove?.data?.tasks || [];
  const tasks: Task[] = tasksResponse?.data?.tasks || [];
  const user = profileResponse?.data || { username: "User" };

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const summary = tasks.reduce<Summary>(
    (acc, task) => {
      if (!task.created_at) return acc;

      const taskDate = new Date(task.created_at);

      const isCurrentMonth =
        taskDate.getMonth() === currentMonth &&
        taskDate.getFullYear() === currentYear;

      if (isCurrentMonth) {
        if (task.status === 0) acc.todo++;
        if (task.status === 2) acc.done++;
        if (task.status === 3) acc.backlog++;
      }

      return acc;
    },
    { todo: 0, done: 0, backlog: 0 },
  );

  const technicianRanking = Object.values(
    taskApprove.reduce(
      (acc, task) => {
        if (task.status !== 2 || !task.user_id) return acc;

        const userId = task.user_id;
        if (!acc[userId]) {
          acc[userId] = {
            user_id: userId,
            username: task.user?.username || "Unknown",
            total: 0,
          };
        }

        acc[userId].total++;
        return acc;
      },
      {} as Record<
        number,
        {
          user_id: number;
          username: string;
          total: number;
        }
      >,
    ),
  ).sort((a, b) => b.total - a.total);

  return (
    <div className="space-y-4 md:space-y-6 w-full min-w-0 max-w-full">
      <div className="px-1">
        <h1 className="text-xl md:text-2xl font-bold text-gray-900 truncate">
          Dashboard
        </h1>
        <p className="text-sm md:text-base text-gray-500 mt-1 truncate">
          Welcome back, {user.username}.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4 w-full">
        <div className="bg-white p-4 md:p-5 rounded-xl md:rounded-2xl shadow-sm border border-[#EFEDEC]">
          <div className="flex items-center justify-between">
            <h2 className="text-xs md:text-sm font-bold text-gray-500 uppercase tracking-wider">
              Todo Tasks
            </h2>
            <TaskIcon className="w-7 md:w-8 text-blue-500" />
          </div>
          <p className="text-2xl md:text-3xl font-black text-gray-900 mt-2 md:mt-3">
            {summary.todo}
          </p>
        </div>

        <div className="bg-white p-4 md:p-5 rounded-xl md:rounded-2xl shadow-sm border border-[#EFEDEC]">
          <div className="flex items-center justify-between">
            <h2 className="text-xs md:text-sm font-bold text-gray-500 uppercase tracking-wider">
              Done Tasks
            </h2>
            <TaskDoneIcon className="w-7 md:w-8 text-green-500" />
          </div>
          <p className="text-2xl md:text-3xl font-black text-gray-900 mt-2 md:mt-3">
            {summary.done}
          </p>
        </div>

        <div className="bg-white p-4 md:p-5 rounded-xl md:rounded-2xl shadow-sm border border-[#EFEDEC]">
          <div className="flex items-center justify-between">
            <h2 className="text-xs md:text-sm font-bold text-gray-500 uppercase tracking-wider">
              Backlog Tasks
            </h2>
            <TaskOverdueIcon className="w-7 md:w-8 text-red-500" />
          </div>
          <p className="text-2xl md:text-3xl font-black text-gray-900 mt-2 md:mt-3">
            {summary.backlog}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl md:rounded-2xl shadow-sm border border-[#EFEDEC] overflow-hidden w-full">
        <div className="px-4 md:px-6 py-3 md:py-4 border-b border-[#EFEDEC] bg-gray-50/50">
          <h2 className="text-sm md:text-base font-bold text-gray-800">
            Technician Ranking
          </h2>
        </div>

        <div className="overflow-x-auto w-full">
          {technicianRanking.length > 0 ? (
            <table className="w-full text-sm text-left whitespace-nowrap min-w-full">
              <thead className="bg-white border-b border-[#EFEDEC] text-gray-500 uppercase text-[10px] md:text-[11px] font-bold tracking-wider">
                <tr>
                  <th className="px-4 md:px-6 py-3 md:py-4 w-16 md:w-20">#</th>
                  <th className="px-4 md:px-6 py-3 md:py-4">Name</th>
                  <th className="px-4 md:px-6 py-3 md:py-4 text-right">
                    Total Completed
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEDEC]">
                {technicianRanking.map((technician, index) => (
                  <tr
                    key={technician.user_id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 md:px-6 py-3 md:py-4 font-semibold text-gray-900">
                      {index + 1}
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 font-medium text-gray-700">
                      {technician.username}
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 text-right">
                      <span className="inline-flex items-center justify-center bg-green-100 text-green-700 font-bold px-2.5 py-1 rounded-full text-xs">
                        {technician.total}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="px-4 md:px-6 py-8 md:py-10 text-center flex flex-col items-center">
              <p className="text-gray-500 font-medium text-sm">
                No tasks have been completed yet.
              </p>
              <p className="text-gray-400 text-xs mt-1">
                Once technicians start finishing tasks, they will appear here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
