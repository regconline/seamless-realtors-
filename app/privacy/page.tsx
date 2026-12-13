import type { Metadata } from "next";
import { PageHero } from "@/components/Section";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Privacy Policy", description: "How Seamless Realtors collects, uses and protects personal information under POPIA.", alternates: { canonical: "/privacy" } };

export default async function Privacy() {
  const s = await getSettings();
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy Policy" />
      <section className="py-20"><div className="wrap prose-sr max-w-3xl text-[16px]">
        <p><em>Template for review: have this policy checked by a legal adviser before launch.</em></p>
        <h2 className="mb-3 mt-8 text-2xl">1. Who we are</h2><p>Seamless Realtors by Hamilton Saba (&quot;we&quot;) is the responsible party for personal information collected through this website, in terms of the Protection of Personal Information Act 4 of 2013 (POPIA).</p>
        <h2 className="mb-3 mt-8 text-2xl">2. What we collect</h2><p>Only what you choose to send us through our forms: your name, email address, phone number, the property you are interested in, and your message. Sellers may also share property details and photographs. We do not ask for ID numbers or bank details through this website.</p>
        <h2 className="mb-3 mt-8 text-2xl">3. Why we use it</h2><p>To respond to your enquiry, arrange viewings and valuations, and provide the property services you asked for. We do not sell your information or use it for unrelated marketing without your consent.</p>
        <h2 className="mb-3 mt-8 text-2xl">4. Sharing</h2><p>We share information only as needed to deliver our services (for example with a seller, landlord, conveyancer or our email and hosting providers), or where the law requires it.</p>
        <h2 className="mb-3 mt-8 text-2xl">5. Cookies</h2><p>We use essential cookies only: to remember your cookie choice and to keep administrators signed in. We do not use advertising cookies.</p>
        <h2 className="mb-3 mt-8 text-2xl">6. Your rights</h2><p>You may ask to see, correct or delete your personal information, or object to its use, by emailing {s.email}. You may also complain to the Information Regulator of South Africa.</p>
        <h2 className="mb-3 mt-8 text-2xl">7. Security and retention</h2><p>We take reasonable technical and organisational measures to protect your information and keep it only for as long as needed for the purposes above or as required by law.</p>
      </div></section>
    </>
  );
}
