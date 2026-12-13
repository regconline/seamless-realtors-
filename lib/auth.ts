import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, verifySession, type Session } from "./session";

export async function getSession() {
  return verifySession(cookies().get(COOKIE)?.value);
}
export async function requireUser(roles?: Session["role"][]) {
  const s = await getSession();
  if (!s) redirect("/admin/login");
  if (roles && !roles.includes(s.role)) redirect("/admin?denied=1");
  return s;
}
export const isAdmin = (s: Session) => s.role === "SUPER_ADMIN" || s.role === "ADMIN";
