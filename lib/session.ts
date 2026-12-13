import { SignJWT, jwtVerify } from "jose";

export type Session = { uid: string; name: string; email: string; role: "SUPER_ADMIN" | "ADMIN" | "AGENT" };
export const COOKIE = "sr_session";

const key = () => new TextEncoder().encode(process.env.AUTH_SECRET || "dev-only-insecure-secret-change-me-please-now");

export async function signSession(s: Session) {
  return new SignJWT(s).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("8h").sign(key());
}
export async function verifySession(token?: string): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    return payload as unknown as Session;
  } catch {
    return null;
  }
}
