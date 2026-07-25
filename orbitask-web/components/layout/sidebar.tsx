import { HomeIcon } from "@/public/icons/home";
import { ReportArchiveIcon } from "@/public/icons/report-archive";
import { TaskListIcon } from "@/public/icons/task-list";
import { TaskRequestIcon } from "@/public/icons/task-request";
import Image from "next/image";
import Link from "next/link";
import ProfileMenu from "../ui/profile-menu";
import { cookies } from "next/headers";
import { SidebarMobileWrapper } from "./sidebar-provider";

async function getProfile() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/profile`, {
    cache: "no-store",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) throw new Error("Failed to fetch profile");
  return res.json();
}

export default async function Sidebar() {
  const profileResponse = await getProfile();
  const user = profileResponse.data;

  const isAdmin = user?.role === 1;

  return (
    <SidebarMobileWrapper>
      <aside className="w-64 h-screen bg-[#F8F6F5] border-r-2 border-[#EFEDEC] p-4 flex flex-col justify-between shrink-0 overflow-y-auto">
        <div>
          <div className="flex items-center mb-16">
            <Image
              src="/images/logo.svg"
              alt="logo orbitask"
              width={512}
              height={512}
              className="size-10"
            />
            <h1 className="text-xl font-semibold px-4 mt-1">Orbitask</h1>
          </div>

          <nav className="space-y-1">
            <Link
              href="/home"
              className="flex items-center font-semibold gap-2 px-2 py-2 rounded-lg hover:bg-gray-100"
            >
              <HomeIcon className="w-6" />
              <span>Home</span>
            </Link>

            <Link
              href="/task-list"
              className="flex items-center font-semibold gap-2 px-2 py-2 rounded-lg hover:bg-gray-100"
            >
              <TaskListIcon className="w-6" />
              <span>Task List</span>
            </Link>

            {isAdmin && (
              <>
                <Link
                  href="/report-archive"
                  className="flex items-center font-semibold gap-2 px-2 py-2 rounded-lg hover:bg-gray-100"
                >
                  <ReportArchiveIcon className="w-6" />
                  <span>Report Archive</span>
                </Link>

                <Link
                  href="/request-task"
                  className="flex items-center font-semibold gap-2 px-2 py-2 rounded-lg hover:bg-gray-100"
                >
                  <TaskRequestIcon className="w-6" />
                  <span>Request Task</span>
                </Link>
              </>
            )}
          </nav>
        </div>

        <ProfileMenu user={user} />
      </aside>
    </SidebarMobileWrapper>
  );
}
