import { chatGPTSignOutPath, requireChatGPTUser } from "../chatgpt-auth";
import AdminEditor from "./AdminEditor";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const localAdmin = process.env.NODE_ENV === "development" || process.env.LOCAL_ADMIN === "true";
  const user = localAdmin ? { displayName: "Local Admin", email: "local@studio.dev", fullName: null } : await requireChatGPTUser("/admin");
  const ownerEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!localAdmin && (!ownerEmail || user.email.toLowerCase() !== ownerEmail)) notFound();
  return <AdminEditor userName={user.displayName} signOut={chatGPTSignOutPath("/")} />;
}
