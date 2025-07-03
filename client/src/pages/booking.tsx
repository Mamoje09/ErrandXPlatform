import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { ServiceSelection } from "@/components/booking/service-selection";
import { VendorListing } from "@/components/booking/vendor-listing";
import { BookingForm } from "@/components/booking/booking-form";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";

export type BookingStep = "service" | "location" | "vendors" | "details" | "payment";

export interface BookingData {
  serviceId?: number;
  vendorId?: number;
  serviceAddress?: string;
  serviceDate?: Date;
  notes?: string;
  totalAmount?: number;
}

export default function Booking() {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState<BookingStep>("service");
  const [bookingData, setBookingData] = useState<BookingData>({});

  if (!user) {
    return (
      <div className="min-h-screen bg-light-bg flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">Please Sign In</h2>
            <p className="text-gray-600 mb-6">You need to be signed in to book a service</p>
            <Link href="/login">
              <button className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-blue-700">
                Sign In
              </button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const steps = [
    { key: "service", label: "Service" },
    { key: "location", label: "Location" },
    { key: "vendors", label: "Vendors" },
    { key: "details", label: "Details" },
    { key: "payment", label: "Payment" },
  ];

  const currentStepIndex = steps.findIndex(step => step.key === currentStep);

  const handleStepChange = (step: BookingStep) => {
    setCurrentStep(step);
  };

  const handleBookingDataChange = (data: Partial<BookingData>) => {
    setBookingData(prev => ({ ...prev, ...data }));
  };

  return (
    <div className="min-h-screen bg-light-bg py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link href="/">
            <button className="flex items-center text-gray-600 hover:text-gray-900 mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Book a Service</h1>
          <p className="text-gray-600 mt-2">Find and book the perfect service provider</p>
        </div>

        <Card className="mb-8">
          <CardContent className="p-6">
            {/* Progress Steps */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                {steps.map((step, index) => (
                  <div key={step.key} className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold mr-3 ${
                      index <= currentStepIndex 
                        ? "bg-primary text-white" 
                        : "bg-gray-300 text-gray-600"
                    }`}>
                      {index + 1}
                    </div>
                    <span className={`text-sm font-medium ${
                      index <= currentStepIndex 
                        ? "text-gray-900" 
                        : "text-gray-500"
                    }`}>
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-primary h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${((currentStepIndex + 1) / steps.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Step Content */}
            {currentStep === "service" && (
              <ServiceSelection
                onNext={(serviceId) => {
                  handleBookingDataChange({ serviceId });
                  handleStepChange("location");
                }}
              />
            )}

            {currentStep === "location" && (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold">Where do you need the service?</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Service Address</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        placeholder="Enter your address"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                        value={bookingData.serviceAddress || ""}
                        onChange={(e) => handleBookingDataChange({ serviceAddress: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Service Type</label>
                    <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent">
                      <option value="">Select service location</option>
                      <option value="home">At my location</option>
                      <option value="vendor">At vendor location</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end">
                  <button 
                    onClick={() => handleStepChange("vendors")}
                    disabled={!bookingData.serviceAddress}
                    className="bg-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
                  >
                    Find Vendors Nearby
                  </button>
                </div>
              </div>
            )}

            {currentStep === "vendors" && (
              <VendorListing
                serviceId={bookingData.serviceId}
                location={bookingData.serviceAddress}
                onSelectVendor={(vendorId, totalAmount) => {
                  handleBookingDataChange({ vendorId, totalAmount });
                  handleStepChange("details");
                }}
              />
            )}

            {currentStep === "details" && (
              <BookingForm
                bookingData={bookingData}
                onBookingComplete={() => {
                  // Handle booking completion
                  handleStepChange("payment");
                }}
              />
            )}

            {currentStep === "payment" && (
              <div className="text-center py-8">
                <h3 className="text-xl font-semibold mb-4">Booking Confirmed!</h3>
                <p className="text-gray-600 mb-6">Your booking has been submitted successfully.</p>
                <Link href="/dashboard/customer">
                  <button className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-blue-700">
                    Go to Dashboard
                  </button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
