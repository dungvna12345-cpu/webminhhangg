import { chatGPTSignOutPath, requireChatGPTUser } from "../chatgpt-auth";
import AdminEditor from "./AdminEditor";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = process.env.NODE_ENV === "development" ? { displayName: "Local Admin", email: "local@studio.dev", fullName: null } : await requireChatGPTUser("/admin");
  return <AdminEditor userName={user.displayName} signOut={chatGPTSignOutPath("/")} />;
}
