import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Business } from "@shared/schema";
import { MapPin, X, Eye, Navigation } from "lucide-react";

interface ProximityNotificationProps {
  business: Business;
  onDismiss: () => void;
  onViewBusiness: () => void;
}

export default function ProximityNotification({ 
  business, 
  onDismiss, 
  onViewBusiness 
}: ProximityNotificationProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Animate in
    const timeout = setTimeout(() => setIsVisible(true), 100);
    
    // Auto dismiss after 5 seconds
    const dismissTimeout = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onDismiss, 300);
    }, 5000);

    return () => {
      clearTimeout(timeout);
      clearTimeout(dismissTimeout);
    };
  }, [onDismiss]);

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(onDismiss, 300);
  };

  const handleGetDirections = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(business.address)}`;
    window.open(url, '_blank');
    handleDismiss();
  };

  return (
    <Card 
      className={`fixed top-20 right-4 w-80 bg-white shadow-xl border border-gray-200 z-40 transform transition-transform duration-300 ease-in-out ${
        isVisible ? 'translate-x-0' : 'translate-x-full'
      }`}
      data-testid={`proximity-notification-${business.id}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <div className="w-10 h-10 bg-secondary rounded-lg flex items-center justify-center flex-shrink-0">
            <MapPin className="text-white" size={16} />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <h4 className="font-semibold text-neutral-dark">Nearby Business</h4>
              <Button 
                variant="ghost" 
                size="sm"
                className="text-neutral-medium hover:text-neutral-dark p-0"
                onClick={handleDismiss}
                data-testid={`button-dismiss-notification-${business.id}`}
              >
                <X size={14} />
              </Button>
            </div>
            <p className="text-sm text-neutral-medium mb-2" data-testid={`text-notification-message-${business.id}`}>
              You're near {business.name}! Check out their {business.category.toLowerCase()} services.
            </p>
            <div className="flex space-x-2">
              <Button 
                variant="ghost" 
                size="sm"
                className="text-primary font-medium text-xs p-0 h-auto"
                onClick={onViewBusiness}
                data-testid={`button-view-business-${business.id}`}
              >
                <Eye size={12} className="mr-1" />
                View Details
              </Button>
              <Button 
                variant="ghost" 
                size="sm"
                className="text-neutral-medium font-medium text-xs p-0 h-auto"
                onClick={handleGetDirections}
                data-testid={`button-get-directions-${business.id}`}
              >
                <Navigation size={12} className="mr-1" />
                Get Directions
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
