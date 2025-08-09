import { useEffect, useRef, useState } from "react";
import { Business } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Plus, Minus, Crosshair } from "lucide-react";

interface InteractiveMapProps {
  businesses: Business[];
  userLocation: { latitude: number; longitude: number } | null;
  onBusinessSelect: (business: Business) => void;
  isLoading: boolean;
}

export default function InteractiveMap({ 
  businesses, 
  userLocation, 
  onBusinessSelect, 
  isLoading 
}: InteractiveMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [mapError, setMapError] = useState(false);
  const containerIdRef = useRef(`map-container-${Date.now()}-${Math.random()}`);

  useEffect(() => {
    if (!mapRef.current) return;

    // Initialize Leaflet map
    const initMap = async () => {
      const L = (await import('leaflet')).default;
      
      // Fix default marker icons
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
      });

      // Cleanup existing map instance
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      // Clear the container
      if (mapRef.current) {
        mapRef.current.innerHTML = '';
      }

      if (!mapRef.current) return;
      
      try {
        // Set unique ID to prevent container reuse
        if (mapRef.current) {
          mapRef.current.id = containerIdRef.current;
        }
        
        const map = L.map(mapRef.current).setView([40.7589, -73.9851], 13);
        setMapError(false);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
      }).addTo(map);

      mapInstanceRef.current = map;

      // Add user location marker if available
      if (userLocation) {
        const userIcon = L.divIcon({
          className: 'user-location-marker',
          html: '<div class="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg animate-pulse"></div>',
          iconSize: [16, 16],
          iconAnchor: [8, 8],
        });

        L.marker([userLocation.latitude, userLocation.longitude], { icon: userIcon }).addTo(map);
        map.setView([userLocation.latitude, userLocation.longitude], 14);
      }

      // Add business markers
      businesses.forEach((business) => {
        const markerIcon = L.divIcon({
          className: 'business-marker',
          html: `<div class="w-8 h-8 rounded-full border-4 border-white shadow-lg cursor-pointer hover:scale-110 transition-transform ${getMarkerColor(business.category)} flex items-center justify-center">
            ${getMarkerIcon(business.category)}
          </div>`,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });

        const marker = L.marker([business.latitude, business.longitude], { icon: markerIcon })
          .addTo(map)
          .on('click', () => onBusinessSelect(business));

        marker.bindPopup(`
          <div class="p-2">
            <h3 class="font-semibold">${business.name}</h3>
            <p class="text-sm text-gray-600">${business.category} • ${business.ownershipType}</p>
            <p class="text-xs text-gray-500">${business.address}</p>
          </div>
        `);
      });
      } catch (error) {
        console.error('Map initialization error:', error);
        setMapError(true);
      }
    };

    initMap();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [businesses, userLocation, onBusinessSelect]);

  const getMarkerColor = (category: string) => {
    const colorMap: Record<string, string> = {
      'Coffee Shop': 'bg-secondary',
      'Restaurant': 'bg-accent',
      'Fashion': 'bg-primary',
      'Barbershop': 'bg-secondary',
      'Grocery': 'bg-primary',
    };
    return colorMap[category] || 'bg-primary';
  };

  const getMarkerIcon = (category: string) => {
    const iconMap: Record<string, string> = {
      'Coffee Shop': '<i class="fas fa-coffee text-white text-xs"></i>',
      'Restaurant': '<i class="fas fa-utensils text-white text-xs"></i>',
      'Fashion': '<i class="fas fa-shopping-bag text-white text-xs"></i>',
      'Barbershop': '<i class="fas fa-cut text-white text-xs"></i>',
      'Grocery': '<i class="fas fa-shopping-cart text-white text-xs"></i>',
    };
    return iconMap[category] || '<i class="fas fa-store text-white text-xs"></i>';
  };

  const handleZoomIn = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.zoomIn();
    }
  };

  const handleZoomOut = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.zoomOut();
    }
  };

  const handleCenterOnUser = () => {
    if (mapInstanceRef.current && userLocation) {
      mapInstanceRef.current.setView([userLocation.latitude, userLocation.longitude], 15);
    }
  };

  return (
    <>
      <link 
        rel="stylesheet" 
        href="https://unpkg.com/leaflet@1.7.1/dist/leaflet.css"
        integrity="sha512-xodZBNTC5n17Xt2atTPuE1HxjVMSvLVW9ocqUKLsCC5CXdbqCmblAshOMAS6/keqq/sMZMZ19scR4PsZChSR7A=="
        crossOrigin=""
      />
      <link 
        rel="stylesheet" 
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
      />
      
      <div className="relative w-full h-full">
        <div ref={mapRef} className="w-full h-full" data-testid="interactive-map" />
        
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

        {isLoading && (
          <div className="absolute inset-0 bg-gray-100 bg-opacity-75 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
              <p className="text-sm text-gray-600">Loading businesses...</p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
