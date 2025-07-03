import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Car } from "lucide-react";
import type { Service } from "@shared/schema";

interface ServiceSelectionProps {
  onNext: (serviceId: number) => void;
}

export function ServiceSelection({ onNext }: ServiceSelectionProps) {
  const { data: services = [] } = useQuery<Service[]>({
    queryKey: ["/api/services"],
  });

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold">Select a Service</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {services.map((service) => (
          <Card 
            key={service.id}
            className="cursor-pointer hover:shadow-lg transition-shadow border-2 hover:border-primary"
            onClick={() => onNext(service.id)}
          >
            <CardContent className="p-6">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mr-4">
                  <Car className="text-white" />
                </div>
                <h4 className="text-lg font-semibold">{service.name}</h4>
              </div>
              <p className="text-gray-600 mb-4">{service.description}</p>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Category: {service.category}</span>
                <span className="text-primary font-medium">Select →</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
