import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Plus, History, Heart, Star, Calendar, MapPin } from "lucide-react";
import { CustomerStats } from "@/components/dashboard/customer-stats";
import type { BookingWithDetails, CustomerStats as CustomerStatsType } from "@shared/schema";

export default function CustomerDashboard() {
  const { user, token } = useAuth();

  const { data: stats } = useQuery<CustomerStatsType>({
    queryKey: ["/api/customers/me/stats"],
    queryFn: async () => {
      const response = await fetch("/api/customers/me/stats", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.json();
    },
    enabled: !!token,
  });

  const { data: bookings } = useQuery<BookingWithDetails[]>({
    queryKey: ["/api/bookings/my"],
    queryFn: async () => {
      const response = await fetch("/api/bookings/my", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.json();
    },
    enabled: !!token,
  });

  const currentBookings = bookings?.filter(b => 
    b.status === "pending" || b.status === "confirmed" || b.status === "in_progress"
  ) || [];

  const recentBookings = bookings?.filter(b => 
    b.status === "completed" || b.status === "cancelled"
  ).slice(0, 5) || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-700";
      case "confirmed": return "bg-blue-100 text-blue-700";
      case "in_progress": return "bg-green-100 text-green-700";
      case "completed": return "bg-green-100 text-green-700";
      case "cancelled": return "bg-red-100 text-red-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-light-bg py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.firstName}!</h1>
          <p className="text-gray-600 mt-2">Track your bookings and manage your services</p>
        </div>

        {/* Stats Cards */}
        {stats && <CustomerStats stats={stats} />}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Link href="/booking">
            <Card className="bg-primary text-white hover:bg-blue-700 transition-colors cursor-pointer">
              <CardContent className="p-6">
                <Plus className="h-8 w-8 mb-2" />
                <h3 className="text-lg font-semibold">Book New Service</h3>
                <p className="text-blue-100 text-sm mt-1">Find and book a service provider</p>
              </CardContent>
            </Card>
          </Link>
          
          <Card className="bg-white border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer">
            <CardContent className="p-6">
              <History className="h-8 w-8 mb-2 text-gray-400" />
              <h3 className="text-lg font-semibold text-gray-700">Service History</h3>
              <p className="text-gray-500 text-sm mt-1">View past bookings and reviews</p>
            </CardContent>
          </Card>
          
          <Card className="bg-white border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer">
            <CardContent className="p-6">
              <Heart className="h-8 w-8 mb-2 text-gray-400" />
              <h3 className="text-lg font-semibold text-gray-700">Favorite Vendors</h3>
              <p className="text-gray-500 text-sm mt-1">Quick access to trusted providers</p>
            </CardContent>
          </Card>
        </div>

        {/* Current Bookings */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Current Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            {currentBookings.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No active bookings</p>
                <Link href="/booking">
                  <Button className="mt-4">Book Your First Service</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {currentBookings.map((booking) => (
                  <div key={booking.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center mr-3">
                          <i className="fas fa-car text-white"></i>
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900">{booking.service.name}</h4>
                          <p className="text-sm text-gray-500">by {booking.vendor.businessName}</p>
                        </div>
                      </div>
                      <Badge className={getStatusColor(booking.status)}>
                        {booking.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                        <div>
                          <p className="text-gray-500">Date & Time</p>
                          <p className="font-medium">{new Date(booking.serviceDate).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                        <div>
                          <p className="text-gray-500">Location</p>
                          <p className="font-medium">{booking.serviceAddress}</p>
                        </div>
                      </div>
                      <div>
                        <p className="text-gray-500">Amount</p>
                        <p className="font-medium">₦{booking.totalAmount}</p>
                      </div>
                    </div>
                    <div className="mt-4 flex gap-3">
                      <Button className="bg-primary text-white hover:bg-blue-700">
                        Track Progress
                      </Button>
                      <Button variant="outline">
                        Contact Vendor
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Services */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Services</CardTitle>
          </CardHeader>
          <CardContent>
            {recentBookings.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No recent services</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentBookings.map((booking) => (
                  <div key={booking.id} className="flex items-center justify-between py-4 border-b border-gray-100 last:border-b-0">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mr-3">
                        <i className="fas fa-car text-gray-400"></i>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-gray-900">{booking.service.name}</h4>
                        <p className="text-sm text-gray-500">by {booking.vendor.businessName}</p>
                        <p className="text-xs text-gray-400">{new Date(booking.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">₦{booking.totalAmount}</p>
                        {booking.review && (
                          <div className="flex text-yellow-400 text-xs">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className={`h-3 w-3 ${i < booking.review!.rating ? 'fill-current' : ''}`} />
                            ))}
                          </div>
                        )}
                      </div>
                      <Button variant="outline" size="sm">
                        Book Again
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
