import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import { SidebarProvider } from "@/components/layout/sidebar-provider";

export default function TaskListLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />

        <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#F8F6F5]">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
