import type { Metadata } from "next";
import Listings from "@/components/Listings";
import LeadForm from "@/components/LeadForm";
import Steps from "@/components/Steps";
import { PageHero, SectionHead } from "@/components/Section";
import { parseFilters } from "@/lib/data";

export const metadata: Metadata = { title: "Properties to Rent", description: "Homes, apartments and commercial space to rent with Seamless Realtors. Request a viewing online.", alternates: { canonical: "/rent" } };

export default function RentPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const f = parseFilters(searchParams);
  const view = searchParams.view === "list" ? "list" : "grid";
  return (
    <>
      <PageHero eyebrow="Rentals" title="Rent With Confidence." text="Quality rental homes and commercial spaces, a clear application process, and a team that responds." image="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1600&q=70" />
      <section className="bg-ivory py-16"><div className="wrap"><Listings f={f} view={view} basePath="/rent" lockListing="RENT" /></div></section>
      <section className="py-24"><div className="wrap">
        <SectionHead eyebrow="How renting works" title="The Rental Application Process" />
        <div className="mt-12"><Steps steps={[
          ["Find a property", "Browse rentals and request a viewing on any listing, online or on WhatsApp."],
          ["View the property", "We arrange a convenient time so you can see the home and ask questions."],
          ["Apply securely", "If you would like to proceed, we send you the formal application privately. We never ask for ID or bank details through public website forms."],
          ["Sign and move in", "Once approved, you sign the lease, pay the deposit and first month's rent, and complete the incoming inspection."],
        ]} /></div>
      </div></section>
      <section className="bg-ivory py-24"><div className="wrap grid gap-12 lg:grid-cols-[1fr_1.2fr]">
        <SectionHead eyebrow="Looking to rent?" title="Tell Us What You Need" text="Can't find the right rental yet? Share your requirements and we will let you know as soon as something suitable becomes available." />
        <div className="bg-white p-8"><LeadForm kind="rental" submitLabel="Send Rental Enquiry" success="Thank you. We will be in touch about suitable rentals."
          fields={[{ name: "name", label: "Full name", required: true }, { name: "email", label: "Email", type: "email", required: true }, { name: "phone", label: "Phone", type: "tel" }, { name: "budget", label: "Monthly budget" }, { name: "area", label: "Preferred area", full: true }, { name: "message", label: "Bedrooms, move-in date and anything else", type: "textarea", required: true }]} /></div>
      </div></section>
    </>
  );
}
