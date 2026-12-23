
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isAdmin } from "@/lib/admin-auth";

async function AdminAccessCheck({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();

  const authorized = await isAdmin();

  if (!authorized) {
    redirect("/admin/login");
  }

  return <>{children}</>;
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <main
          style={{
            minHeight: "100vh",
            display: "grid",
            placeItems: "center",
            background: "#f4f7f5",
            color: "#17352a",
            fontFamily: "Arial, sans-serif",
          }}
        >
          Checking administrator access...
        </main>
      }
    >
      <AdminAccessCheck>{children}</AdminAccessCheck>
    </Suspense>
  );
}
