import { Business } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Plus, Minus, Crosshair, Navigation } from "lucide-react";

interface HybridMapProps {
  businesses: Business[];
  userLocation: { latitude: number; longitude: number } | null;
  onBusinessSelect: (business: Business) => void;
  isLoading: boolean;
}

export default function HybridMap({ 
  businesses, 
  userLocation, 
  onBusinessSelect, 
  isLoading 
}: HybridMapProps) {
  
  const handleOpenInMaps = (business: Business) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.address)}`;
    window.open(url, '_blank');
  };

  const handleGetDirections = (business: Business) => {
    if (userLocation) {
      const url = `https://www.google.com/maps/dir/${userLocation.latitude},${userLocation.longitude}/${business.latitude},${business.longitude}`;
      window.open(url, '_blank');
    } else {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${business.latitude},${business.longitude}`;
      window.open(url, '_blank');
    }
  };

  const getDistanceFromUser = (business: Business): string => {
    if (!userLocation) return "";
    
    const R = 3959; // Earth's radius in miles
    const dLat = (business.latitude - userLocation.latitude) * Math.PI / 180;
    const dLon = (business.longitude - userLocation.longitude) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(userLocation.latitude * Math.PI / 180) * Math.cos(business.latitude * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;
    
    return distance < 1 ? `${(distance * 5280).toFixed(0)} ft` : `${distance.toFixed(1)} mi`;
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
              <span className="font-semibold text-neutral-dark">Interactive Map View</span>
            </div>
            <Badge variant="secondary">
              {businesses.length} nearby
            </Badge>
          </div>
        </Card>
      </div>

      {/* Business Markers Grid */}
      <div className="absolute top-20 left-4 right-4 bottom-4 overflow-y-auto">
        <div className="relative h-full">
          {/* Simulated map background with businesses positioned */}
          <div className="relative w-full h-full min-h-[500px] bg-gradient-to-br from-green-100 to-blue-100 rounded-lg overflow-hidden">
            
            {/* Grid pattern to simulate map */}
            <div className="absolute inset-0 opacity-10">
              <div className="grid grid-cols-8 grid-rows-8 h-full">
                {Array.from({ length: 64 }).map((_, i) => (
                  <div key={i} className="border border-gray-300"></div>
                ))}
              </div>
            </div>

            {/* User location marker */}
            {userLocation && (
              <div 
                className="absolute transform -translate-x-1/2 -translate-y-1/2 z-20"
                style={{ 
                  left: '50%', 
                  top: '50%'
                }}
              >
                <div className="relative">
                  <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg animate-pulse"></div>
                  <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs bg-blue-500 text-white px-2 py-1 rounded whitespace-nowrap">
                    You are here
                  </div>
                </div>
              </div>
            )}

            {/* Business markers positioned around the map */}
            {businesses.map((business, index) => {
              // Calculate position based on distance from user or distribute around map
              const positions = [
                { left: '25%', top: '30%' },
                { left: '70%', top: '25%' },
                { left: '80%', top: '60%' },
                { left: '30%', top: '70%' },
                { left: '60%', top: '40%' },
              ];
              const position = positions[index % positions.length];
              
              return (
                <div 
                  key={business.id}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 z-10"
                  style={{ 
                    left: position.left, 
                    top: position.top
                  }}
                >
                  <div className="relative group">
                    <div 
                      className={`w-8 h-8 rounded-full border-4 border-white shadow-lg cursor-pointer hover:scale-110 transition-transform ${
                        index % 4 === 0 ? 'bg-primary' : 
                        index % 4 === 1 ? 'bg-secondary' : 
                        index % 4 === 2 ? 'bg-accent' :
                        'bg-purple-500'
                      } flex items-center justify-center`}
                      onClick={() => onBusinessSelect(business)}
                      data-testid={`business-marker-${business.id}`}
                    >
                      <span className="text-white text-xs font-bold">
                        {business.name.charAt(0)}
                      </span>
                    </div>
                    
                    {/* Popup on hover */}
                    <Card className="absolute bottom-10 left-1/2 transform -translate-x-1/2 bg-white shadow-lg p-3 min-w-[200px] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      <h3 className="font-semibold text-sm mb-1">{business.name}</h3>
                      <p className="text-xs text-gray-600 mb-2">{business.category} • {business.ownershipType}</p>
                      <p className="text-xs text-gray-500 mb-2">{business.address}</p>
                      {userLocation && (
                        <p className="text-xs text-primary font-semibold">
                          {getDistanceFromUser(business)} away
                        </p>
                      )}
                      <div className="flex space-x-1 mt-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="text-xs px-2 py-1 h-auto pointer-events-auto"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenInMaps(business);
                          }}
                        >
                          <MapPin size={12} className="mr-1" />
                          View
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="text-xs px-2 py-1 h-auto pointer-events-auto"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleGetDirections(business);
                          }}
                        >
                          <Navigation size={12} className="mr-1" />
                          Go
                        </Button>
                      </div>
                    </Card>
                  </div>
                </div>
              );
            })}
          </div>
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