import {
  type InventoryItem,
  type InsertInventoryItem,
  type Donation,
  type InsertDonation,
  type WasteEvent,
  type InsertWasteEvent,
  type ConsumptionEvent,
  type InsertConsumptionEvent,
  type DashboardStats,
  type WasteAnalytics,
  type NGO,
  type Recipe,
  type OCRResult,
  type FoodCategory,
  FOOD_CATEGORIES,
} from "@shared/schema";
import { randomUUID } from "crypto";
import { differenceInDays, subDays, startOfWeek, startOfMonth, addDays, isPast } from "date-fns";

export interface IStorage {
  // Inventory
  getAllItems(): Promise<InventoryItem[]>;
  getItem(id: string): Promise<InventoryItem | undefined>;
  createItem(item: InsertInventoryItem): Promise<InventoryItem>;
  deleteItem(id: string): Promise<void>;
  
  // Donations
  getAllDonations(): Promise<Donation[]>;
  createDonation(donation: InsertDonation): Promise<Donation>;
  
  // Waste Events
  createWasteEvent(event: InsertWasteEvent): Promise<WasteEvent>;
  
  // Consumption Events
  createConsumptionEvent(event: InsertConsumptionEvent): Promise<ConsumptionEvent>;
  
  // Analytics
  getDashboardStats(): Promise<DashboardStats>;
  getWasteAnalytics(): Promise<WasteAnalytics>;
  
  // NGOs
  getAllNGOs(): Promise<NGO[]>;
  
  // Recipes
  getRecipeRecommendations(expiringItems: string[]): Promise<Recipe[]>;
  
  // OCR
  processImage(imageBuffer: Buffer): Promise<OCRResult>;
}

export class MemStorage implements IStorage {
  private items: Map<string, InventoryItem>;
  private donations: Map<string, Donation>;
  private wasteEvents: Map<string, WasteEvent>;
  private consumptionEvents: Map<string, ConsumptionEvent>;
  private ngos: NGO[];
  private recipes: Recipe[];

  constructor() {
    this.items = new Map();
    this.donations = new Map();
    this.wasteEvents = new Map();
    this.consumptionEvents = new Map();
    this.ngos = this.generateMockNGOs();
    this.recipes = this.generateMockRecipes();
    this.seedSampleData();
  }

  private seedSampleData() {
    // Add some sample inventory items
    const sampleItems: InsertInventoryItem[] = [
      {
        name: "Fresh Milk",
        quantity: 2,
        category: "dairy",
        purchaseDate: subDays(new Date(), 2),
        expiryDate: addDays(new Date(), 5),
        notes: "Organic whole milk",
      },
      {
        name: "Chicken Breast",
        quantity: 1,
        category: "poultry",
        purchaseDate: subDays(new Date(), 1),
        expiryDate: addDays(new Date(), 2),
      },
      {
        name: "Fresh Lettuce",
        quantity: 1,
        category: "vegetables",
        purchaseDate: subDays(new Date(), 3),
        expiryDate: addDays(new Date(), 2),
      },
      {
        name: "Strawberries",
        quantity: 2,
        category: "fruits",
        purchaseDate: subDays(new Date(), 4),
        expiryDate: subDays(new Date(), 1),
      },
      {
        name: "Canned Beans",
        quantity: 5,
        category: "canned",
        purchaseDate: subDays(new Date(), 30),
        expiryDate: addDays(new Date(), 335),
      },
      {
        name: "Bread",
        quantity: 1,
        category: "bakery",
        purchaseDate: new Date(),
        expiryDate: addDays(new Date(), 5),
      },
    ];

    sampleItems.forEach(item => {
      const id = randomUUID();
      const inventoryItem: InventoryItem = {
        ...item,
        id,
        imageUrl: item.imageUrl || null,
        notes: item.notes || null,
        createdAt: new Date(),
      };
      this.items.set(id, inventoryItem);
    });

    // Add sample donations
    const sampleDonation: InsertDonation = {
      itemName: "Canned Soup",
      quantity: 3,
      category: "canned",
      ngoName: "Community Food Bank",
      ngoLocation: "Downtown",
    };
    const donationId = randomUUID();
    this.donations.set(donationId, {
      ...sampleDonation,
      id: donationId,
      donatedAt: subDays(new Date(), 7),
    });

    // Add sample consumption
    const consumptionId = randomUUID();
    this.consumptionEvents.set(consumptionId, {
      id: consumptionId,
      itemName: "Yogurt",
      quantity: 2,
      category: "dairy",
      consumedAt: subDays(new Date(), 5),
    });

    // Add sample waste
    const wasteId = randomUUID();
    this.wasteEvents.set(wasteId, {
      id: wasteId,
      itemName: "Tomatoes",
      quantity: 1,
      category: "vegetables",
      wastedAt: subDays(new Date(), 3),
    });
  }

