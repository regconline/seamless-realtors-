import Logo from "@/components/Logo";
import { hasDb } from "@/lib/db";
import LoginForm from "./LoginForm";

export const metadata = { title: "Admin sign in", robots: { index: false } };
export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-navy px-5">
      <div className="w-full max-w-md bg-white p-10">
        <Logo />
        <h1 className="mt-8 text-3xl">Administrator sign in</h1>
        {hasDb ? <LoginForm /> : (
          <div className="mt-6 border-l-2 border-gold bg-ivory p-5 text-sm leading-relaxed text-muted">
            The administration dashboard is built but not yet active. It switches on as soon as a PostgreSQL database is connected
            (<code>DATABASE_URL</code>) and the setup script has created the first administrator. Until then, the website runs on
            demonstration listings and enquiries are sent to the agency on WhatsApp.
          </div>
        )}
      </div>
    </div>
  );
}
