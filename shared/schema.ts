import { pgTable, text, serial, integer, boolean, timestamp, decimal, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  phone: text("phone"),
  userType: text("user_type").notNull().$type<"customer" | "vendor">(),
  profileImage: text("profile_image"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const vendors = pgTable("vendors", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  businessName: text("business_name").notNull(),
  businessDescription: text("business_description"),
  serviceRadius: integer("service_radius").default(5), // in kilometers
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
  totalReviews: integer("total_reviews").default(0),
  completedJobs: integer("completed_jobs").default(0),
  isVerified: boolean("is_verified").default(false),
  bankAccount: text("bank_account"),
  location: text("location"), // Will store address or coordinates
  workingHours: jsonb("working_hours"), // Store schedule as JSON
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const vendorServices = pgTable("vendor_services", {
  id: serial("id").primaryKey(),
  vendorId: integer("vendor_id").notNull().references(() => vendors.id),
  serviceId: integer("service_id").notNull().references(() => services.id),
  basePrice: decimal("base_price", { precision: 10, scale: 2 }).notNull(),
  priceDescription: text("price_description"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").notNull().references(() => users.id),
  vendorId: integer("vendor_id").notNull().references(() => vendors.id),
  serviceId: integer("service_id").notNull().references(() => services.id),
  serviceAddress: text("service_address").notNull(),
  serviceDate: timestamp("service_date").notNull(),
  status: text("status").notNull().$type<"pending" | "confirmed" | "in_progress" | "completed" | "cancelled">(),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  commissionRate: decimal("commission_rate", { precision: 5, scale: 2 }).default("15.00"),
  commissionAmount: decimal("commission_amount", { precision: 10, scale: 2 }),
  vendorAmount: decimal("vendor_amount", { precision: 10, scale: 2 }),
  paymentStatus: text("payment_status").notNull().$type<"pending" | "paid" | "failed" | "refunded">(),
  paymentReference: text("payment_reference"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  bookingId: integer("booking_id").notNull().references(() => bookings.id),
  customerId: integer("customer_id").notNull().references(() => users.id),
  vendorId: integer("vendor_id").notNull().references(() => vendors.id),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type").notNull().$type<"booking" | "payment" | "review" | "system">(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  password: true,
  firstName: true,
  lastName: true,
  phone: true,
  userType: true,
});

export const insertVendorSchema = createInsertSchema(vendors).pick({
  businessName: true,
  businessDescription: true,
  serviceRadius: true,
  location: true,
  workingHours: true,
});

export const insertServiceSchema = createInsertSchema(services).pick({
  name: true,
  description: true,
  category: true,
});

export const insertVendorServiceSchema = createInsertSchema(vendorServices).pick({
  vendorId: true,
  serviceId: true,
  basePrice: true,
  priceDescription: true,
});

export const insertBookingSchema = createInsertSchema(bookings).pick({
  customerId: true,
  vendorId: true,
  serviceId: true,
  serviceAddress: true,
  serviceDate: true,
  totalAmount: true,
  notes: true,
});

export const insertReviewSchema = createInsertSchema(reviews).pick({
  bookingId: true,
  customerId: true,
  vendorId: true,
  rating: true,
  comment: true,
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

// Types
export type User = typeof users.$inferSelect;
export type Vendor = typeof vendors.$inferSelect;
export type Service = typeof services.$inferSelect;
export type VendorService = typeof vendorServices.$inferSelect;
export type Booking = typeof bookings.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type Notification = typeof notifications.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertVendor = z.infer<typeof insertVendorSchema>;
export type InsertService = z.infer<typeof insertServiceSchema>;
export type InsertVendorService = z.infer<typeof insertVendorServiceSchema>;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type LoginData = z.infer<typeof loginSchema>;

// Extended types for API responses
export type VendorWithServices = Vendor & {
  user: User;
  services: (VendorService & { service: Service })[];
};

export type BookingWithDetails = Booking & {
  customer: User;
  vendor: Vendor & { user: User };
  service: Service;
  review?: Review;
};

export type VendorStats = {
  totalBookings: number;
  monthlyEarnings: number;
  rating: number;
  completionRate: number;
};

export type CustomerStats = {
  totalBookings: number;
  totalSpent: number;
  favoriteVendors: number;
};
