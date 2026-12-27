import { redirect } from "next/navigation";
import { connection } from "next/server";
import { LoginForm } from "@/components/admin/LoginForm";
import { getAdminSession } from "@/lib/auth/session";

export const instant = false;

export default async function AdminLoginPage() {
  await connection();
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  return (
    <main id="main-content" className="mx-auto max-w-md px-4 py-20 sm:px-6">
      <LoginForm />
    </main>
  );
}
