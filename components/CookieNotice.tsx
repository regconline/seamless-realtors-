"use client";
import { useEffect, useState } from "react";

export default function CookieNotice() {
  const [show, setShow] = useState(false);
  useEffect(() => { try { setShow(!localStorage.getItem("sr_cookie_ok")); } catch { /* storage unavailable */ } }, []);
  if (!show) return null;
  return (
    <div className="fixed bottom-4 left-4 right-24 z-40 max-w-sm bg-navy p-4 text-xs leading-relaxed text-white/85 shadow-2xl" role="dialog" aria-label="Cookie notice">
      <p>We use essential cookies to run this site and keep administrators signed in. We do not use advertising cookies. See our <a href="/privacy" className="underline">Privacy Policy</a>.</p>
      <button className="btn-gold mt-4 !py-2.5" onClick={() => { try { localStorage.setItem("sr_cookie_ok", "1"); } catch { /* ignore */ } setShow(false); }}>OK, got it</button>
    </div>
  );
}
