import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { saveSettings } from "../actions";

const GROUPS: [string, [string, string, boolean?][]][] = [
  ["Contact details", [["phone", "Telephone"], ["whatsapp", "WhatsApp number (international format, e.g. 27848109428)"], ["email", "Public email"], ["notifyEmail", "Enquiry notification email"], ["address", "Office address"], ["hours", "Business hours"]]],
  ["Social media", [["facebook", "Facebook URL"], ["instagram", "Instagram URL"], ["tiktok", "TikTok URL"], ["youtube", "YouTube URL"], ["linkedin", "LinkedIn URL"]]],
  ["Homepage", [["heroHeadline", "Hero headline"], ["heroText", "Hero text", true], ["heroImage", "Hero image URL"]]],
  ["About and biography", [["aboutStory", "Our story", true], ["bio", "Hamilton Saba biography", true]]],
  ["SEO", [["metaTitle", "Default page title"], ["metaDescription", "Default meta description", true]]],
];

export default async function Settings({ searchParams }: { searchParams: { saved?: string } }) {
  await requireUser(["SUPER_ADMIN", "ADMIN"]);
  const s = (await getSettings()) as unknown as Record<string, string>;
  return (
    <div><h1 className="text-4xl">Website content</h1>
      {searchParams.saved && <p className="mt-4 bg-green-50 p-3 text-sm text-green-800">Saved. Changes are live.</p>}
      <form action={saveSettings} className="mt-8 space-y-8">
        {GROUPS.map(([g, fields]) => (
          <fieldset key={g} className="grid gap-4 bg-white p-6 sm:grid-cols-2"><legend className="mb-2 font-serif text-2xl text-navy">{g}</legend>
            {fields.map(([k, l, long]) => <label key={k} className={long ? "sm:col-span-2" : ""}><span className="label">{l}</span>
              {long ? <textarea name={k} rows={4} defaultValue={s[k]} className="field" /> : <input name={k} defaultValue={s[k]} className="field" />}</label>)}
            {g === "About and biography" && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="bioIsPlaceholder" defaultChecked={s.bioIsPlaceholder === "true"} className="accent-navy" />Show &quot;placeholder content&quot; label</label>}
          </fieldset>
        ))}
        <button className="btn-primary">Save content</button>
      </form>
    </div>
  );
}
