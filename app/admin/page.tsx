import { chatGPTSignOutPath, requireChatGPTUser } from "../chatgpt-auth";
import AdminEditor from "./AdminEditor";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = process.env.NODE_ENV === "development" ? { displayName: "Local Admin", email: "local@studio.dev", fullName: null } : await requireChatGPTUser("/admin");
  const ownerEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (process.env.NODE_ENV === "production" && (!ownerEmail || user.email.toLowerCase() !== ownerEmail)) notFound();
  return <AdminEditor userName={user.displayName} signOut={chatGPTSignOutPath("/")} />;
}
