import { 
  users, vendors, services, vendorServices, bookings, reviews, notifications,
  type User, type Vendor, type Service, type VendorService, type Booking, type Review,
  type InsertUser, type InsertVendor, type InsertService, type InsertVendorService,
  type InsertBooking, type InsertReview, type VendorWithServices, type BookingWithDetails,
  type VendorStats, type CustomerStats
} from "@shared/schema";
import bcrypt from "bcryptjs";

export interface IStorage {
  // Authentication
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  authenticateUser(email: string, password: string): Promise<User | null>;
  
  // Vendor management
  createVendor(vendor: InsertVendor & { userId: number }): Promise<Vendor>;
  getVendorByUserId(userId: number): Promise<Vendor | undefined>;
  getVendorsNearLocation(location: string, radius: number): Promise<VendorWithServices[]>;
  updateVendor(id: number, updates: Partial<Vendor>): Promise<Vendor | undefined>;
  
  // Service management
  getAllServices(): Promise<Service[]>;
  createService(service: InsertService): Promise<Service>;
  getServicesByCategory(category: string): Promise<Service[]>;
  
  // Vendor services
  createVendorService(vendorService: InsertVendorService): Promise<VendorService>;
  getVendorServices(vendorId: number): Promise<(VendorService & { service: Service })[]>;
  
  // Booking management
  createBooking(booking: InsertBooking): Promise<Booking>;
  getBookingById(id: number): Promise<BookingWithDetails | undefined>;
  getBookingsByCustomer(customerId: number): Promise<BookingWithDetails[]>;
  getBookingsByVendor(vendorId: number): Promise<BookingWithDetails[]>;
  updateBookingStatus(id: number, status: string): Promise<Booking | undefined>;
  
  // Review management
  createReview(review: InsertReview): Promise<Review>;
  getReviewsByVendor(vendorId: number): Promise<Review[]>;
  
  // Statistics
  getVendorStats(vendorId: number): Promise<VendorStats>;
  getCustomerStats(customerId: number): Promise<CustomerStats>;
  
  // Notifications
  createNotification(userId: number, title: string, message: string, type: string): Promise<void>;
  getUserNotifications(userId: number): Promise<any[]>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private vendors: Map<number, Vendor>;
  private services: Map<number, Service>;
  private vendorServices: Map<number, VendorService>;
  private bookings: Map<number, Booking>;
  private reviews: Map<number, Review>;
  private notifications: Map<number, any>;
  private currentUserId: number;
  private currentVendorId: number;
  private currentServiceId: number;
  private currentBookingId: number;
  private currentReviewId: number;
  private currentNotificationId: number;

  constructor() {
    this.users = new Map();
    this.vendors = new Map();
    this.services = new Map();
    this.vendorServices = new Map();
    this.bookings = new Map();
    this.reviews = new Map();
    this.notifications = new Map();
    this.currentUserId = 1;
    this.currentVendorId = 1;
    this.currentServiceId = 1;
    this.currentBookingId = 1;
    this.currentReviewId = 1;
    this.currentNotificationId = 1;
    
    this.initializeDefaultData();
  }

