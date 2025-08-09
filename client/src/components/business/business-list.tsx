import { Business } from "@shared/schema";
import BusinessCard from "./business-card";
import { Skeleton } from "@/components/ui/skeleton";

interface BusinessListProps {
  businesses: Business[];
  onBusinessSelect: (business: Business) => void;
  isLoading: boolean;
  userLocation: { latitude: number; longitude: number } | null;
}

export default function BusinessList({ 
  businesses, 
  onBusinessSelect, 
  isLoading, 
  userLocation 
}: BusinessListProps) {
  if (isLoading) {
    return (
      <div className="space-y-4 p-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="flex space-x-3">
            <Skeleton className="w-16 h-16 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (businesses.length === 0) {
    return (
      <div className="p-8 text-center">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">🏪</span>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No businesses found</h3>
        <p className="text-sm text-gray-600">
          Try adjusting your search criteria or expanding your search area.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-0" data-testid="business-list">
      {businesses.map((business) => (
        <BusinessCard
          key={business.id}
          business={business}
          onClick={() => onBusinessSelect(business)}
          userLocation={userLocation}
        />
      ))}
    </div>
  );
}
