import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Image, Type, Palette } from "lucide-react";

interface BrandSettingsProps {
  onUpdate: (settings: BrandSettings) => void;
  currentSettings: BrandSettings;
}

export interface BrandSettings {
  appName: string;
  logoUrl: string;
  backgroundUrl: string;
  primaryColor: string;
  secondaryColor: string;
  userName: string;
  userInitials: string;
}

export default function BrandSettings({ onUpdate, currentSettings }: BrandSettingsProps) {
  const [settings, setSettings] = useState<BrandSettings>(currentSettings);

  const handleSave = () => {
    onUpdate(settings);
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>, type: 'logo' | 'background') => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (type === 'logo') {
          setSettings({ ...settings, logoUrl: e.target?.result as string });
        } else {
          setSettings({ ...settings, backgroundUrl: e.target?.result as string });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-neutral-dark mb-2">Customize Your App</h2>
        <p className="text-neutral-medium">Personalize the look and feel of your business discovery platform</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* App Branding */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Type className="mr-2" size={20} />
              App Branding
            </CardTitle>
            <CardDescription>
              Customize your app name and logo
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="appName">App Name</Label>
              <Input
                id="appName"
                value={settings.appName}
                onChange={(e) => setSettings({ ...settings, appName: e.target.value })}
                placeholder="Business Discovery"
                data-testid="input-app-name"
              />
            </div>

            <div>
              <Label htmlFor="logoUpload">Logo</Label>
              <div className="flex items-center space-x-3">
                {settings.logoUrl && (
                  <img 
                    src={settings.logoUrl} 
                    alt="Logo preview" 
                    className="w-12 h-12 object-contain border rounded"
                  />
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => document.getElementById('logoUpload')?.click()}
                  data-testid="button-upload-logo"
                >
                  <Upload className="mr-2" size={16} />
                  Upload Logo
                </Button>
                <input
                  id="logoUpload"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, 'logo')}
                  className="hidden"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="backgroundUpload">Background Image</Label>
              <div className="flex items-center space-x-3">
                {settings.backgroundUrl && (
                  <img 
                    src={settings.backgroundUrl} 
                    alt="Background preview" 
                    className="w-16 h-12 object-cover border rounded"
                  />
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => document.getElementById('backgroundUpload')?.click()}
                  data-testid="button-upload-background"
                >
                  <Upload className="mr-2" size={16} />
                  Upload Background
                </Button>
                <input
                  id="backgroundUpload"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, 'background')}
                  className="hidden"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* User Profile */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Image className="mr-2" size={20} />
              User Profile
            </CardTitle>
            <CardDescription>
              Set your display name and initials
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="userName">Your Name</Label>
              <Input
                id="userName"
                value={settings.userName}
                onChange={(e) => setSettings({ ...settings, userName: e.target.value })}
                placeholder="John Doe"
                data-testid="input-user-name"
              />
            </div>

            <div>
              <Label htmlFor="userInitials">Initials</Label>
              <Input
                id="userInitials"
                value={settings.userInitials}
                onChange={(e) => setSettings({ ...settings, userInitials: e.target.value.slice(0, 2).toUpperCase() })}
                placeholder="JD"
                maxLength={2}
                data-testid="input-user-initials"
              />
            </div>
          </CardContent>
        </Card>

        {/* Color Theme */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Palette className="mr-2" size={20} />
              Color Theme
            </CardTitle>
            <CardDescription>
              Choose your brand colors
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="primaryColor">Primary Color</Label>
                <div className="flex items-center space-x-3">
                  <input
                    id="primaryColor"
                    type="color"
                    value={settings.primaryColor}
                    onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                    className="w-12 h-10 border rounded cursor-pointer"
                    data-testid="input-primary-color"
                  />
                  <Input
                    value={settings.primaryColor}
                    onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                    placeholder="#3B82F6"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="secondaryColor">Secondary Color</Label>
                <div className="flex items-center space-x-3">
                  <input
                    id="secondaryColor"
                    type="color"
                    value={settings.secondaryColor}
                    onChange={(e) => setSettings({ ...settings, secondaryColor: e.target.value })}
                    className="w-12 h-10 border rounded cursor-pointer"
                    data-testid="input-secondary-color"
                  />
                  <Input
                    value={settings.secondaryColor}
                    onChange={(e) => setSettings({ ...settings, secondaryColor: e.target.value })}
                    placeholder="#8B5CF6"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Preview Section */}
      <Card>
        <CardHeader>
          <CardTitle>Preview</CardTitle>
          <CardDescription>
            See how your changes will look
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg p-4 bg-gray-50">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                {settings.logoUrl ? (
                  <img 
                    src={settings.logoUrl} 
                    alt="Logo preview" 
                    className="w-8 h-8 object-contain"
                  />
                ) : (
                  <div 
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm"
                    style={{ backgroundColor: settings.primaryColor }}
                  >
                    {settings.appName.split(' ').map(word => word.charAt(0)).join('').slice(0, 2)}
                  </div>
                )}
                <h3 className="text-lg font-bold">{settings.appName}</h3>
              </div>
              <div className="flex items-center space-x-2">
                <div 
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold"
                  style={{ backgroundColor: settings.secondaryColor }}
                >
                  {settings.userInitials}
                </div>
                <span className="text-sm font-medium">{settings.userName}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-center">
        <Button 
          onClick={handleSave}
          size="lg"
          style={{ backgroundColor: settings.primaryColor }}
          className="text-white hover:opacity-90"
          data-testid="button-save-branding"
        >
          Save Changes
        </Button>
      </div>
    </div>
  );
}