import { Review } from "@shared/schema";
import { Star } from "lucide-react";
import { Separator } from "@/components/ui/separator";

interface ReviewListProps {
  businessId: string;
  reviews: Review[];
}

export default function ReviewList({ businessId, reviews }: ReviewListProps) {
  const formatDate = (date: string | Date) => {
    const d = new Date(date);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - d.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return "1 day ago";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  const getInitials = (userId: string) => {
    // Generate initials from userId for demo
    const letters = userId.replace(/[^a-zA-Z]/g, '').slice(0, 2).toUpperCase();
    return letters || 'U';
  };

  const getAvatarColor = (userId: string) => {
    const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-red-500', 'bg-yellow-500'];
    const index = userId.length % colors.length;
    return colors[index];
  };

  if (reviews.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Star className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No reviews yet</h3>
        <p className="text-sm text-gray-600">
          Be the first to review this business!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid={`review-list-${businessId}`}>
      {reviews.map((review, index) => (
        <div key={review.id}>
          <div className="flex items-start space-x-3">
            <div className={`w-8 h-8 ${getAvatarColor(review.userId)} rounded-full flex items-center justify-center flex-shrink-0`}>
              <span className="text-white text-sm font-semibold">
                {getInitials(review.userId)}
              </span>
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium text-neutral-dark">
                  User {review.userId.slice(-4)}
                </span>
                <span className="text-xs text-neutral-medium" data-testid={`review-date-${review.id}`}>
                  {formatDate(review.createdAt!)}
                </span>
              </div>
              <div className="flex text-yellow-400 text-sm mb-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star 
                    key={star} 
                    className={`w-3 h-3 ${star <= review.rating ? 'fill-current' : ''}`} 
                  />
                ))}
              </div>
              {review.comment && (
                <p className="text-sm text-neutral-dark" data-testid={`review-comment-${review.id}`}>
                  {review.comment}
                </p>
              )}
            </div>
          </div>
          {index < reviews.length - 1 && <Separator className="mt-4" />}
        </div>
      ))}
    </div>
  );
}
