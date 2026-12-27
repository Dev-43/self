import { notFound } from "next/navigation";
import { connection } from "next/server";
import { SetupWizard } from "@/components/admin/SetupWizard";
import { getOrCreateAdminForSetup } from "@/lib/auth/setup";
import { parseStoredPasskeys } from "@/lib/auth/webauthn";

export const instant = false;

interface SetupPageProps {
  params: Promise<{ token: string }>;
}

export default async function AdminSetupPage({ params }: SetupPageProps) {
  await connection();
  const { token } = await params;

  const admin = await getOrCreateAdminForSetup(token);
  if (!admin) {
    notFound();
  }

  const existingPasskeys = parseStoredPasskeys(admin.passkeys);

  return (
    <main id="main-content" className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <SetupWizard
        token={token}
        username={admin.username}
        hasPasskey={existingPasskeys.length > 0}
      />
    </main>
  );
}
