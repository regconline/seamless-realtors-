import { pgTable, pgEnum, text, integer, boolean, timestamp, doublePrecision, primaryKey, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createId } from "./id";

export const roleEnum = pgEnum("role", ["SUPER_ADMIN", "ADMIN", "AGENT"]);
export const listingEnum = pgEnum("listing_type", ["SALE", "RENT"]);
export const statusEnum = pgEnum("property_status", ["AVAILABLE", "UNDER_OFFER", "SOLD", "RENTED"]);
export const enquiryStatusEnum = pgEnum("enquiry_status", ["NEW", "CONTACTED", "IN_PROGRESS", "CLOSED"]);
export const enquiryKindEnum = pgEnum("enquiry_kind", ["PROPERTY", "CONTACT", "BUYER", "RENTAL"]);

const id = () => text("id").primaryKey().$defaultFn(createId);
const created = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const users = pgTable("users", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull().default("AGENT"),
  active: boolean("active").notNull().default(true),
  createdAt: created(),
});

export const categories = pgTable("categories", {
  id: id(),
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
});

export const amenities = pgTable("amenities", {
  id: id(),
  name: text("name").notNull().unique(),
});

export const properties = pgTable("properties", {
  id: id(),
  slug: text("slug").notNull().unique(),
  reference: text("reference").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  listingType: listingEnum("listing_type").notNull(),
  status: statusEnum("status").notNull().default("AVAILABLE"),
  price: integer("price").notNull(),
  suburb: text("suburb").notNull(),
  city: text("city").notNull(),
  province: text("province").notNull(),
  address: text("address"),
  hideAddress: boolean("hide_address").notNull().default(true),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  bedrooms: integer("bedrooms").notNull().default(0),
  bathrooms: integer("bathrooms").notNull().default(0),
  garages: integer("garages").notNull().default(0),
  parking: integer("parking").notNull().default(0),
  floorSize: integer("floor_size"),
  landSize: doublePrecision("land_size"),
  landSizeUnit: text("land_size_unit").notNull().default("m²"),
  featured: boolean("featured").notNull().default(false),
  published: boolean("published").notNull().default(false),
  isDemo: boolean("is_demo").notNull().default(false),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  categoryId: text("category_id").notNull().references(() => categories.id),
  agentId: text("agent_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: created(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  listIdx: index("properties_list_idx").on(t.listingType, t.status, t.published),
  locIdx: index("properties_loc_idx").on(t.city, t.suburb),
}));

export const propertyAmenities = pgTable("property_amenities", {
  propertyId: text("property_id").notNull().references(() => properties.id, { onDelete: "cascade" }),
  amenityId: text("amenity_id").notNull().references(() => amenities.id, { onDelete: "cascade" }),
}, (t) => ({ pk: primaryKey({ columns: [t.propertyId, t.amenityId] }) }));

export const propertyImages = pgTable("property_images", {
  id: id(),
  url: text("url").notNull(),
  alt: text("alt").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  propertyId: text("property_id").notNull().references(() => properties.id, { onDelete: "cascade" }),
});

export const enquiries = pgTable("enquiries", {
  id: id(),
  kind: enquiryKindEnum("kind").notNull(),
  status: enquiryStatusEnum("status").notNull().default("NEW"),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  message: text("message").notNull(),
  preferredContact: text("preferred_contact"),
  propertyId: text("property_id").references(() => properties.id, { onDelete: "set null" }),
  assignedToId: text("assigned_to_id").references(() => users.id, { onDelete: "set null" }),
  followUpAt: timestamp("follow_up_at", { withTimezone: true }),
  createdAt: created(),
});

export const enquiryNotes = pgTable("enquiry_notes", {
  id: id(),
  body: text("body").notNull(),
  enquiryId: text("enquiry_id").notNull().references(() => enquiries.id, { onDelete: "cascade" }),
  authorId: text("author_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: created(),
});

export const viewingRequests = pgTable("viewing_requests", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  preferredDate: text("preferred_date"),
  message: text("message"),
  status: enquiryStatusEnum("status").notNull().default("NEW"),
  propertyId: text("property_id").references(() => properties.id, { onDelete: "set null" }),
  createdAt: created(),
});

export const sellerSubmissions = pgTable("seller_submissions", {
  id: id(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  location: text("location").notNull(),
  propertyType: text("property_type").notNull(),
  estimatedPrice: integer("estimated_price"),
  bedrooms: integer("bedrooms"),
  bathrooms: integer("bathrooms"),
  details: text("details"),
  photos: text("photos").array().notNull().default([]),
  status: enquiryStatusEnum("status").notNull().default("NEW"),
  createdAt: created(),
});

export const testimonials = pgTable("testimonials", {
  id: id(),
  name: text("name").notNull(),
  context: text("context"),
  body: text("body").notNull(),
  rating: integer("rating").notNull().default(5),
  approved: boolean("approved").notNull().default(false),
  createdAt: created(),
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export const propertiesRelations = relations(properties, ({ one, many }) => ({
  category: one(categories, { fields: [properties.categoryId], references: [categories.id] }),
  agent: one(users, { fields: [properties.agentId], references: [users.id] }),
  images: many(propertyImages),
  amenities: many(propertyAmenities),
}));
export const propertyImagesRelations = relations(propertyImages, ({ one }) => ({
  property: one(properties, { fields: [propertyImages.propertyId], references: [properties.id] }),
}));
export const propertyAmenitiesRelations = relations(propertyAmenities, ({ one }) => ({
  property: one(properties, { fields: [propertyAmenities.propertyId], references: [properties.id] }),
  amenity: one(amenities, { fields: [propertyAmenities.amenityId], references: [amenities.id] }),
}));
export const categoriesRelations = relations(categories, ({ many }) => ({ properties: many(properties) }));
export const enquiriesRelations = relations(enquiries, ({ one, many }) => ({
  property: one(properties, { fields: [enquiries.propertyId], references: [properties.id] }),
  assignedTo: one(users, { fields: [enquiries.assignedToId], references: [users.id] }),
  notes: many(enquiryNotes),
}));
export const enquiryNotesRelations = relations(enquiryNotes, ({ one }) => ({
  enquiry: one(enquiries, { fields: [enquiryNotes.enquiryId], references: [enquiries.id] }),
  author: one(users, { fields: [enquiryNotes.authorId], references: [users.id] }),
}));
export const viewingRequestsRelations = relations(viewingRequests, ({ one }) => ({
  property: one(properties, { fields: [viewingRequests.propertyId], references: [properties.id] }),
}));
