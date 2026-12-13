import type { Metadata } from "next";
import LeadForm from "@/components/LeadForm";
import Steps from "@/components/Steps";
import { PageHero, SectionHead } from "@/components/Section";
import { SELL_IMAGE } from "@/lib/demo";

export const metadata: Metadata = { title: "Sell Your Property: Free Valuation", description: "List your property with Seamless Realtors. Request a property valuation and get professional marketing, qualified buyers and support through to transfer.", alternates: { canonical: "/sell" } };

export default function SellPage() {
  return (
    <>
      <PageHero eyebrow="Sell your property" title="Ready to Sell? Let's Make It Seamless." text="A realistic valuation, professional marketing and steady communication from listing to transfer." image={SELL_IMAGE} />
      <section className="py-24"><div className="wrap">
        <SectionHead eyebrow="Why list with us" title="What You Get When You List With Seamless Realtors" />
        <div className="mt-12"><Steps steps={[
          ["Market-based valuation", "We price your property on recent sales and current demand, so it sells, not sits."],
          ["Professional marketing", "Quality photography, listing on leading property portals, social media and our buyer database."],
          ["Qualified buyers", "We screen interest and pre-qualification, so your viewings are with serious buyers."],
          ["Support to transfer", "We guide offers, negotiations and the conveyancing process until the sale registers."],
        ]} /></div>
      </div></section>
      <section className="bg-ivory py-24" id="submit"><div className="wrap grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <SectionHead eyebrow="List your property" title="Submit Your Property" text="Share a few details and we will contact you to arrange a valuation. Submissions are reviewed by our team and are never published automatically." />
          <p className="mt-6 text-sm text-muted">Prefer to talk? Call or WhatsApp 084 810 9428.</p>
        </div>
        <div className="bg-white p-8 sm:p-10">
          <LeadForm kind="sell" submitLabel="Submit My Property" success="Thank you. Your property has been submitted and our team will contact you to arrange a valuation."
            fields={[
              { name: "name", label: "Full name", required: true }, { name: "phone", label: "Contact number", type: "tel", required: true },
              { name: "email", label: "Email", type: "email", required: true }, { name: "location", label: "Property address or suburb", required: true },
              { name: "propertyType", label: "Property type", type: "select", required: true, options: ["House", "Apartment", "Townhouse", "Commercial", "Vacant land", "Farm", "Other"] },
              { name: "estimatedPrice", label: "Estimated selling price (R)", type: "number" },
              { name: "bedrooms", label: "Bedrooms", type: "number" }, { name: "bathrooms", label: "Bathrooms", type: "number" },
              { name: "details", label: "Additional information", type: "textarea" },
              { name: "photos", label: "Property photographs (optional, up to 8 images, 5 MB each)", type: "file" },
            ]} />
        </div>
      </div></section>
    </>
  );
}
