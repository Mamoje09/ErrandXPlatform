import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin, User } from "lucide-react";
import type { VendorWithServices } from "@shared/schema";

interface VendorListingProps {
  serviceId?: number;
  location?: string;
  onSelectVendor: (vendorId: number, totalAmount: number) => void;
}

export function VendorListing({ serviceId, location, onSelectVendor }: VendorListingProps) {
  const { data: vendors = [], isLoading } = useQuery<VendorWithServices[]>({
    queryKey: ["/api/vendors/nearby", location],
    queryFn: async () => {
      const response = await fetch(`/api/vendors/nearby?location=${location}&radius=10`);
      return response.json();
    },
    enabled: !!location,
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h3 className="text-xl font-semibold">Finding Vendors Near You...</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(2)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <div className="w-16 h-16 bg-gray-200 rounded-full mr-4" />
                    <div className="space-y-2">
                      <div className="w-32 h-4 bg-gray-200 rounded" />
                      <div className="w-24 h-3 bg-gray-200 rounded" />
                    </div>
                  </div>
                  <div className="w-16 h-8 bg-gray-200 rounded" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (vendors.length === 0) {
    return (
      <div className="text-center py-8">
        <h3 className="text-xl font-semibold mb-4">No vendors found in your area</h3>
        <p className="text-gray-600">Try expanding your search radius or check back later.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold">Available Vendors Near You</h3>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {vendors.map((vendor) => {
          const relevantService = vendor.services.find(s => s.serviceId === serviceId);
          const basePrice = relevantService?.basePrice || "8000";
          
          return (
            <Card key={vendor.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mr-4">
                      <User className="h-8 w-8 text-gray-400" />
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900">{vendor.businessName}</h4>
                      <div className="flex items-center mb-1">
                        <div className="flex text-yellow-400 text-sm">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`h-4 w-4 ${i < Math.floor(parseFloat(vendor.rating)) ? 'fill-current' : ''}`} />
                          ))}
                        </div>
                        <span className="text-sm text-gray-600 ml-2">{vendor.rating} ({vendor.totalReviews} reviews)</span>
                      </div>
                      <p className="text-sm text-gray-500">
                        <MapPin className="h-4 w-4 inline mr-1" />
                        {vendor.location || "Lagos"}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-bold text-primary">₦{basePrice}</span>
                    <p className="text-sm text-gray-500">Starting price</p>
                  </div>
                </div>
                
                <div className="mb-4">
                  <p className="text-gray-600 text-sm mb-2">Services:</p>
                  <div className="flex flex-wrap gap-2">
                    {vendor.services.map((service) => (
                      <Badge key={service.id} variant="secondary" className="text-xs">
                        {service.service.name}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <div className="mb-4">
                  <p className="text-gray-600 text-sm mb-2">Availability:</p>
                  <p className="text-green-600 text-sm font-medium">Available today</p>
                </div>
                
                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1">
                    View Profile
                  </Button>
                  <Button 
                    className="flex-1 bg-primary text-white hover:bg-blue-700"
                    onClick={() => onSelectVendor(vendor.id, parseFloat(basePrice))}
                  >
                    Book Now
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
