import type { Metadata } from "next";
import "./globals.css";
import { SideNav } from "@/components/nav/SideNav";
import { fetchLastImportAt } from "@/lib/tasks/queries";
import { format } from "date-fns";

export const metadata: Metadata = {
  title: "ClickUp Task Dashboard",
  description: "Cross-client task visibility for the bookkeeping team",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let lastImport: string | null = null;
  try {
    lastImport = await fetchLastImportAt();
  } catch {
    // DB not configured yet; let pages handle their own errors.
  }

  return (
    <html lang="en">
      <body>
        <div className="flex min-h-screen">
          <SideNav />
          <div className="flex flex-1 flex-col">
            <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-6">
              <div className="text-sm font-medium text-slate-700">
                Bookkeeping operations
              </div>
              <div className="text-xs text-slate-500">
                {lastImport
                  ? `Data last updated: ${format(new Date(lastImport), "d MMM yyyy, h:mm a")}`
                  : "No data imported yet"}
              </div>
            </header>
            <main className="flex-1 p-6">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
