import { useEffect, useRef, useState } from "react";
import { Business } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Plus, Minus, Crosshair, Navigation } from "lucide-react";

// Extend Window interface for Google Maps
declare global {
  interface Window {
    google: typeof google;
  }
}

interface GoogleMapProps {
  businesses: Business[];
  userLocation: { latitude: number; longitude: number } | null;
  onBusinessSelect: (business: Business) => void;
  isLoading: boolean;
}

export default function GoogleMap({ 
  businesses, 
  userLocation, 
  onBusinessSelect, 
  isLoading 
}: GoogleMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    if (!mapRef.current) return;

    const initializeMap = async () => {
      try {
        // Check if Google Maps is available
        if (typeof window.google === 'undefined' || !window.google.maps) {
          // Load Google Maps script
          await loadGoogleMapsScript();
        }

        // Clear existing markers
        markersRef.current.forEach(marker => marker.setMap(null));
        markersRef.current = [];

        const defaultCenter = userLocation 
          ? { lat: userLocation.latitude, lng: userLocation.longitude }
          : { lat: 40.7589, lng: -73.9851 }; // NYC default

        const map = new google.maps.Map(mapRef.current!, {
          zoom: 13,
          center: defaultCenter,
          styles: [
            {
              featureType: "poi.business",
              stylers: [{ visibility: "off" }]
            }
          ]
        });

        mapInstanceRef.current = map;

        // Add user location marker
        if (userLocation) {
          new google.maps.Marker({
            position: { lat: userLocation.latitude, lng: userLocation.longitude },
            map: map,
            title: "Your Location",
            icon: {
              url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="10" cy="10" r="8" fill="#3B82F6" stroke="white" stroke-width="2"/>
                  <circle cx="10" cy="10" r="3" fill="white"/>
                </svg>
              `),
              scaledSize: new google.maps.Size(20, 20),
              anchor: new google.maps.Point(10, 10)
            }
          });
        }

        // Add business markers
        businesses.forEach((business) => {
          const marker = new google.maps.Marker({
            position: { lat: business.latitude, lng: business.longitude },
            map: map,
            title: business.name,
            icon: {
              url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="16" cy="16" r="14" fill="${getMarkerColor(business.category)}" stroke="white" stroke-width="4"/>
                  <text x="16" y="20" text-anchor="middle" fill="white" font-family="Arial" font-size="12" font-weight="bold">${business.name.charAt(0)}</text>
                </svg>
              `),
              scaledSize: new google.maps.Size(32, 32),
              anchor: new google.maps.Point(16, 16)
            }
          });

          const infoWindow = new google.maps.InfoWindow({
            content: `
              <div class="p-3 max-w-xs">
                <h3 class="font-semibold text-lg mb-2">${business.name}</h3>
                <p class="text-sm text-gray-600 mb-1">${business.category} • ${business.ownershipType}</p>
                <p class="text-xs text-gray-500 mb-3">${business.address}</p>
                <div class="flex space-x-2">
                  <button onclick="window.parent.postMessage({type: 'selectBusiness', businessId: '${business.id}'}, '*')" 
                          class="px-3 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600">
                    View Details
                  </button>
                  <button onclick="window.open('https://www.google.com/maps/dir/?api=1&destination=${business.latitude},${business.longitude}', '_blank')" 
                          class="px-3 py-1 bg-green-500 text-white text-xs rounded hover:bg-green-600">
                    Directions
                  </button>
                </div>
              </div>
            `
          });

          marker.addListener('click', () => {
            infoWindow.open(map, marker);
            onBusinessSelect(business);
          });

          markersRef.current.push(marker);
        });

        setMapError(false);
      } catch (error) {
        console.error('Failed to load Google Maps:', error);
        setMapError(true);
      }
    };

    initializeMap();
  }, [businesses, userLocation, onBusinessSelect]);

  const loadGoogleMapsScript = (): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (typeof window.google !== 'undefined' && window.google.maps) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'demo';
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load Google Maps script'));
      document.head.appendChild(script);
    });
  };

  const getMarkerColor = (category: string): string => {
    const colorMap: Record<string, string> = {
      'Coffee Shop': '#8B4513',
      'Restaurant': '#FF6B35', 
      'Fashion': '#9B59B6',
      'Barbershop': '#34495E',
      'Grocery': '#27AE60',
    };
    return colorMap[category] || '#3498DB';
  };

  const handleZoomIn = () => {
    if (mapInstanceRef.current) {
      const currentZoom = mapInstanceRef.current.getZoom() || 13;
      mapInstanceRef.current.setZoom(currentZoom + 1);
    }
  };

  const handleZoomOut = () => {
    if (mapInstanceRef.current) {
      const currentZoom = mapInstanceRef.current.getZoom() || 13;
      mapInstanceRef.current.setZoom(Math.max(currentZoom - 1, 1));
    }
  };

  const handleCenterOnUser = () => {
    if (mapInstanceRef.current && userLocation) {
      mapInstanceRef.current.setCenter({ 
        lat: userLocation.latitude, 
        lng: userLocation.longitude 
      });
      mapInstanceRef.current.setZoom(15);
    }
  };

  if (isLoading) {
    return (
      <div className="relative w-full h-full bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
          <p className="text-sm text-gray-600">Loading map...</p>
        </div>
      </div>
    );
  }

  if (mapError) {
    return (
      <div className="relative w-full h-full bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center">
        <div className="text-center p-6">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <MapPin className="w-8 h-8 text-gray-500" />
          </div>
          <h3 className="text-lg font-semibold text-gray-600 mb-2">Google Maps unavailable</h3>
          <p className="text-sm text-gray-500 mb-4">
            Google Maps API key required. Using fallback view for now.
          </p>
          <div className="grid grid-cols-1 gap-3 max-w-md">
            {businesses.slice(0, 3).map((business, index) => (
              <Card 
                key={business.id}
                className="p-3 cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => onBusinessSelect(business)}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold ${
                    index % 3 === 0 ? 'bg-primary' : 
                    index % 3 === 1 ? 'bg-secondary' : 'bg-accent'
                  }`}>
                    {business.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-sm">{business.name}</h4>
                    <p className="text-xs text-gray-600">{business.category}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full" data-testid="google-map">
      {/* Map Header */}
      <div className="absolute top-4 left-4 right-16 z-10">
        <Card className="p-3 bg-white shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <MapPin className="text-primary mr-2" size={20} />
              <span className="font-semibold text-neutral-dark">Google Maps</span>
            </div>
            <Badge variant="secondary">
              {businesses.length} nearby
            </Badge>
          </div>
        </Card>
      </div>

      {/* Google Maps Container */}
      <div ref={mapRef} className="w-full h-full" />

      {/* Map Controls */}
      <div className="absolute top-4 right-4 flex flex-col space-y-2 z-10">
        <Button
          variant="outline"
          size="sm"
          className="w-10 h-10 bg-white shadow-md hover:bg-gray-50"
          onClick={handleZoomIn}
          data-testid="button-zoom-in"
        >
          <Plus size={16} />
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="w-10 h-10 bg-white shadow-md hover:bg-gray-50"
          onClick={handleZoomOut}
          data-testid="button-zoom-out"
        >
          <Minus size={16} />
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="w-10 h-10 bg-white shadow-md hover:bg-gray-50"
          onClick={handleCenterOnUser}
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

// Add this to handle messages from the map info windows
if (typeof window !== 'undefined') {
  window.addEventListener('message', (event) => {
    if (event.data.type === 'selectBusiness') {
      // This will be handled by the parent component
      console.log('Business selected from map:', event.data.businessId);
    }
  });
}