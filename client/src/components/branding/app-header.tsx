import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageCircle, Search, Settings } from "lucide-react";

interface AppHeaderProps {
  appName?: string;
  logoUrl?: string;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onChatToggle: () => void;
  userInitials?: string;
  userName?: string;
}

export default function AppHeader({
  appName = "Business Discovery",
  logoUrl,
  searchQuery,
  onSearchChange,
  onChatToggle,
  userInitials = "JD",
  userName = "John Doe"
}: AppHeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 px-4 lg:px-6 py-3">
      <div className="flex items-center justify-between">
        {/* Left: Logo and App Name */}
        <div className="flex items-center space-x-3">
          {logoUrl ? (
            <img 
              src={logoUrl} 
              alt={`${appName} Logo`}
              className="w-8 h-8 object-contain"
              data-testid="app-logo"
            />
          ) : (
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">
                {appName.split(' ').map(word => word.charAt(0)).join('').slice(0, 2)}
              </span>
            </div>
          )}
          <h1 className="text-xl font-bold text-neutral-dark" data-testid="app-name">
            {appName}
          </h1>
        </div>

        {/* Center: Search Bar (hidden on mobile) */}
        <div className="hidden md:flex flex-1 max-w-md mx-8">
          <div className="relative w-full">
            <Input
              type="text"
              placeholder="Search businesses..."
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
            onClick={onChatToggle}
            className="relative"
            data-testid="button-chat-toggle"
          >
            <MessageCircle size={18} />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            data-testid="button-settings"
          >
            <Settings size={18} />
          </Button>

          {/* User Avatar */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-semibold" data-testid="user-initials">
                {userInitials}
              </span>
            </div>
            <span className="hidden lg:inline text-sm font-medium text-neutral-dark" data-testid="user-name">
              {userName}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}