export type ListingType = "SALE" | "RENT";
export type PropertyStatus = "AVAILABLE" | "UNDER_OFFER" | "SOLD" | "RENTED";

export interface PropertyView {
  id: string;
  slug: string;
  reference: string;
  title: string;
  description: string;
  listingType: ListingType;
  status: PropertyStatus;
  price: number;
  suburb: string;
  city: string;
  province: string;
  address: string | null;
  hideAddress: boolean;
  latitude: number | null;
  longitude: number | null;
  bedrooms: number;
  bathrooms: number;
  garages: number;
  parking: number;
  floorSize: number | null;
  landSize: number | null;
  landSizeUnit: string;
  featured: boolean;
  published: boolean;
  isDemo: boolean;
  category: { name: string; slug: string };
  amenities: string[];
  images: { url: string; alt: string }[];
  seoTitle: string | null;
  seoDescription: string | null;
  createdAt: string;
}

export interface SiteSettings {
  phone: string;
  whatsapp: string;
  email: string;
  notifyEmail: string;
  address: string;
  hours: string;
  facebook: string;
  instagram: string;
  tiktok: string;
  youtube: string;
  linkedin: string;
  heroHeadline: string;
  heroText: string;
  heroImage: string;
  aboutStory: string;
  bio: string;
  bioIsPlaceholder: string;
  metaTitle: string;
  metaDescription: string;
}

export interface Filters {
  q?: string;
  type?: string;
  listing?: string;
  min?: number;
  max?: number;
  beds?: number;
  baths?: number;
  parking?: number;
  status?: string;
  sort?: string;
  page?: number;
}
