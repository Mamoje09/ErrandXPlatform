import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "../simple-storage";
import { 
  insertUserSchema, insertVendorSchema, insertBookingSchema, insertReviewSchema, 
  loginSchema, insertVendorServiceSchema 
} from "@shared/schema";
import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

interface AuthRequest extends Request {
  user?: any;
}

// Auth middleware
const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.status(403).json({ message: 'Invalid token' });
    req.user = user;
    next();
  });
};

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Authentication routes
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }
      
      const user = await storage.createUser(userData);
      const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET);
      
      res.json({ 
        user: { ...user, password: undefined }, 
        token 
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid signup data" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const loginData = loginSchema.parse(req.body);
      
      const user = await storage.authenticateUser(loginData.email, loginData.password);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET);
      
      res.json({ 
        user: { ...user, password: undefined }, 
        token 
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid login data" });
    }
  });

  app.get("/api/auth/me", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const user = await storage.getUserByEmail(req.user.email);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json({ ...user, password: undefined });
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // Vendor routes
  app.post("/api/vendors", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const vendorData = insertVendorSchema.parse(req.body);
      const vendorWithUserId = { ...vendorData, userId: req.user.userId };
      
      const vendor = await storage.createVendor(vendorWithUserId);
      res.json(vendor);
    } catch (error) {
      res.status(400).json({ message: "Invalid vendor data" });
    }
  });

  app.get("/api/vendors/nearby", async (req, res) => {
    try {
      const { location, radius = 10 } = req.query;
      
      if (!location) {
        return res.status(400).json({ message: "Location is required" });
      }
      
      const vendors = await storage.getVendorsNearLocation(location as string, Number(radius));
      res.json(vendors);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/vendors/me", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const vendor = await storage.getVendorByUserId(req.user.userId);
      if (!vendor) {
        return res.status(404).json({ message: "Vendor profile not found" });
      }
      
      res.json(vendor);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/vendors/:id/stats", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const vendorId = parseInt(req.params.id);
      const stats = await storage.getVendorStats(vendorId);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // Service routes
  app.get("/api/services", async (req, res) => {
    try {
      const services = await storage.getAllServices();
      res.json(services);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/services/category/:category", async (req, res) => {
    try {
      const services = await storage.getServicesByCategory(req.params.category);
      res.json(services);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/vendor-services", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const vendorServiceData = insertVendorServiceSchema.parse(req.body);
      const vendorService = await storage.createVendorService(vendorServiceData);
      res.json(vendorService);
    } catch (error) {
      res.status(400).json({ message: "Invalid vendor service data" });
    }
  });

  app.get("/api/vendors/:id/services", async (req, res) => {
    try {
      const vendorId = parseInt(req.params.id);
      const services = await storage.getVendorServices(vendorId);
      res.json(services);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // Booking routes
  app.post("/api/bookings", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const bookingData = insertBookingSchema.parse(req.body);
      bookingData.customerId = req.user.userId;
      
      const booking = await storage.createBooking(bookingData);
      
      // Create notification for vendor
      await storage.createNotification(
        booking.vendorId,
        "New Booking Request",
        "You have received a new booking request",
        "booking"
      );
      
      res.json(booking);
    } catch (error) {
      res.status(400).json({ message: "Invalid booking data" });
    }
  });

  app.get("/api/bookings/my", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const bookings = await storage.getBookingsByCustomer(req.user.userId);
      res.json(bookings);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/bookings/vendor/:vendorId", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const vendorId = parseInt(req.params.vendorId);
      const bookings = await storage.getBookingsByVendor(vendorId);
      res.json(bookings);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.put("/api/bookings/:id/status", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const bookingId = parseInt(req.params.id);
      const { status } = req.body;
      
      const booking = await storage.updateBookingStatus(bookingId, status);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }
      
      res.json(booking);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/bookings/:id", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const bookingId = parseInt(req.params.id);
      const booking = await storage.getBookingById(bookingId);
      
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }
      
      res.json(booking);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // Review routes
  app.post("/api/reviews", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const reviewData = insertReviewSchema.parse(req.body);
      reviewData.customerId = req.user.userId;
      
      const review = await storage.createReview(reviewData);
      
      // Create notification for vendor
      await storage.createNotification(
        reviewData.vendorId,
        "New Review Received",
        "You have received a new review",
        "review"
      );
      
      res.json(review);
    } catch (error) {
      res.status(400).json({ message: "Invalid review data" });
    }
  });

  app.get("/api/reviews/vendor/:vendorId", async (req, res) => {
    try {
      const vendorId = parseInt(req.params.vendorId);
      const reviews = await storage.getReviewsByVendor(vendorId);
      res.json(reviews);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // Customer stats
  app.get("/api/customers/me/stats", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const stats = await storage.getCustomerStats(req.user.userId);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // Notification routes
  app.get("/api/notifications", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const notifications = await storage.getUserNotifications(req.user.userId);
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
