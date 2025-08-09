import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageCircle, Search, Bell, Store, Settings, User } from "lucide-react";
import BrandSettings, { BrandSettings as BrandSettingsType } from "./brand-settings";

interface PersonalizedHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onChatToggle: () => void;
  isChatOpen: boolean;
}

export default function PersonalizedHeader({
  searchQuery,
  onSearchChange,
  onChatToggle,
  isChatOpen
}: PersonalizedHeaderProps) {
  const [showSettings, setShowSettings] = useState(false);
  const [brandSettings, setBrandSettings] = useState<BrandSettingsType>({
    appName: "HUEFIND",
    logoUrl: "/attached_assets/HF small_1754779863722.png",
    backgroundUrl: "/attached_assets/huebackground_1754780319324.png",
    primaryColor: "#8B4513",
    secondaryColor: "#D2691E", 
    userName: "Business Owner",
    userInitials: "BO"
  });

  const handleBrandUpdate = (newSettings: BrandSettingsType) => {
    setBrandSettings(newSettings);
    setShowSettings(false);
    
    // Apply colors and background to CSS variables
    document.documentElement.style.setProperty('--primary-color', newSettings.primaryColor);
    document.documentElement.style.setProperty('--secondary-color', newSettings.secondaryColor);
    
    // Update background image dynamically
    if (newSettings.backgroundUrl) {
      document.documentElement.style.setProperty('--background-image', `url('${newSettings.backgroundUrl}')`);
    }
  };

  if (showSettings) {
    return (
      <div className="fixed inset-0 bg-white z-50 overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-bold">Customize Your App</h2>
          <Button 
            variant="ghost" 
            onClick={() => setShowSettings(false)}
            data-testid="button-close-settings"
          >
            ✕
          </Button>
        </div>
        <BrandSettings 
          currentSettings={brandSettings}
          onUpdate={handleBrandUpdate}
        />
      </div>
    );
  }

  return (
    <header className="bg-white border-b border-gray-200 px-4 lg:px-6 py-3">
      <div className="flex items-center justify-between">
        {/* Left: Logo and App Name */}
        <div className="flex items-center space-x-3">
          <img 
            src={brandSettings.logoUrl} 
            alt={`${brandSettings.appName} Logo`}
            className="w-8 h-8 object-contain"
            data-testid="app-logo"
          />
          <h1 className="text-xl font-bold text-neutral-dark" data-testid="app-name">
            {brandSettings.appName}
          </h1>
        </div>

        {/* Center: Search Bar (hidden on mobile) */}
        <div className="hidden md:flex flex-1 max-w-lg mx-8">
          <div className="relative w-full">
            <Input
              type="text"
              placeholder="Search businesses, categories..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10"
              data-testid="search-input-desktop"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-medium" size={16} />
          </div>
        </div>

        {/* Right: Actions and User */}
        <div className="flex items-center space-x-3">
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
            onClick={onChatToggle}
            className={`p-2 ${isChatOpen ? 'text-primary' : 'text-neutral-medium'} hover:text-neutral-dark`}
            data-testid="button-chat-toggle"
          >
            <MessageCircle size={18} />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowSettings(true)}
            className="p-2 text-neutral-medium hover:text-neutral-dark"
            data-testid="button-settings"
          >
            <Settings size={18} />
          </Button>

          {/* User Avatar */}
          <div className="flex items-center space-x-2">
            <div 
              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold"
              style={{ backgroundColor: brandSettings.secondaryColor }}
            >
              <span data-testid="user-initials">{brandSettings.userInitials}</span>
            </div>
            <span className="hidden lg:inline text-sm font-medium text-neutral-dark" data-testid="user-name">
              {brandSettings.userName}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}