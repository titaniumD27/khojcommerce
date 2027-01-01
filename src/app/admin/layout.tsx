// import { redirect } from "next/navigation";
// import { getCurrentAdmin } from "@/lib/auth/session";
// import AdminShell from "@/components/admin/AdminShell";

// export default async function AdminLayout({ children }: { children: React.ReactNode }) {
//   const admin = await getCurrentAdmin();
//   if (!admin) redirect("/admin/login");
//   return <AdminShell admin={{ name: admin.name, email: admin.email }}>{children}</AdminShell>;
// }


import { getCurrentAdmin } from "@/lib/auth/session";
import AdminShell from "@/components/admin/AdminShell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getCurrentAdmin();

  // The middleware protects admin routes.
  // Allow the login page to render without an authenticated session.
  if (!admin) {
    return <>{children}</>;
  }

  return (
    <AdminShell admin={{ name: admin.name, email: admin.email }}>
      {children}
    </AdminShell>
  );
}
