export const rand = (n: number) =>
  "R " + Math.round(n).toLocaleString("en-ZA").replace(/,/g, " ");
export const priceLabel = (price: number, listing: string) =>
  listing === "RENT" ? `${rand(price)} pm` : rand(price);
export const statusLabel: Record<string, string> = {
  AVAILABLE: "Available",
  UNDER_OFFER: "Under offer",
  SOLD: "Sold",
  RENTED: "Rented",
};
export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 80);
export const waLink = (number: string, text: string) =>
  `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