  private generateMockNGOs(): NGO[] {
    return [
      {
        id: randomUUID(),
        name: "Community Food Bank",
        location: "Downtown",
        distance: 1.2,
        acceptedCategories: ["canned", "grains", "snacks", "beverages"],
        contact: "+1 (555) 123-4567",
      },
      {
        id: randomUUID(),
        name: "Helping Hands Shelter",
        location: "East Side",
        distance: 2.5,
        acceptedCategories: ["dairy", "bakery", "fruits", "vegetables", "canned"],
        contact: "+1 (555) 234-5678",
      },
      {
        id: randomUUID(),
        name: "Hope Kitchen",
        location: "West End",
        distance: 3.8,
        acceptedCategories: ["meat", "poultry", "seafood", "dairy", "vegetables", "fruits"],
        contact: "+1 (555) 345-6789",
      },
      {
        id: randomUUID(),
        name: "City Rescue Mission",
        location: "North Quarter",
        distance: 4.2,
        acceptedCategories: ["canned", "grains", "snacks", "beverages", "condiments"],
        contact: "+1 (555) 456-7890",
      },
      {
        id: randomUUID(),
        name: "Fresh Start Program",
        location: "South District",
        distance: 5.0,
        acceptedCategories: ["fruits", "vegetables", "dairy", "bakery"],
        contact: "+1 (555) 567-8901",
      },
    ];
  }

  private generateMockRecipes(): Recipe[] {
    return [
      {
        id: randomUUID(),
        name: "Quick Chicken Stir Fry",
        ingredients: ["chicken breast", "vegetables", "soy sauce", "garlic"],
        instructions: [
          "Cut chicken into bite-sized pieces",
          "Heat oil in a wok or large pan",
          "Cook chicken until golden",
          "Add vegetables and stir fry for 3-4 minutes",
          "Add sauce and serve hot",
        ],
        prepTime: 20,
        servings: 4,
      },
      {
        id: randomUUID(),
        name: "Fresh Garden Salad",
        ingredients: ["lettuce", "tomatoes", "cucumber", "olive oil", "lemon"],
        instructions: [
          "Wash and chop all vegetables",
          "Mix in a large bowl",
          "Drizzle with olive oil and lemon juice",
          "Season with salt and pepper",
          "Toss and serve immediately",
        ],
        prepTime: 10,
        servings: 2,
      },
      {
        id: randomUUID(),
        name: "Strawberry Smoothie",
        ingredients: ["strawberries", "milk", "yogurt", "honey"],
        instructions: [
          "Wash strawberries and remove stems",
          "Add all ingredients to blender",
          "Blend until smooth",
          "Pour into glasses and serve",
        ],
        prepTime: 5,
        servings: 2,
      },
      {
        id: randomUUID(),
        name: "Milk-Based Soup",
        ingredients: ["milk", "vegetables", "butter", "flour"],
        instructions: [
          "Melt butter in a pot",
          "Add flour and stir to make a roux",
          "Slowly add milk while stirring",
          "Add chopped vegetables",
          "Simmer for 15 minutes",
        ],
        prepTime: 25,
        servings: 4,
      },
    ];
  }

  // Inventory Methods
  async getAllItems(): Promise<InventoryItem[]> {
    return Array.from(this.items.values()).sort((a, b) => 
      new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime()
    );
  }

  async getItem(id: string): Promise<InventoryItem | undefined> {
    return this.items.get(id);
  }

  async createItem(insertItem: InsertInventoryItem): Promise<InventoryItem> {
    const id = randomUUID();
    const item: InventoryItem = {
      ...insertItem,
      id,
      imageUrl: insertItem.imageUrl || null,
      notes: insertItem.notes || null,
      createdAt: new Date(),
    };
    this.items.set(id, item);
    return item;
  }

  async deleteItem(id: string): Promise<void> {
    this.items.delete(id);
  }

  // Donation Methods
  async getAllDonations(): Promise<Donation[]> {
    return Array.from(this.donations.values()).sort((a, b) =>
      new Date(b.donatedAt).getTime() - new Date(a.donatedAt).getTime()
    );
  }

  async createDonation(insertDonation: InsertDonation): Promise<Donation> {
    const id = randomUUID();
    const donation: Donation = {
      ...insertDonation,
      id,
      donatedAt: new Date(),
    };
    this.donations.set(id, donation);
    return donation;
  }

