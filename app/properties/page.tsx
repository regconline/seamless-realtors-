import type { Metadata } from "next";
import Listings from "@/components/Listings";
import { PageHero } from "@/components/Section";
import { parseFilters } from "@/lib/data";

export const metadata: Metadata = {
  title: "Property Listings: Houses, Apartments, Farms and Land",
  description: "Search properties for sale and to rent with Seamless Realtors. Filter by suburb, city, price, bedrooms and property type.",
  alternates: { canonical: "/properties" },
};

export default function PropertiesPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const f = parseFilters(searchParams);
  const view = searchParams.view === "list" ? "list" : "grid";
  return (
    <>
      <PageHero eyebrow="Property marketplace" title="Find Your Next Property" text="Browse homes, apartments, commercial premises, farms and land, for sale and to rent." />
      <section className="bg-ivory py-16"><div className="wrap"><Listings f={f} view={view} /></div></section>
    </>
  );
}
