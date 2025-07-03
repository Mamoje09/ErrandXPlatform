// Temporary simple storage to get app running
export class SimpleStorage {
  private users: any[] = [];
  private vendors: any[] = [];
  private services: any[] = [
    {
      id: 1,
      name: "Car Detailing",
      description: "Professional car cleaning and detailing services",
      category: "automotive",
      isActive: true,
      createdAt: new Date()
    }
  ];
  private bookings: any[] = [];
  private currentId = 1;

  async getUserByEmail(email: string) {
    return this.users.find(u => u.email === email);
  }

  async createUser(userData: any) {
    const user = {
      ...userData,
      id: this.currentId++,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.users.push(user);
    return user;
  }

  async authenticateUser(email: string, password: string) {
    const user = await this.getUserByEmail(email);
    if (!user) return null;
    
    // Simple password check (in real app, use bcrypt)
    return user.password === password ? user : null;
  }

  async createVendor(vendorData: any) {
    const vendor = {
      ...vendorData,
      id: this.currentId++,
      rating: "0.00",
      totalReviews: 0,
      completedJobs: 0,
      isVerified: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.vendors.push(vendor);
    return vendor;
  }

  async getVendorByUserId(userId: number) {
    return this.vendors.find(v => v.userId === userId);
  }

  async getVendorsNearLocation(location: string, radius: number) {
    return this.vendors.map(vendor => ({
      ...vendor,
      user: this.users.find(u => u.id === vendor.userId),
      services: [{
        id: 1,
        serviceId: 1,
        vendorId: vendor.id,
        basePrice: "8000",
        service: this.services[0]
      }]
    }));
  }

  async getAllServices() {
    return this.services;
  }

  async createBooking(bookingData: any) {
    const booking = {
      ...bookingData,
      id: this.currentId++,
      status: "pending",
      paymentStatus: "pending",
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.bookings.push(booking);
    return booking;
  }

  async getBookingsByCustomer(customerId: number) {
    return this.bookings
      .filter(b => b.customerId === customerId)
      .map(booking => ({
        ...booking,
        customer: this.users.find(u => u.id === booking.customerId),
        vendor: { 
          ...this.vendors.find(v => v.id === booking.vendorId),
          user: this.users.find(u => u.id === booking.vendorId)
        },
        service: this.services.find(s => s.id === booking.serviceId)
      }));
  }

  async getBookingsByVendor(vendorId: number) {
    return this.bookings
      .filter(b => b.vendorId === vendorId)
      .map(booking => ({
        ...booking,
        customer: this.users.find(u => u.id === booking.customerId),
        vendor: { 
          ...this.vendors.find(v => v.id === booking.vendorId),
          user: this.users.find(u => u.id === booking.vendorId)
        },
        service: this.services.find(s => s.id === booking.serviceId)
      }));
  }

  async getVendorStats(vendorId: number) {
    const vendorBookings = this.bookings.filter(b => b.vendorId === vendorId);
    return {
      totalBookings: vendorBookings.length,
      monthlyEarnings: vendorBookings.reduce((sum, b) => sum + (parseFloat(b.totalAmount) || 0), 0),
      rating: 4.5,
      completionRate: 95
    };
  }

  async getCustomerStats(customerId: number) {
    const customerBookings = this.bookings.filter(b => b.customerId === customerId);
    return {
      totalBookings: customerBookings.length,
      totalSpent: customerBookings.reduce((sum, b) => sum + (parseFloat(b.totalAmount) || 0), 0),
      favoriteVendors: new Set(customerBookings.map(b => b.vendorId)).size
    };
  }

  async createNotification() {
    // Simple notification placeholder
  }

  async getUserNotifications() {
    return [];
  }
}

export const storage = new SimpleStorage();