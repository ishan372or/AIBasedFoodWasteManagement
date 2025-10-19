import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { differenceInDays, isPast } from "date-fns";
import type { InventoryItem, ItemStatus, FoodCategory } from "@shared/schema";
import { type LucideIcon, Milk, Beef, Drumstick, Fish, Salad, Apple, Croissant, Wheat, Soup, Snowflake, Coffee, Droplet, Cookie, Package as PackageIcon } from "lucide-react";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getItemStatus(expiryDate: Date): ItemStatus {
  const now = new Date();
  const daysUntilExpiry = differenceInDays(expiryDate, now);

  if (isPast(expiryDate)) {
    return "expired";
  } else if (daysUntilExpiry <= 3) {
    return "expiring";
  } else {
    return "fresh";
  }
}

export function getStatusColor(status: ItemStatus): string {
  switch (status) {
    case "fresh":
      return "text-chart-1";
    case "expiring":
      return "text-chart-2";
    case "expired":
      return "text-chart-3";
  }
}

export function getStatusBgColor(status: ItemStatus): string {
  switch (status) {
    case "fresh":
      return "bg-chart-1";
    case "expiring":
      return "bg-chart-2";
    case "expired":
      return "bg-chart-3";
  }
}

export function getStatusText(status: ItemStatus): string {
  switch (status) {
    case "fresh":
      return "Fresh";
    case "expiring":
      return "Expiring Soon";
    case "expired":
      return "Expired";
  }
}

export function calculateShelfLife(category: FoodCategory): number {
  const shelfLifeMap: Record<FoodCategory, number> = {
    dairy: 7,
    meat: 3,
    poultry: 3,
    seafood: 2,
    vegetables: 5,
    fruits: 7,
    bakery: 5,
    grains: 30,
    canned: 365,
    frozen: 90,
    beverages: 60,
    condiments: 180,
    snacks: 30,
    other: 14,
  };

  return shelfLifeMap[category] || 14;
}

export function formatDaysUntilExpiry(expiryDate: Date): string {
  const now = new Date();
  const days = differenceInDays(expiryDate, now);

  if (days < 0) {
    return `Expired ${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"} ago`;
  } else if (days === 0) {
    return "Expires today";
  } else if (days === 1) {
    return "Expires tomorrow";
  } else {
    return `${days} days left`;
  }
}

export function getCategoryIconComponent(category: FoodCategory): LucideIcon {
  const iconMap: Record<FoodCategory, LucideIcon> = {
    dairy: Milk,
    meat: Beef,
    poultry: Drumstick,
    seafood: Fish,
    vegetables: Salad,
    fruits: Apple,
    bakery: Croissant,
    grains: Wheat,
    canned: Soup,
    frozen: Snowflake,
    beverages: Coffee,
    condiments: Droplet,
    snacks: Cookie,
    other: PackageIcon,
  };

  return iconMap[category] || PackageIcon;
}

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
