import { type User, type InsertUser, type Business, type InsertBusiness, type Review, type InsertReview, type ChatMessage, type InsertChatMessage, type BusinessWithReviews, type ChatMessageWithUser } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getAllBusinesses(): Promise<Business[]>;
  getBusiness(id: string): Promise<Business | undefined>;
  getBusinessWithReviews(id: string): Promise<BusinessWithReviews | undefined>;
  createBusiness(business: InsertBusiness): Promise<Business>;
  searchBusinesses(query: string, category?: string): Promise<Business[]>;
  getBusinessesNearLocation(lat: number, lng: number, radiusMiles: number): Promise<Business[]>;
  
  getReviewsForBusiness(businessId: string): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
  
  getChatMessages(limit?: number): Promise<ChatMessageWithUser[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessageWithUser>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private businesses: Map<string, Business>;
  private reviews: Map<string, Review>;
  private chatMessages: Map<string, ChatMessage>;

  constructor() {
    this.users = new Map();
    this.businesses = new Map();
    this.reviews = new Map();
    this.chatMessages = new Map();
    this.seedData();
  }

  private seedData() {
    // Create sample businesses
    const sampleBusinesses: InsertBusiness[] = [
      {
        name: "Maya's Coffee House",
        category: "Coffee Shop",
        ownershipType: "Black-owned",
        address: "123 Main Street, Downtown",
        phone: "(555) 123-4567",
        website: "mayascoffee.com",
        description: "Authentic Ethiopian coffee with a cozy community atmosphere",
        latitude: 40.7589,
        longitude: -73.9851,
        hours: JSON.stringify({ mon: "6am-9pm", tue: "6am-9pm", wed: "6am-9pm", thu: "6am-9pm", fri: "6am-10pm", sat: "7am-10pm", sun: "7am-8pm" }),
        imageUrl: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        isActive: true,
      },
      {
        name: "Soul Kitchen",
        category: "Restaurant",
        ownershipType: "African American-owned",
        address: "456 Oak Avenue, Midtown",
        phone: "(555) 234-5678",
        website: "soulkitchennyc.com",
        description: "Authentic soul food with family recipes passed down for generations",
        latitude: 40.7505,
        longitude: -73.9934,
        hours: JSON.stringify({ mon: "11am-10pm", tue: "11am-10pm", wed: "11am-10pm", thu: "11am-10pm", fri: "11am-11pm", sat: "10am-11pm", sun: "10am-9pm" }),
        imageUrl: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        isActive: true,
      },
      {
        name: "Luna Boutique",
        category: "Fashion",
        ownershipType: "Latina-owned",
        address: "789 Pine Street, Fashion District",
        phone: "(555) 345-6789",
        website: "lunaboutique.com",
        description: "Contemporary fashion with Latin American influences",
        latitude: 40.7614,
        longitude: -73.9776,
        hours: JSON.stringify({ mon: "10am-8pm", tue: "10am-8pm", wed: "10am-8pm", thu: "10am-8pm", fri: "10am-9pm", sat: "9am-9pm", sun: "11am-7pm" }),
        imageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        isActive: true,
      },
      {
        name: "Elite Cuts",
        category: "Barbershop",
        ownershipType: "Black-owned",
        address: "321 Elm Street, Uptown",
        phone: "(555) 456-7890",
        website: null,
        description: "Premier barbershop with master craftsmen",
        latitude: 40.7831,
        longitude: -73.9712,
        hours: JSON.stringify({ mon: "9am-7pm", tue: "9am-7pm", wed: "9am-7pm", thu: "9am-7pm", fri: "9am-8pm", sat: "8am-8pm", sun: "closed" }),
        imageUrl: "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        isActive: true,
      },
      {
        name: "Green Valley Market",
        category: "Grocery",
        ownershipType: "Asian-owned",
        address: "654 Market Avenue, Chinatown",
        phone: "(555) 567-8901",
        website: "greenvalleymarket.com",
        description: "Fresh produce and authentic Asian groceries",
        latitude: 40.7155,
        longitude: -74.0023,
        hours: JSON.stringify({ mon: "24/7", tue: "24/7", wed: "24/7", thu: "24/7", fri: "24/7", sat: "24/7", sun: "24/7" }),
        imageUrl: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        isActive: true,
      },
    ];

    // Create businesses
    sampleBusinesses.forEach(business => {
      const id = randomUUID();
      const newBusiness: Business = { 
        ...business, 
        id, 
        createdAt: new Date(),
        description: business.description || null,
        phone: business.phone || null,
        website: business.website || null,
        hours: business.hours || null,
        imageUrl: business.imageUrl || null,
        isActive: business.isActive ?? true
      };
      this.businesses.set(id, newBusiness);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getAllBusinesses(): Promise<Business[]> {
    return Array.from(this.businesses.values()).filter(b => b.isActive);
  }

  async getBusiness(id: string): Promise<Business | undefined> {
    return this.businesses.get(id);
  }

  async getBusinessWithReviews(id: string): Promise<BusinessWithReviews | undefined> {
    const business = this.businesses.get(id);
    if (!business) return undefined;

    const reviews = Array.from(this.reviews.values()).filter(r => r.businessId === id);
    const averageRating = reviews.length > 0 
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
      : 0;
    
    return {
      ...business,
      reviews,
      averageRating: Math.round(averageRating * 10) / 10,
      reviewCount: reviews.length,
    };
  }

  async createBusiness(insertBusiness: InsertBusiness): Promise<Business> {
    const id = randomUUID();
    const business: Business = { 
      ...insertBusiness, 
      id, 
      createdAt: new Date(),
      isActive: true 
    };
    this.businesses.set(id, business);
    return business;
  }

  async searchBusinesses(query: string, category?: string): Promise<Business[]> {
    const businesses = Array.from(this.businesses.values()).filter(b => b.isActive);
    const lowerQuery = query.toLowerCase();
    
    return businesses.filter(business => {
      const matchesQuery = business.name.toLowerCase().includes(lowerQuery) ||
                          business.description?.toLowerCase().includes(lowerQuery) ||
                          business.category.toLowerCase().includes(lowerQuery);
      
      const matchesCategory = !category || business.category.toLowerCase() === category.toLowerCase();
      
      return matchesQuery && matchesCategory;
    });
  }

  async getBusinessesNearLocation(lat: number, lng: number, radiusMiles: number): Promise<Business[]> {
    const businesses = Array.from(this.businesses.values()).filter(b => b.isActive);
    
    return businesses.filter(business => {
      const distance = this.calculateDistance(lat, lng, business.latitude, business.longitude);
      return distance <= radiusMiles;
    }).sort((a, b) => {
      const distanceA = this.calculateDistance(lat, lng, a.latitude, a.longitude);
      const distanceB = this.calculateDistance(lat, lng, b.latitude, b.longitude);
      return distanceA - distanceB;
    });
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 3959; // Earth's radius in miles
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI/180);
  }

  async getReviewsForBusiness(businessId: string): Promise<Review[]> {
    return Array.from(this.reviews.values())
      .filter(review => review.businessId === businessId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const id = randomUUID();
    const review: Review = { 
      ...insertReview, 
      id, 
      createdAt: new Date() 
    };
    this.reviews.set(id, review);
    return review;
  }

  async getChatMessages(limit: number = 50): Promise<ChatMessageWithUser[]> {
    const messages = Array.from(this.chatMessages.values())
      .sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime())
      .slice(-limit);

    return messages.map(message => {
      const user = this.users.get(message.userId);
      return {
        ...message,
        username: user?.username || 'Unknown User',
      };
    });
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessageWithUser> {
    const id = randomUUID();
    const message: ChatMessage = { 
      ...insertMessage, 
      id, 
      createdAt: new Date() 
    };
    this.chatMessages.set(id, message);
    
    const user = this.users.get(message.userId);
    return {
      ...message,
      username: user?.username || 'Unknown User',
    };
  }
}

export const storage = new MemStorage();
