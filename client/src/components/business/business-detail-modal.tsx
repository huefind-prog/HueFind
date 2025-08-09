import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import ReviewList from "@/components/reviews/review-list";
import ReviewForm from "@/components/reviews/review-form";
import { BusinessWithReviews } from "@shared/schema";
import { useState } from "react";
import { 
  MapPin, 
  Phone, 
  Clock, 
  Globe, 
  Navigation, 
  Share, 
  Heart,
  Star,
  X 
} from "lucide-react";

interface BusinessDetailModalProps {
  businessId: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function BusinessDetailModal({ 
  businessId, 
  isOpen, 
  onClose 
}: BusinessDetailModalProps) {
  const [showReviewForm, setShowReviewForm] = useState(false);

  const { data: business, isLoading } = useQuery<BusinessWithReviews>({
    queryKey: ['/api/businesses', businessId],
    enabled: isOpen && !!businessId,
  });

  const handleGetDirections = () => {
    if (business) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(business.address)}`;
      window.open(url, '_blank');
    }
  };

  const handleCall = () => {
    if (business?.phone) {
      window.location.href = `tel:${business.phone}`;
    }
  };

  const handleShare = async () => {
    if (business && navigator.share) {
      try {
        await navigator.share({
          title: business.name,
          text: `Check out ${business.name} - ${business.description}`,
          url: window.location.href,
        });
      } catch (err) {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(window.location.href);
      }
    }
  };

  const getHoursDisplay = () => {
    if (!business?.hours) return "Hours not available";
    
    try {
      const hours = JSON.parse(business.hours);
      const now = new Date();
      const dayNames = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
      const currentDay = dayNames[now.getDay()];
      const currentHour = hours[currentDay];
      
      if (currentHour === "closed") return "Closed today";
      if (currentHour === "24/7") return "Open 24/7";
      if (currentHour && currentHour.includes('-')) {
        const [, closeTime] = currentHour.split('-');
        return `Open until ${closeTime}`;
      }
      return "Open";
    } catch {
      return "Hours not available";
    }
  };

  if (isLoading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <div className="animate-pulse">
            <div className="h-48 bg-gray-200 rounded-lg mb-4"></div>
            <div className="h-6 bg-gray-200 rounded mb-2"></div>
            <div className="h-4 bg-gray-200 rounded mb-4 w-3/4"></div>
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-4 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (!business) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto p-0">
        {/* Header Image */}
        <div className="relative">
          <img 
            src={business.imageUrl || "https://images.unsplash.com/photo-1554118811-1e0d58224f24?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=300"} 
            alt={`${business.name} exterior view`}
            className="w-full h-48 object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1554118811-1e0d58224f24?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=300";
            }}
          />
          <Button
            variant="outline"
            size="sm"
            className="absolute top-4 right-4 w-8 h-8 bg-white shadow-lg"
            onClick={onClose}
            data-testid="button-close-modal"
          >
            <X size={16} />
          </Button>
        </div>

        <div className="px-6 py-4">
          {/* Business Info */}
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-2xl font-bold text-neutral-dark" data-testid={`text-business-name-${business.id}`}>
              {business.name}
            </h2>
            <Button variant="ghost" size="sm" className="text-accent hover:text-red-700">
              <Heart size={20} />
            </Button>
          </div>
          
          <div className="flex items-center gap-2 mb-3">
            <p className="text-neutral-medium">{business.category}</p>
            <Badge variant="secondary">{business.ownershipType}</Badge>
          </div>
          
          <div className="flex items-center mb-4">
            <div className="flex text-yellow-400 text-lg">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star 
                  key={star} 
                  className={`w-4 h-4 ${star <= Math.floor(business.averageRating) ? 'fill-current' : ''}`} 
                />
              ))}
            </div>
            <span className="text-neutral-dark ml-2 font-medium" data-testid={`text-rating-${business.id}`}>
              {business.averageRating.toFixed(1)}
            </span>
            <span className="text-neutral-medium ml-1" data-testid={`text-review-count-${business.id}`}>
              ({business.reviewCount} reviews)
            </span>
          </div>

          {/* Contact Info */}
          <div className="space-y-3 mb-6">
            <div className="flex items-center">
              <MapPin className="text-neutral-medium w-5" size={16} />
              <span className="text-neutral-dark ml-3" data-testid={`text-address-${business.id}`}>
                {business.address}
              </span>
            </div>
            {business.phone && (
              <div className="flex items-center">
                <Phone className="text-neutral-medium w-5" size={16} />
                <span className="text-neutral-dark ml-3" data-testid={`text-phone-${business.id}`}>
                  {business.phone}
                </span>
              </div>
            )}
            <div className="flex items-center">
              <Clock className="text-neutral-medium w-5" size={16} />
              <span className="text-neutral-dark ml-3" data-testid={`text-hours-${business.id}`}>
                {getHoursDisplay()}
              </span>
            </div>
            {business.website && (
              <div className="flex items-center">
                <Globe className="text-neutral-medium w-5" size={16} />
                <a 
                  href={`https://${business.website}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary ml-3 underline"
                  data-testid={`link-website-${business.id}`}
                >
                  {business.website}
                </a>
              </div>
            )}
          </div>

          {business.description && (
            <div className="mb-6">
              <p className="text-neutral-dark" data-testid={`text-description-${business.id}`}>
                {business.description}
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <Button 
              className="bg-primary hover:bg-blue-700"
              onClick={handleGetDirections}
              data-testid={`button-directions-${business.id}`}
            >
              <Navigation size={16} className="mr-2" />
              Directions
            </Button>
            <Button 
              className="bg-secondary hover:bg-green-700"
              onClick={handleCall}
              disabled={!business.phone}
              data-testid={`button-call-${business.id}`}
            >
              <Phone size={16} className="mr-2" />
              Call
            </Button>
            <Button 
              variant="outline"
              onClick={handleShare}
              data-testid={`button-share-${business.id}`}
            >
              <Share size={16} className="mr-2" />
              Share
            </Button>
          </div>

          <Separator className="my-4" />

          {/* Reviews Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-neutral-dark">Reviews</h3>
              <Button 
                variant="ghost" 
                onClick={() => setShowReviewForm(!showReviewForm)}
                data-testid={`button-write-review-${business.id}`}
              >
                Write Review
              </Button>
            </div>

            {showReviewForm && (
              <div className="mb-6">
                <ReviewForm 
                  businessId={business.id}
                  onSubmit={() => setShowReviewForm(false)}
                />
              </div>
            )}

            <ReviewList businessId={business.id} reviews={business.reviews} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