  // Waste Event Methods
  async createWasteEvent(insertEvent: InsertWasteEvent): Promise<WasteEvent> {
    const id = randomUUID();
    const event: WasteEvent = {
      ...insertEvent,
      id,
      wastedAt: new Date(),
    };
    this.wasteEvents.set(id, event);
    return event;
  }

  // Consumption Event Methods
  async createConsumptionEvent(insertEvent: InsertConsumptionEvent): Promise<ConsumptionEvent> {
    const id = randomUUID();
    const event: ConsumptionEvent = {
      ...insertEvent,
      id,
      consumedAt: new Date(),
    };
    this.consumptionEvents.set(id, event);
    return event;
  }

  // Analytics Methods
  async getDashboardStats(): Promise<DashboardStats> {
    const items = await this.getAllItems();
    const now = new Date();

    let freshItems = 0;
    let expiringSoon = 0;
    let expired = 0;

    items.forEach(item => {
      const daysUntilExpiry = differenceInDays(new Date(item.expiryDate), now);
      
      if (isPast(new Date(item.expiryDate))) {
        expired++;
      } else if (daysUntilExpiry <= 3) {
        expiringSoon++;
      } else {
        freshItems++;
      }
    });

    return {
      totalItems: items.length,
      expiringSoon,
      expired,
      freshItems,
    };
  }

  async getWasteAnalytics(): Promise<WasteAnalytics> {
    const now = new Date();
    const weekStart = startOfWeek(now);
    const monthStart = startOfMonth(now);

    // Count events
    const consumed = Array.from(this.consumptionEvents.values()).length;
    const donated = Array.from(this.donations.values()).length;
    const wasted = Array.from(this.wasteEvents.values()).length;

    // Weekly waste
    const weeklyWaste = Array.from(this.wasteEvents.values()).filter(
      event => new Date(event.wastedAt) >= weekStart
    ).length;

    // Monthly waste
    const monthlyWaste = Array.from(this.wasteEvents.values()).filter(
      event => new Date(event.wastedAt) >= monthStart
    ).length;

    // Simple projection: current trend * remaining days
    const daysInWeek = 7;
    const daysSoFarThisWeek = differenceInDays(now, weekStart) + 1;
    const projectedWeeklyWaste = Math.round((weeklyWaste / daysSoFarThisWeek) * daysInWeek);

    const daysInMonth = 30;
    const daysSoFarThisMonth = differenceInDays(now, monthStart) + 1;
    const projectedMonthlyWaste = Math.round((monthlyWaste / daysSoFarThisMonth) * daysInMonth);

    return {
      consumed,
      wasted,
      donated,
      weeklyWaste,
      monthlyWaste,
      projectedWeeklyWaste,
      projectedMonthlyWaste,
    };
  }

  // NGO Methods
  async getAllNGOs(): Promise<NGO[]> {
    return this.ngos;
  }

  // Recipe Methods
  async getRecipeRecommendations(expiringItems: string[]): Promise<Recipe[]> {
    // Simple mock: return recipes that might use expiring items
    // In a real app, this would use NLP/ML to match ingredients
    return this.recipes.slice(0, 3);
  }

  // OCR Methods
  async processImage(imageBuffer: Buffer): Promise<OCRResult> {
    // Mock OCR processing - simulate detection of 2-4 random items
    const numItems = Math.floor(Math.random() * 3) + 2;
    const possibleItems = [
      { name: "Milk", category: "dairy" as FoodCategory },
      { name: "Bread", category: "bakery" as FoodCategory },
      { name: "Eggs", category: "dairy" as FoodCategory },
      { name: "Chicken", category: "poultry" as FoodCategory },
      { name: "Tomatoes", category: "vegetables" as FoodCategory },
      { name: "Apples", category: "fruits" as FoodCategory },
      { name: "Rice", category: "grains" as FoodCategory },
      { name: "Canned Corn", category: "canned" as FoodCategory },
    ];

    const items = [];
    const selectedIndices = new Set<number>();

    while (items.length < numItems && selectedIndices.size < possibleItems.length) {
      const index = Math.floor(Math.random() * possibleItems.length);
      if (!selectedIndices.has(index)) {
        selectedIndices.add(index);
        items.push({
          ...possibleItems[index],
          quantity: Math.floor(Math.random() * 3) + 1,
        });
      }
    }

    // Mock confidence between 75-95%
    const confidence = 0.75 + Math.random() * 0.2;

    return {
      items,
      confidence,
    };
  }
}

export const storage = new MemStorage();
