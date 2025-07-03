import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { BookingData } from "@/pages/booking";

interface BookingFormProps {
  bookingData: BookingData;
  onBookingComplete: () => void;
}

export function BookingForm({ bookingData, onBookingComplete }: BookingFormProps) {
  const { token } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [serviceDate, setServiceDate] = useState("");
  const [serviceTime, setServiceTime] = useState("");
  const [notes, setNotes] = useState("");

  const createBookingMutation = useMutation({
    mutationFn: async (bookingRequest: any) => {
      const response = await apiRequest("POST", "/api/bookings", bookingRequest);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Booking Created",
        description: "Your booking has been submitted successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/bookings/my"] });
      onBookingComplete();
    },
    onError: (error) => {
      toast({
        title: "Booking Failed",
        description: "Failed to create booking. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const serviceDateTime = new Date(`${serviceDate} ${serviceTime}`);
    
    createBookingMutation.mutate({
      vendorId: bookingData.vendorId,
      serviceId: bookingData.serviceId,
      serviceAddress: bookingData.serviceAddress,
      serviceDate: serviceDateTime.toISOString(),
      totalAmount: bookingData.totalAmount?.toString(),
      notes,
    });
  };

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold">Booking Details</h3>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <Label htmlFor="serviceDate">Preferred Date</Label>
            <Input
              id="serviceDate"
              type="date"
              value={serviceDate}
              onChange={(e) => setServiceDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              required
            />
          </div>
          
          <div>
            <Label htmlFor="serviceTime">Preferred Time</Label>
            <Input
              id="serviceTime"
              type="time"
              value={serviceTime}
              onChange={(e) => setServiceTime(e.target.value)}
              required
            />
          </div>
        </div>

        <div>
          <Label htmlFor="notes">Special Instructions (Optional)</Label>
          <Textarea
            id="notes"
            placeholder="Any special requests or instructions for the service provider..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
          />
        </div>

        <div className="border-t pt-6">
          <div className="flex justify-between items-center mb-4">
            <span className="text-lg font-semibold">Total Amount:</span>
            <span className="text-2xl font-bold text-primary">₦{bookingData.totalAmount?.toLocaleString()}</span>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            Payment will be processed securely after the service is confirmed.
          </p>
        </div>

        <div className="flex gap-4">
          <Button type="submit" className="flex-1" disabled={createBookingMutation.isPending}>
            {createBookingMutation.isPending ? "Creating Booking..." : "Confirm Booking"}
          </Button>
        </div>
      </form>
    </div>
  );
}
