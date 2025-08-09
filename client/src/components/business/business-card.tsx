import { Business } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";

interface BusinessCardProps {
  business: Business;
  onClick: () => void;
  userLocation: { latitude: number; longitude: number } | null;
}

export default function BusinessCard({ business, onClick, userLocation }: BusinessCardProps) {
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 3959; // Earth's radius in miles
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const deg2rad = (deg: number): number => {
    return deg * (Math.PI/180);
  };

  const distance = userLocation 
    ? calculateDistance(userLocation.latitude, userLocation.longitude, business.latitude, business.longitude)
    : null;

  const getStatusText = () => {
    const hours = business.hours ? JSON.parse(business.hours) : null;
    if (!hours) return "Hours not available";
    
    const now = new Date();
    const dayNames = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    const currentDay = dayNames[now.getDay()];
    const currentHour = hours[currentDay];
    
    if (currentHour === "closed") return "Closed today";
    if (currentHour === "24/7") return "Open 24/7";
    
    // Simple check for "Open until X PM" format
    if (currentHour && currentHour.includes('-')) {
      const [, closeTime] = currentHour.split('-');
      return `Open until ${closeTime}`;
    }
    
    return "Open";
  };

  return (
    <Card 
      className="p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors border-0 rounded-none"
      onClick={onClick}
      data-testid={`business-card-${business.id}`}
    >
      <div className="flex space-x-3">
        <img 
          src={business.imageUrl || "https://images.unsplash.com/photo-1554118811-1e0d58224f24?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"} 
          alt={`${business.name} interior`}
          className="w-16 h-16 rounded-lg object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1554118811-1e0d58224f24?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100";
          }}
        />
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-neutral-dark" data-testid={`text-business-name-${business.id}`}>
              {business.name}
            </h3>
            {distance && (
              <span className="text-xs text-neutral-medium" data-testid={`text-distance-${business.id}`}>
                {distance.toFixed(1)} mi
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mb-1">
            <p className="text-sm text-neutral-medium">{business.category}</p>
            <Badge variant="secondary" className="text-xs">
              {business.ownershipType}
            </Badge>
          </div>
          <div className="flex items-center mb-1">
            <div className="flex text-yellow-400 text-sm">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className="w-3 h-3 fill-current" />
              ))}
            </div>
            <span className="text-sm text-neutral-medium ml-2">4.8 (124 reviews)</span>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-xs text-neutral-medium">{business.address}</p>
            <span className="text-xs text-neutral-medium">{getStatusText()}</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
