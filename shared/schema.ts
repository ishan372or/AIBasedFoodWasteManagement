import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Food categories with typical shelf life in days
export const FOOD_CATEGORIES = [
  "dairy",
  "meat",
  "poultry",
  "seafood",
  "vegetables",
  "fruits",
  "bakery",
  "grains",
  "canned",
  "frozen",
  "beverages",
  "condiments",
  "snacks",
  "other"
] as const;

export type FoodCategory = typeof FOOD_CATEGORIES[number];

// Status based on expiry
export type ItemStatus = "fresh" | "expiring" | "expired";

// Inventory Items
export const inventoryItems = pgTable("inventory_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  quantity: integer("quantity").notNull().default(1),
  category: text("category").notNull(),
  purchaseDate: timestamp("purchase_date").notNull(),
  expiryDate: timestamp("expiry_date").notNull(),
  imageUrl: text("image_url"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const insertInventoryItemSchema = createInsertSchema(inventoryItems).omit({
  id: true,
  createdAt: true,
}).extend({
  purchaseDate: z.coerce.date(),
  expiryDate: z.coerce.date(),
});

export type InsertInventoryItem = z.infer<typeof insertInventoryItemSchema>;
export type InventoryItem = typeof inventoryItems.$inferSelect;

// Donation Events
export const donations = pgTable("donations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  itemName: text("item_name").notNull(),
  quantity: integer("quantity").notNull(),
  category: text("category").notNull(),
  ngoName: text("ngo_name").notNull(),
  ngoLocation: text("ngo_location").notNull(),
  donatedAt: timestamp("donated_at").notNull().default(sql`now()`),
});

export const insertDonationSchema = createInsertSchema(donations).omit({
  id: true,
  donatedAt: true,
});

export type InsertDonation = z.infer<typeof insertDonationSchema>;
export type Donation = typeof donations.$inferSelect;

// Waste Events (items that expired and were thrown away)
export const wasteEvents = pgTable("waste_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  itemName: text("item_name").notNull(),
  quantity: integer("quantity").notNull(),
  category: text("category").notNull(),
  wastedAt: timestamp("wasted_at").notNull().default(sql`now()`),
});

export const insertWasteEventSchema = createInsertSchema(wasteEvents).omit({
  id: true,
  wastedAt: true,
});

export type InsertWasteEvent = z.infer<typeof insertWasteEventSchema>;
export type WasteEvent = typeof wasteEvents.$inferSelect;

// Consumption Events (items that were consumed)
export const consumptionEvents = pgTable("consumption_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  itemName: text("item_name").notNull(),
  quantity: integer("quantity").notNull(),
  category: text("category").notNull(),
  consumedAt: timestamp("consumed_at").notNull().default(sql`now()`),
});

export const insertConsumptionEventSchema = createInsertSchema(consumptionEvents).omit({
  id: true,
  consumedAt: true,
});

export type InsertConsumptionEvent = z.infer<typeof insertConsumptionEventSchema>;
export type ConsumptionEvent = typeof consumptionEvents.$inferSelect;

// OCR Result type (not stored in DB, just for API response)
export interface OCRResult {
  items: Array<{
    name: string;
    quantity: number;
    category: FoodCategory;
  }>;
  confidence: number;
}

// Recipe Recommendation type
export interface Recipe {
  id: string;
  name: string;
  ingredients: string[];
  instructions: string[];
  prepTime: number;
  servings: number;
}

// NGO type
export interface NGO {
  id: string;
  name: string;
  location: string;
  distance: number;
  acceptedCategories: FoodCategory[];
  contact: string;
}

// Analytics types
export interface DashboardStats {
  totalItems: number;
  expiringSoon: number;
  expired: number;
  freshItems: number;
}

export interface WasteAnalytics {
  consumed: number;
  wasted: number;
  donated: number;
  weeklyWaste: number;
  monthlyWaste: number;
  projectedWeeklyWaste: number;
  projectedMonthlyWaste: number;
}