  private initializeDefaultData() {
    // Initialize default car detailing service
    const carDetailingService: Service = {
      id: this.currentServiceId++,
      name: "Car Detailing",
      description: "Professional car cleaning and detailing services",
      category: "automotive",
      isActive: true,
      createdAt: new Date(),
    };
    this.services.set(carDetailingService.id, carDetailingService);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const user: User = {
      ...insertUser,
      id: this.currentUserId++,
      password: hashedPassword,
      phone: insertUser.phone || null,
      userType: insertUser.userType as "customer" | "vendor",
      profileImage: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(user.id, user);
    return user;
  }

  async authenticateUser(email: string, password: string): Promise<User | null> {
    const user = await this.getUserByEmail(email);
    if (!user) return null;
    
    const isValidPassword = await bcrypt.compare(password, user.password);
    return isValidPassword ? user : null;
  }

  async createVendor(insertVendor: InsertVendor & { userId: number }): Promise<Vendor> {
    const vendor: Vendor = {
      ...insertVendor,
      id: this.currentVendorId++,
      businessDescription: insertVendor.businessDescription || null,
      serviceRadius: insertVendor.serviceRadius || 5,
      location: insertVendor.location || null,
      workingHours: insertVendor.workingHours || null,
      rating: "0.00",
      totalReviews: 0,
      completedJobs: 0,
      isVerified: false,
      bankAccount: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.vendors.set(vendor.id, vendor);
    return vendor;
  }

  async getVendorByUserId(userId: number): Promise<Vendor | undefined> {
    return Array.from(this.vendors.values()).find(vendor => vendor.userId === userId);
  }

  async getVendorsNearLocation(location: string, radius: number): Promise<VendorWithServices[]> {
    // Simplified location matching - in real implementation, use PostGIS
    const vendorsWithServices: VendorWithServices[] = [];
    
    for (const vendor of this.vendors.values()) {
      const user = this.users.get(vendor.userId);
      if (!user) continue;
      
      const services = await this.getVendorServices(vendor.id);
      vendorsWithServices.push({
        ...vendor,
        user,
        services,
      });
    }
    
    return vendorsWithServices;
  }

  async updateVendor(id: number, updates: Partial<Vendor>): Promise<Vendor | undefined> {
    const vendor = this.vendors.get(id);
    if (!vendor) return undefined;
    
    const updatedVendor = { ...vendor, ...updates, updatedAt: new Date() };
    this.vendors.set(id, updatedVendor);
    return updatedVendor;
  }

  async getAllServices(): Promise<Service[]> {
    return Array.from(this.services.values());
  }

  async createService(insertService: InsertService): Promise<Service> {
    const service: Service = {
      ...insertService,
      id: this.currentServiceId++,
      isActive: true,
      createdAt: new Date(),
    };
    this.services.set(service.id, service);
    return service;
  }

  async getServicesByCategory(category: string): Promise<Service[]> {
    return Array.from(this.services.values()).filter(service => service.category === category);
  }

  async createVendorService(insertVendorService: InsertVendorService): Promise<VendorService> {
    const vendorService: VendorService = {
      ...insertVendorService,
      id: this.currentServiceId++,
      isActive: true,
      createdAt: new Date(),
    };
    this.vendorServices.set(vendorService.id, vendorService);
    return vendorService;
  }

  async getVendorServices(vendorId: number): Promise<(VendorService & { service: Service })[]> {
    const vendorServices = Array.from(this.vendorServices.values())
      .filter(vs => vs.vendorId === vendorId);
    
    return vendorServices.map(vs => ({
      ...vs,
      service: this.services.get(vs.serviceId)!,
    }));
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const commissionRate = "15.00";
    const commissionAmount = (parseFloat(insertBooking.totalAmount) * 0.15).toFixed(2);
    const vendorAmount = (parseFloat(insertBooking.totalAmount) * 0.85).toFixed(2);
    
    const booking: Booking = {
      ...insertBooking,
      id: this.currentBookingId++,
      status: "pending",
      commissionRate,
      commissionAmount,
      vendorAmount,
      paymentStatus: "pending",
      paymentReference: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.bookings.set(booking.id, booking);
    return booking;
  }

  async getBookingById(id: number): Promise<BookingWithDetails | undefined> {
    const booking = this.bookings.get(id);
    if (!booking) return undefined;
    
    const customer = this.users.get(booking.customerId);
    const vendor = this.vendors.get(booking.vendorId);
    const vendorUser = vendor ? this.users.get(vendor.userId) : undefined;
    const service = this.services.get(booking.serviceId);
    const review = Array.from(this.reviews.values()).find(r => r.bookingId === id);
    
    if (!customer || !vendor || !vendorUser || !service) return undefined;
    
    return {
      ...booking,
      customer,
      vendor: { ...vendor, user: vendorUser },
      service,
      review,
    };
  }

  async getBookingsByCustomer(customerId: number): Promise<BookingWithDetails[]> {
    const bookings = Array.from(this.bookings.values())
      .filter(b => b.customerId === customerId);
    
    const result: BookingWithDetails[] = [];
    for (const booking of bookings) {
      const details = await this.getBookingById(booking.id);
      if (details) result.push(details);
    }
    
    return result;
  }

  async getBookingsByVendor(vendorId: number): Promise<BookingWithDetails[]> {
    const bookings = Array.from(this.bookings.values())
      .filter(b => b.vendorId === vendorId);
    
    const result: BookingWithDetails[] = [];
    for (const booking of bookings) {
      const details = await this.getBookingById(booking.id);
      if (details) result.push(details);
    }
    
    return result;
  }

  async updateBookingStatus(id: number, status: string): Promise<Booking | undefined> {
    const booking = this.bookings.get(id);
    if (!booking) return undefined;
    
    const updatedBooking = { ...booking, status: status as any, updatedAt: new Date() };
    this.bookings.set(id, updatedBooking);
    return updatedBooking;
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const review: Review = {
      ...insertReview,
      id: this.currentReviewId++,
      createdAt: new Date(),
    };
    this.reviews.set(review.id, review);
    
    // Update vendor rating
    const vendorReviews = Array.from(this.reviews.values())
      .filter(r => r.vendorId === insertReview.vendorId);
    
    const totalRating = vendorReviews.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = (totalRating / vendorReviews.length).toFixed(2);
    
    const vendor = this.vendors.get(insertReview.vendorId);
    if (vendor) {
      vendor.rating = avgRating;
      vendor.totalReviews = vendorReviews.length;
      this.vendors.set(vendor.id, vendor);
    }
    
    return review;
  }

  async getReviewsByVendor(vendorId: number): Promise<Review[]> {
    return Array.from(this.reviews.values()).filter(r => r.vendorId === vendorId);
  }

  async getVendorStats(vendorId: number): Promise<VendorStats> {
    const bookings = Array.from(this.bookings.values())
      .filter(b => b.vendorId === vendorId);
    
    const completedBookings = bookings.filter(b => b.status === "completed");
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const monthlyBookings = completedBookings.filter(b => {
      const bookingDate = new Date(b.createdAt);
      return bookingDate.getMonth() === currentMonth && bookingDate.getFullYear() === currentYear;
    });
    
    const monthlyEarnings = monthlyBookings.reduce((sum, b) => sum + parseFloat(b.vendorAmount || "0"), 0);
    
    const vendor = this.vendors.get(vendorId);
    const rating = vendor ? parseFloat(vendor.rating) : 0;
    const completionRate = bookings.length > 0 ? (completedBookings.length / bookings.length) * 100 : 0;
    
    return {
      totalBookings: bookings.length,
      monthlyEarnings,
      rating,
      completionRate: Math.round(completionRate),
    };
  }

  async getCustomerStats(customerId: number): Promise<CustomerStats> {
    const bookings = Array.from(this.bookings.values())
      .filter(b => b.customerId === customerId);
    
    const totalSpent = bookings.reduce((sum, b) => sum + parseFloat(b.totalAmount), 0);
    const uniqueVendors = new Set(bookings.map(b => b.vendorId));
    
    return {
      totalBookings: bookings.length,
      totalSpent,
      favoriteVendors: uniqueVendors.size,
    };
  }

  async createNotification(userId: number, title: string, message: string, type: string): Promise<void> {
    const notification = {
      id: this.currentNotificationId++,
      userId,
      title,
      message,
      type,
      isRead: false,
      createdAt: new Date(),
    };
    this.notifications.set(notification.id, notification);
  }

  async getUserNotifications(userId: number): Promise<any[]> {
    return Array.from(this.notifications.values())
      .filter(n => n.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
}

export const storage = new MemStorage();
