import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import GoogleMap from "@/components/map/google-map";
import BusinessList from "@/components/business/business-list";
import BusinessDetailModal from "@/components/business/business-detail-modal";
import ChatInterface from "@/components/chat/chat-interface";
import ProximityNotification from "@/components/notifications/proximity-notification";
import PersonalizedHeader from "@/components/branding/personalized-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useGeolocation } from "@/hooks/use-geolocation";
import { Business } from "@shared/schema";
import { Search, Filter, Bell, MessageCircle, Store } from "lucide-react";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedBusiness, setSelectedBusiness] = useState<Business | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationBusiness, setNotificationBusiness] = useState<Business | null>(null);

  const { location } = useGeolocation();

  const { data: businesses = [], isLoading } = useQuery<Business[]>({
    queryKey: ['/api/businesses', searchQuery, selectedCategory, location?.latitude, location?.longitude],
    enabled: true,
  });

  const categories = ["All", "Coffee Shop", "Restaurant", "Fashion", "Barbershop", "Grocery"];

  // Simulate proximity notification
  useEffect(() => {
    if (businesses.length > 0 && location) {
      const timeout = setTimeout(() => {
        setNotificationBusiness(businesses[0]);
        setShowNotification(true);
      }, 3000);
      return () => clearTimeout(timeout);
    }
  }, [businesses, location]);

  const handleBusinessSelect = (business: Business) => {
    setSelectedBusiness(business);
  };

  const handleCategoryFilter = (category: string) => {
    setSelectedCategory(category === "All" ? null : category);
  };

  return (
    <div className="min-h-screen app-background">
      <div className="min-h-screen app-overlay">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <img 
                  src="/attached_assets/HF small_1754779863722.png" 
                  alt="HUEFIND Logo"
                  className="w-8 h-8 object-contain"
                  data-testid="app-logo"
                />
                <h1 className="ml-2 text-xl font-bold text-neutral-dark">HUEFIND</h1>
              </div>
            </div>

            {/* Search Bar (Desktop) */}
            <div className="hidden md:flex flex-1 max-w-lg mx-8">
              <div className="relative w-full">
                <Input
                  type="text"
                  placeholder="Search businesses, categories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="search-input"
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-medium" size={16} />
              </div>
            </div>

            {/* User Menu */}
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="sm"
                className="p-2 text-neutral-medium hover:text-neutral-dark relative"
                data-testid="button-notifications"
              >
                <Bell size={18} />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-accent rounded-full"></span>
              </Button>
              <Button 
                variant="ghost" 
                size="sm"
                className="p-2 text-neutral-medium hover:text-neutral-dark"
                onClick={() => setIsChatOpen(!isChatOpen)}
                data-testid="button-chat"
              >
                <MessageCircle size={18} />
              </Button>
              <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-semibold">JD</span>
              </div>
            </div>
          </div>
        </div>
      </header>
      {/* Mobile Search Bar */}
      <div className="md:hidden bg-white border-b border-gray-200 px-4 py-3">
        <div className="relative">
          <Input
            type="text"
            placeholder="Search businesses..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="search-input-mobile"
          />
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-medium" size={16} />
        </div>
      </div>
      {/* Main Content */}
      <div className="flex flex-col lg:flex-row h-[calc(100vh-64px)]">
        {/* Google Maps Section */}
        <div className="lg:flex-1 h-64 lg:h-full">
          <GoogleMap 
            businesses={businesses}
            userLocation={location}
            onBusinessSelect={handleBusinessSelect}
            isLoading={isLoading}
          />
        </div>

        {/* Business Listings Sidebar */}
        <div className="lg:w-96 bg-white border-l border-gray-200 overflow-y-auto">
          {/* Filter Controls */}
          <div className="p-4 border-b border-gray-200 bg-white sticky top-0 z-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-neutral-dark">Nearby Businesses</h2>
              <Button variant="ghost" size="sm" className="text-primary">
                <Filter size={16} className="mr-2" />
                Filter
              </Button>
            </div>
            
            {/* Category Filters */}
            <div className="flex flex-wrap gap-2">
              {categories.map(category => (
                <Badge
                  key={category}
                  variant={selectedCategory === category || (category === "All" && !selectedCategory) ? "default" : "secondary"}
                  className="cursor-pointer"
                  onClick={() => handleCategoryFilter(category)}
                  data-testid={`filter-${category.toLowerCase()}`}
                >
                  {category}
                </Badge>
              ))}
            </div>
          </div>

          <BusinessList 
            businesses={businesses}
            onBusinessSelect={handleBusinessSelect}
            isLoading={isLoading}
            userLocation={location}
          />
        </div>
      </div>
      {/* Business Detail Modal */}
      {selectedBusiness && (
        <BusinessDetailModal
          businessId={selectedBusiness.id}
          isOpen={!!selectedBusiness}
          onClose={() => setSelectedBusiness(null)}
        />
      )}
      {/* Chat Interface */}
      <ChatInterface 
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
      />
      {/* Proximity Notification */}
      {showNotification && notificationBusiness && (
        <ProximityNotification
          business={notificationBusiness}
          onDismiss={() => setShowNotification(false)}
          onViewBusiness={() => {
            setSelectedBusiness(notificationBusiness);
            setShowNotification(false);
          }}
        />
      )}
      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-30">
        <div className="grid grid-cols-4 py-2">
          <Button variant="ghost" className="flex flex-col items-center py-2 px-1 text-primary">
            <Search size={18} className="mb-1" />
            <span className="text-xs">Map</span>
          </Button>
          <Button variant="ghost" className="flex flex-col items-center py-2 px-1 text-neutral-medium">
            <Filter size={18} className="mb-1" />
            <span className="text-xs">List</span>
          </Button>
          <Button 
            variant="ghost" 
            className="flex flex-col items-center py-2 px-1 text-neutral-medium"
            onClick={() => setIsChatOpen(!isChatOpen)}
          >
            <MessageCircle size={18} className="mb-1" />
            <span className="text-xs">Chat</span>
          </Button>
          <Button variant="ghost" className="flex flex-col items-center py-2 px-1 text-neutral-medium">
            <Store size={18} className="mb-1" />
            <span className="text-xs">Profile</span>
          </Button>
        </div>
      </div>
      </div>
    </div>
  );
}
