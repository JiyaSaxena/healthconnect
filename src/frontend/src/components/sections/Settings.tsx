import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  useSaveUserProfile,
  useUpdateUserSettings,
  useUserProfile,
  useUserSettings,
} from "@/hooks/useQueries";
import {
  Loader2,
  Moon,
  Palette,
  Save,
  Settings2,
  Sun,
  User,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const THEMES = [
  { id: "ocean", label: "Ocean Blue", color: "#0d9488", cls: "" },
  {
    id: "forest",
    label: "Forest Green",
    color: "#16a34a",
    cls: "theme-forest",
  },
  { id: "rose", label: "Rose Pink", color: "#e11d48", cls: "theme-rose" },
  { id: "purple", label: "Purple", color: "#9333ea", cls: "theme-purple" },
  {
    id: "orange",
    label: "Orange Sunrise",
    color: "#ea580c",
    cls: "theme-orange",
  },
];

interface SettingsProps {
  onThemeChange: (theme: string, darkMode: boolean) => void;
  currentTheme: string;
  currentDarkMode: boolean;
}

export function Settings({
  onThemeChange,
  currentTheme,
  currentDarkMode,
}: SettingsProps) {
  const { data: userSettings, isLoading: settingsLoading } = useUserSettings();
  const { data: userProfile, isLoading: profileLoading } = useUserProfile();
  const updateSettings = useUpdateUserSettings();
  const saveProfile = useSaveUserProfile();

  const [selectedTheme, setSelectedTheme] = useState(currentTheme);
  const [darkMode, setDarkMode] = useState(currentDarkMode);
  const [profileName, setProfileName] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (userSettings) {
      setSelectedTheme(userSettings.theme || "ocean");
      setDarkMode(userSettings.darkMode);
      onThemeChange(userSettings.theme || "ocean", userSettings.darkMode);
    }
  }, [userSettings, onThemeChange]);

  useEffect(() => {
    if (userProfile) {
      setProfileName(userProfile.name || "");
    }
  }, [userProfile]);

  const handleThemeChange = async (themeId: string) => {
    setSelectedTheme(themeId);
    onThemeChange(themeId, darkMode);
    try {
      await updateSettings.mutateAsync({ theme: themeId, darkMode });
      toast.success("Theme updated!");
    } catch {
      toast.error("Failed to save theme");
    }
  };

  const handleDarkModeToggle = async (val: boolean) => {
    setDarkMode(val);
    onThemeChange(selectedTheme, val);
    try {
      await updateSettings.mutateAsync({ theme: selectedTheme, darkMode: val });
      toast.success(`${val ? "Dark" : "Light"} mode enabled`);
    } catch {
      toast.error("Failed to save mode preference");
    }
  };

  const handleSaveProfile = async () => {
    if (!profileName.trim()) return;
    setSavingProfile(true);
    try {
      await saveProfile.mutateAsync({ name: profileName.trim() });
      toast.success("Profile updated!");
    } catch {
      toast.error("Failed to save profile");
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="text-xl font-display font-bold text-foreground flex items-center gap-2">
          <Settings2 className="h-5 w-5 text-primary" />
          Settings
        </h2>
        <p className="text-sm text-muted-foreground">
          Customize your HealthConnect experience
        </p>
      </div>

      {/* Profile */}
      <Card className="border">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
            <User className="h-4 w-4 text-primary" />
            Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          {profileLoading ? (
            <div className="h-10 bg-muted animate-pulse rounded-lg" />
          ) : (
            <div className="flex gap-2">
              <div className="flex-1">
                <Label htmlFor="profile-name" className="sr-only">
                  Display Name
                </Label>
                <Input
                  id="profile-name"
                  placeholder="Your display name"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSaveProfile()}
                  data-ocid="settings.profile.name.input"
                />
              </div>
              <Button
                onClick={handleSaveProfile}
                disabled={savingProfile || !profileName.trim()}
                size="sm"
                data-ocid="settings.profile.save_button"
              >
                {savingProfile ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card className="border">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Palette className="h-4 w-4 text-primary" />
            Appearance
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-4">
          {/* Dark mode toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {darkMode ? (
                <Moon className="h-4 w-4 text-muted-foreground" />
              ) : (
                <Sun className="h-4 w-4 text-amber-500" />
              )}
              <div>
                <p className="text-sm font-medium text-foreground">Dark Mode</p>
                <p className="text-xs text-muted-foreground">
                  Toggle between light and dark
                </p>
              </div>
            </div>
            <Switch
              checked={darkMode}
              onCheckedChange={handleDarkModeToggle}
              disabled={settingsLoading}
              data-ocid="settings.darkmode.switch"
            />
          </div>

          <Separator />

          {/* Theme selector */}
          <div>
            <p className="text-sm font-medium text-foreground mb-3">
              Color Theme
            </p>
            <div
              className="grid grid-cols-5 gap-2"
              data-ocid="settings.theme.select"
            >
              {THEMES.map((theme) => (
                <button
                  type="button"
                  key={theme.id}
                  onClick={() => handleThemeChange(theme.id)}
                  className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border-2 transition-all ${
                    selectedTheme === theme.id
                      ? "border-primary scale-105 bg-primary/5"
                      : "border-border hover:border-muted-foreground/40"
                  }`}
                  data-ocid={`settings.theme.${theme.id}.toggle`}
                >
                  <div
                    className="w-7 h-7 rounded-full shadow-sm"
                    style={{ backgroundColor: theme.color }}
                  />
                  <span className="text-[9px] text-muted-foreground text-center leading-tight">
                    {theme.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* App info */}
      <Card className="border bg-muted/30">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Settings2 className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                HealthConnect
              </p>
              <p className="text-xs text-muted-foreground">
                Your Complete Health Companion · v1.0
              </p>
            </div>
          </div>
          <Separator className="my-3" />
          <p className="text-xs text-muted-foreground leading-relaxed">
            HealthConnect helps you track medications, fitness, nutrition,
            mental health, and more — all in one place. Your data is securely
            stored on the Internet Computer blockchain.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
