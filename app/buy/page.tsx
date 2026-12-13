import type { Metadata } from "next";
import Listings from "@/components/Listings";
import LeadForm from "@/components/LeadForm";
import Faq from "@/components/Faq";
import Steps from "@/components/Steps";
import { PageHero, SectionHead } from "@/components/Section";
import { parseFilters } from "@/lib/data";

export const metadata: Metadata = { title: "Buy Property: Houses, Farms and Land for Sale", description: "Properties for sale with Seamless Realtors, plus a clear guide to the buying process, home loans and transfer costs in South Africa.", alternates: { canonical: "/buy" } };

export default function BuyPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const f = parseFilters(searchParams);
  const view = searchParams.view === "list" ? "list" : "grid";
  return (
    <>
      <PageHero eyebrow="Buying property" title="Find the Right Property. Make Your Next Move." text="Browse properties for sale and let us guide you from your first viewing to the day you receive the keys." image="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=70" />
      <section className="bg-ivory py-16"><div className="wrap"><Listings f={f} view={view} basePath="/buy" lockListing="SALE" /></div></section>
      <section className="py-24"><div className="wrap">
        <SectionHead eyebrow="How buying works" title="The Buying Process, Step by Step" />
        <div className="mt-12"><Steps steps={[
          ["Get pre-qualified", "Know your budget before you search. A bond originator or your bank can pre-qualify you for a home loan."],
          ["View and choose", "Shortlist properties, book viewings and ask us anything about the home, the area and the price."],
          ["Make an offer", "We help you put a written offer to purchase together and negotiate with the seller on your behalf."],
          ["Finance and transfer", "Once your bond is approved, the conveyancing attorney registers the transfer and you receive the keys."],
        ]} /></div>
      </div></section>
      <section className="bg-navy py-24 text-white"><div className="wrap grid gap-12 lg:grid-cols-2">
        <div>
          <SectionHead light eyebrow="Financing" title="Home Loans and Buying Costs" />
          <div className="mt-6 space-y-4 leading-relaxed text-white/75">
            <p>Most buyers finance their purchase with a home loan (bond) from a South African bank. A bond originator can submit your application to several banks at once to compare offers.</p>
            <p>Budget for more than the purchase price: transfer duty (on properties above the SARS threshold), conveyancing and bond registration fees, and moving costs.</p>
            <p className="text-sm text-white/60">Seamless Realtors is an estate agency, not a bank or credit provider. We do not grant loans or give financial advice. Please speak to your bank or a registered bond originator.</p>
          </div>
        </div>
        <div className="bg-white/5 p-8">
          <h3 className="text-2xl !text-white">Speak to a property professional</h3>
          <p className="mt-2 text-sm text-white/70">Tell us what you are looking for and we will match you with suitable properties.</p>
          <div className="mt-6"><LeadForm dark kind="buyer" submitLabel="Send My Requirements" success="Thank you. We will be in touch with suitable properties."
            fields={[{ name: "name", label: "Full name", required: true }, { name: "email", label: "Email", type: "email", required: true }, { name: "phone", label: "Phone", type: "tel" }, { name: "budget", label: "Budget" }, { name: "area", label: "Preferred area", full: true }, { name: "message", label: "What are you looking for?", type: "textarea", required: true }]} /></div>
        </div>
      </div></section>
      <section className="py-24"><div className="wrap max-w-4xl">
        <SectionHead eyebrow="FAQ" title="Buyer Questions" />
        <div className="mt-10"><Faq items={[
          ["Do I pay the estate agent's commission as a buyer?", "No. In South Africa the seller normally pays the agent's commission, as agreed in the mandate."],
          ["How long does transfer take?", "Usually two to three months after the offer is signed, depending on bond approval and the transfer attorney's process."],
          ["Can I buy a farm or land with a home loan?", "Farms and vacant land are financed differently from homes and often need a larger deposit. Ask your bank or an agricultural lender early."],
          ["What documents will I need?", "Typically your ID, proof of address, recent payslips or financial statements and bank statements. Your bank will confirm what it needs."],
        ]} /></div>
      </div></section>
    </>
  );
}
