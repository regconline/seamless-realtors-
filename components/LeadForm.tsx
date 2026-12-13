"use client";
import { useState } from "react";

export type Field = {
  name: string; label: string; type?: "text" | "email" | "tel" | "number" | "textarea" | "select" | "file" | "date";
  required?: boolean; options?: string[]; placeholder?: string; full?: boolean;
};

export default function LeadForm({ kind, fields, submitLabel, hidden = {}, success, dark = false }: {
  kind: string; fields: Field[]; submitLabel: string; hidden?: Record<string, string>; success: string; dark?: boolean;
}) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [wa, setWa] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const errs: Record<string, string> = {};
    for (const f of fields) {
      const v = fd.get(f.name);
      if (f.required && f.type !== "file" && (!v || String(v).trim() === "")) errs[f.name] = `${f.label} is required`;
      if (f.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v))) errs[f.name] = "Enter a valid email address";
      if (f.type === "tel" && v && String(v).replace(/\D/g, "").length < 9) errs[f.name] = "Enter a valid phone number";
    }
    if (!fd.get("consent")) errs.consent = "Please accept the privacy notice";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    fd.set("kind", kind);
    Object.entries(hidden).forEach(([k, v]) => fd.set(k, v));
    setState("sending");
    try {
      const r = await fetch("/api/forms", { method: "POST", body: fd });
      const j = await r.json().catch(() => ({}));
      if (r.status === 202 && j.whatsapp) { setWa(j.whatsapp); setState("done"); form.reset(); window.open(j.whatsapp, "_blank", "noopener"); }
      else if (r.ok) { setState("done"); form.reset(); }
      else { setState("error"); setMsg(j.error || "Something went wrong. Please try again or contact us on WhatsApp."); }
    } catch {
      setState("error"); setMsg("Network error. Please try again or contact us on WhatsApp.");
    }
  }

  if (state === "done")
    return (
      <div className={`border p-8 ${dark ? "border-white/20 text-white" : "border-gold/40 bg-ivory"}`} role="status">
        <p className="eyebrow">Thank you</p>
        <p className={`mt-3 font-serif text-2xl ${dark ? "text-white" : "text-navy"}`}>{wa ? "Almost done: send your message on WhatsApp." : success}</p>
        {wa && (
          <>
            <p className={`mt-3 text-sm ${dark ? "text-white/75" : "text-muted"}`}>We have prepared your details as a WhatsApp message to our team. If WhatsApp did not open, tap below.</p>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn mt-5 bg-[#25D366] text-white hover:brightness-95">Send on WhatsApp</a>
          </>
        )}
        <button onClick={() => { setWa(""); setState("idle"); }} className={`mt-6 text-xs font-semibold uppercase tracking-[0.16em] ${dark ? "text-gold" : "text-navy"}`}>Send another message</button>
      </div>
    );

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2" encType="multipart/form-data">
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {fields.map((f) => {
        const id = `${kind}-${f.name}`;
        const common = { id, name: f.name, required: f.required, placeholder: f.placeholder, className: "field", "aria-invalid": !!errors[f.name] };
        return (
          <div key={f.name} className={f.full || f.type === "textarea" || f.type === "file" ? "sm:col-span-2" : ""}>
            <label htmlFor={id} className={`label ${dark ? "!text-white/70" : ""}`}>{f.label}{f.required && " *"}</label>
            {f.type === "textarea" ? <textarea {...common} rows={5} maxLength={3000} />
              : f.type === "select" ? (
                <select {...common} defaultValue=""><option value="" disabled>Select…</option>{f.options?.map((o) => <option key={o}>{o}</option>)}</select>
              ) : f.type === "file" ? (
                <input id={id} name={f.name} type="file" accept="image/jpeg,image/png,image/webp" multiple className="field file:mr-4 file:border-0 file:bg-navy file:px-4 file:py-2 file:text-xs file:uppercase file:tracking-wider file:text-white" />
              ) : <input {...common} type={f.type || "text"} maxLength={200} />}
            {errors[f.name] && <p className="mt-1 text-xs text-red-600">{errors[f.name]}</p>}
          </div>
        );
      })}
      <label className={`flex items-start gap-3 text-xs leading-relaxed sm:col-span-2 ${dark ? "text-white/70" : "text-muted"}`}>
        <input type="checkbox" name="consent" value="yes" className="mt-0.5 h-4 w-4 accent-navy" />
        <span>I agree that Seamless Realtors may use these details to respond to my request, as described in the <a href="/privacy" className="underline">Privacy Policy</a> (POPIA).</span>
      </label>
      {errors.consent && <p className="-mt-3 text-xs text-red-600 sm:col-span-2">{errors.consent}</p>}
      {state === "error" && <p className="text-sm text-red-600 sm:col-span-2" role="alert">{msg}</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={state === "sending"} className={dark ? "btn-gold w-full sm:w-auto" : "btn-primary w-full sm:w-auto"}>
          {state === "sending" ? "Sending…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
