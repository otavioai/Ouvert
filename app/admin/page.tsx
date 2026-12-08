import type { Metadata } from "next";

import { AdminApp } from "./admin-app";

export const metadata: Metadata = {
  title: "Atualização",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  const passwordHash = process.env.ADMIN_PASSWORD_HASH?.trim() ?? "";
  return <AdminApp passwordHash={passwordHash} />;
}
