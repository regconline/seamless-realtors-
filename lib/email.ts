import "server-only";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

/** Sends a notification through Resend when RESEND_API_KEY is configured. Never throws. */
export async function notify(to: string, subject: string, fields: Record<string, string | number | null | undefined>) {
  const key = process.env.RESEND_API_KEY;
  if (!key || !to) return false;
  const rows = Object.entries(fields)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => `<tr><td style="padding:6px 12px;color:#777">${esc(k)}</td><td style="padding:6px 12px">${esc(String(v)).replace(/\n/g, "<br>")}</td></tr>`)
    .join("");
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "Seamless Realtors <onboarding@resend.dev>",
        to: [to],
        subject,
        html: `<div style="font-family:Arial,sans-serif"><h2 style="color:#142B3B">${esc(subject)}</h2><table>${rows}</table></div>`,
      }),
    });
    return r.ok;
  } catch {
    return false;
  }
}
