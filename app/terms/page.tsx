import type { Metadata } from "next";
import { PageHero } from "@/components/Section";

export const metadata: Metadata = { title: "Terms and Conditions", alternates: { canonical: "/terms" } };

export default function Terms() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Terms and Conditions" />
      <section className="py-20"><div className="wrap prose-sr max-w-3xl text-[16px]">
        <p><em>Template for review: have these terms checked by a legal adviser before launch.</em></p>
        <h2 className="mb-3 mt-8 text-2xl">Listing information</h2><p>Property details, prices and availability are provided in good faith and may change without notice. They do not form part of any offer or contract. Please verify all details before making a decision.</p>
        <h2 className="mb-3 mt-8 text-2xl">Demonstration content</h2><p>Listings marked &quot;Demonstration listing&quot; are sample content and are not on the market.</p>
        <h2 className="mb-3 mt-8 text-2xl">No financial advice</h2><p>Seamless Realtors is an estate agency. Information about home loans and costs is general and is not financial advice. We are not a credit provider.</p>
        <h2 className="mb-3 mt-8 text-2xl">Use of this website</h2><p>You may not misuse this website, submit false information, or attempt to access restricted areas. Content and images may not be reproduced without permission.</p>
        <h2 className="mb-3 mt-8 text-2xl">Liability</h2><p>To the extent permitted by law, we are not liable for loss arising from reliance on information on this website.</p>
      </div></section>
    </>
  );
}
