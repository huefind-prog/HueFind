import { Business } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Plus, Minus, Crosshair } from "lucide-react";

interface SimpleMapProps {
  businesses: Business[];
  userLocation: { latitude: number; longitude: number } | null;
  onBusinessSelect: (business: Business) => void;
  isLoading: boolean;
}

export default function SimpleMap({ 
  businesses, 
  userLocation, 
  onBusinessSelect, 
  isLoading 
}: SimpleMapProps) {
  const handleOpenInMaps = (business: Business) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.address)}`;
    window.open(url, '_blank');
  };

  const handleGetDirections = () => {
    if (userLocation) {
      const url = `https://www.google.com/maps/dir/${userLocation.latitude},${userLocation.longitude}`;
      window.open(url, '_blank');
    }
  };

  if (isLoading) {
    return (
      <div className="relative w-full h-full bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
          <p className="text-sm text-gray-600">Loading businesses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-gradient-to-br from-blue-50 to-green-50" data-testid="interactive-map">
      {/* Map Header */}
      <div className="absolute top-4 left-4 right-4 z-10">
        <Card className="p-3 bg-white shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <MapPin className="text-primary mr-2" size={20} />
              <span className="font-semibold text-neutral-dark">Business Locations</span>
            </div>
            <Badge variant="secondary">
              {businesses.length} nearby
            </Badge>
          </div>
        </Card>
      </div>

      {/* Business Grid */}
      <div className="absolute top-20 left-4 right-4 bottom-4 overflow-y-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-2">
          {businesses.map((business, index) => (
            <Card 
              key={business.id} 
              className="p-4 bg-white shadow-lg hover:shadow-xl transition-shadow cursor-pointer transform hover:scale-105 transition-transform"
              onClick={() => onBusinessSelect(business)}
              data-testid={`business-card-${business.id}`}
            >
              <div className="flex items-start space-x-3">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold text-lg ${
                  index % 4 === 0 ? 'bg-primary' : 
                  index % 4 === 1 ? 'bg-secondary' : 
                  index % 4 === 2 ? 'bg-accent' :
                  'bg-purple-500'
                }`}>
                  {business.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-neutral-dark text-sm mb-1" data-testid={`text-business-name-${business.id}`}>
                    {business.name}
                  </h3>
                  <p className="text-xs text-neutral-medium mb-1">
                    {business.category} • {business.ownershipType}
                  </p>
                  <p className="text-xs text-neutral-medium mb-2 line-clamp-2">
                    {business.address}
                  </p>
                  <div className="flex space-x-1">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="text-xs px-2 py-1 h-auto"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenInMaps(business);
                      }}
                    >
                      View Map
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
        
        {businesses.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">No businesses found</h3>
              <p className="text-sm text-gray-500">Try adjusting your search or location</p>
            </div>
          </div>
        )}
      </div>

      {/* Map Controls */}
      <div className="absolute top-4 right-4 flex flex-col space-y-2 z-10">
        <Button
          variant="outline"
          size="sm"
          className="w-10 h-10 bg-white shadow-md hover:bg-gray-50"
          data-testid="button-zoom-in"
        >
          <Plus size={16} />
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="w-10 h-10 bg-white shadow-md hover:bg-gray-50"
          data-testid="button-zoom-out"
        >
          <Minus size={16} />
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="w-10 h-10 bg-white shadow-md hover:bg-gray-50"
          onClick={handleGetDirections}
          disabled={!userLocation}
          data-testid="button-center-user"
        >
          <Crosshair size={16} className="text-primary" />
        </Button>
      </div>

      {/* User Location Indicator */}
      {userLocation && (
        <div className="absolute bottom-4 left-4 z-10">
          <Card className="p-2 bg-blue-500 text-white">
            <div className="flex items-center text-xs">
              <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></div>
              <span>Your location detected</span>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}