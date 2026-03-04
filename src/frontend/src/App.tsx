import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Toaster } from "@/components/ui/sonner";
import {
  Activity,
  AlertTriangle,
  Brain,
  Calendar,
  ChevronRight,
  Dumbbell,
  Heart,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  MoreHorizontal,
  Pill,
  Settings,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { useAuthClient } from "@/hooks/useAuthClient";
import { useUserProfile } from "@/hooks/useQueries";

import { DrAria } from "@/components/DrAria";
import { Appointments } from "@/components/sections/Appointments";
import { Dashboard } from "@/components/sections/Dashboard";
import { DietNutrition } from "@/components/sections/DietNutrition";
import { Emergency } from "@/components/sections/Emergency";
import { FamilyConnect } from "@/components/sections/FamilyConnect";
import { FitnessTracker } from "@/components/sections/FitnessTracker";
import { Medications } from "@/components/sections/Medications";
import { MentalHealth } from "@/components/sections/MentalHealth";
import { Settings as SettingsSection } from "@/components/sections/Settings";
import { SupportGroups } from "@/components/sections/SupportGroups";

type Section =
  | "dashboard"
  | "medications"
  | "support"
  | "family"
  | "fitness"
  | "diet"
  | "mental"
  | "emergency"
  | "appointments"
  | "settings";

interface NavItem {
  id: Section;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  mobileTab?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    mobileTab: true,
  },
  { id: "medications", label: "Medications", icon: Pill, mobileTab: true },
  { id: "fitness", label: "Fitness", icon: Dumbbell, mobileTab: true },
  {
    id: "diet",
    label: "Diet & Nutrition",
    icon: UtensilsCrossed,
    mobileTab: true,
  },
  { id: "support", label: "Support Groups", icon: Users },
  { id: "family", label: "Family Connect", icon: Heart },
  { id: "mental", label: "Mental Health", icon: Brain },
  { id: "emergency", label: "Emergency", icon: AlertTriangle },
  { id: "appointments", label: "Appointments", icon: Calendar },
  { id: "settings", label: "Settings", icon: Settings },
];

const MOBILE_TABS = NAV_ITEMS.filter((n) => n.mobileTab);
const MORE_ITEMS = NAV_ITEMS.filter((n) => !n.mobileTab);

const THEME_CLASSES: Record<string, string> = {
  ocean: "",
  forest: "theme-forest",
  rose: "theme-rose",
  purple: "theme-purple",
  orange: "theme-orange",
};

function getThemeFromStorage(): { theme: string; darkMode: boolean } {
  try {
    const stored = localStorage.getItem("hc_theme");
    if (stored)
      return JSON.parse(stored) as { theme: string; darkMode: boolean };
  } catch {
    // ignore
  }
  return { theme: "ocean", darkMode: false };
}

export default function App() {
  const { isAuthenticated, login, logout, isInitializing } = useAuthClient();
  const { data: profile } = useUserProfile();

  const [section, setSection] = useState<Section>("dashboard");
  const [moreSheetOpen, setMoreSheetOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const savedTheme = getThemeFromStorage();
  const [currentTheme, setCurrentTheme] = useState(savedTheme.theme);
  const [darkMode, setDarkMode] = useState(savedTheme.darkMode);

  // Apply theme to html element
  useEffect(() => {
    const root = document.documentElement;
    // Remove all theme classes
    for (const cls of Object.values(THEME_CLASSES)) {
      if (cls) root.classList.remove(cls);
    }
    // Add current theme class
    const themeClass = THEME_CLASSES[currentTheme];
    if (themeClass) root.classList.add(themeClass);
    // Dark mode
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    // Save to localStorage
    localStorage.setItem(
      "hc_theme",
      JSON.stringify({ theme: currentTheme, darkMode }),
    );
  }, [currentTheme, darkMode]);

  const handleThemeChange = useCallback((theme: string, dark: boolean) => {
    setCurrentTheme(theme);
    setDarkMode(dark);
  }, []);

  const navigate = useCallback((s: Section) => {
    setSection(s);
    setMoreSheetOpen(false);
    setMobileSidebarOpen(false);
  }, []);

  const displayName = profile?.name ?? "User";
  const initials = displayName
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (isInitializing) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="relative">
            <Activity className="h-10 w-10 text-primary animate-pulse" />
          </div>
          <p className="text-sm text-muted-foreground font-medium">
            Loading HealthConnect...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="h-screen flex items-center justify-center bg-background p-6">
        <div className="w-full max-w-sm text-center space-y-6">
          <div className="flex flex-col items-center gap-3">
            <div className="p-4 bg-primary/10 rounded-2xl">
              <Activity className="h-12 w-12 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold text-foreground">
                HealthConnect
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Your Complete Health Companion
              </p>
            </div>
          </div>

          <div className="space-y-3 text-left bg-card border rounded-xl p-4">
            {[
              "Track medications & reminders",
              "Monitor fitness & nutrition",
              "Mental health & mood journal",
              "Family health sharing",
              "AI assistant Dr. Aria",
            ].map((feat) => (
              <div key={feat} className="flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
                <p className="text-sm text-foreground">{feat}</p>
              </div>
            ))}
          </div>

          <Button
            className="w-full h-12 text-base font-semibold"
            onClick={login}
            data-ocid="auth.login.button"
          >
            <LogIn className="mr-2 h-5 w-5" />
            Sign In to Continue
          </Button>

          <p className="text-xs text-muted-foreground">
            Secured by Internet Identity · Your data stays private
          </p>

          <footer className="text-xs text-muted-foreground">
            © {new Date().getFullYear()}. Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </footer>
        </div>
        <Toaster />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col fixed left-0 top-0 h-screen w-60 sidebar-gradient border-r border-sidebar-border z-30">
        <div className="p-4 pt-5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-sidebar-primary/20 rounded-xl">
              <Activity className="h-5 w-5 text-sidebar-primary" />
            </div>
            <div>
              <p className="text-sm font-display font-bold text-sidebar-foreground">
                HealthConnect
              </p>
              <p className="text-[10px] text-sidebar-foreground/50">
                Health Companion
              </p>
            </div>
          </div>
        </div>

        <Separator className="bg-sidebar-border" />

        <div className="p-3 flex items-center gap-2">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs bg-sidebar-primary/20 text-sidebar-primary font-bold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-sidebar-foreground truncate">
              {displayName}
            </p>
            <p className="text-[10px] text-sidebar-foreground/50">Member</p>
          </div>
        </div>

        <Separator className="bg-sidebar-border" />

        <ScrollArea className="flex-1 py-2 px-2">
          <nav className="space-y-0.5">
            {NAV_ITEMS.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => navigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all ${
                  section === item.id
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                }`}
                data-ocid={`nav.${item.id}.link`}
              >
                <item.icon className="h-4 w-4 flex-shrink-0" />
                <span className="text-sm font-medium truncate">
                  {item.label}
                </span>
                {section === item.id && (
                  <ChevronRight className="h-3 w-3 ml-auto flex-shrink-0 opacity-60" />
                )}
              </button>
            ))}
          </nav>
        </ScrollArea>

        <Separator className="bg-sidebar-border" />

        <div className="p-3">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent"
            onClick={logout}
            data-ocid="nav.logout.button"
          >
            <LogOut className="h-4 w-4" />
            <span className="text-sm">Sign Out</span>
          </Button>
        </div>
      </aside>

      {/* Mobile sidebar toggle & top bar */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-20 bg-card/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setMobileSidebarOpen(true)}
            >
              <Menu className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              <span className="text-sm font-display font-bold text-foreground">
                HealthConnect
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Avatar className="h-7 w-7">
              <AvatarFallback className="text-[10px] bg-primary/10 text-primary font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      {/* Mobile sidebar sheet */}
      <Sheet open={mobileSidebarOpen} onOpenChange={setMobileSidebarOpen}>
        <SheetContent
          side="left"
          className="w-[260px] p-0 sidebar-gradient border-sidebar-border"
        >
          <SheetHeader className="p-4 pt-5">
            <SheetTitle className="flex items-center gap-2 text-sidebar-foreground">
              <Activity className="h-5 w-5 text-sidebar-primary" />
              HealthConnect
            </SheetTitle>
          </SheetHeader>
          <Separator className="bg-sidebar-border" />
          <div className="p-3 flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs bg-sidebar-primary/20 text-sidebar-primary font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <p className="text-xs font-semibold text-sidebar-foreground">
              {displayName}
            </p>
          </div>
          <Separator className="bg-sidebar-border" />
          <nav className="p-2 space-y-0.5">
            {NAV_ITEMS.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => navigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all ${
                  section === item.id
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                }`}
                data-ocid={`nav.mobile.${item.id}.link`}
              >
                <item.icon className="h-4 w-4 flex-shrink-0" />
                <span className="text-sm font-medium">{item.label}</span>
              </button>
            ))}
          </nav>
          <Separator className="bg-sidebar-border mx-2" />
          <div className="p-3">
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start gap-2 text-sidebar-foreground/60"
              onClick={logout}
              data-ocid="nav.mobile.logout.button"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Main content */}
      <main className="md:ml-60 pb-24 md:pb-8 pt-16 md:pt-0">
        <div className="max-w-2xl mx-auto px-4 py-5 md:py-6 md:px-6">
          {section === "dashboard" && <Dashboard onNavigate={navigate} />}
          {section === "medications" && <Medications />}
          {section === "support" && <SupportGroups />}
          {section === "family" && <FamilyConnect />}
          {section === "fitness" && <FitnessTracker />}
          {section === "diet" && <DietNutrition />}
          {section === "mental" && <MentalHealth />}
          {section === "emergency" && <Emergency />}
          {section === "appointments" && <Appointments />}
          {section === "settings" && (
            <SettingsSection
              onThemeChange={handleThemeChange}
              currentTheme={currentTheme}
              currentDarkMode={darkMode}
            />
          )}
        </div>

        {/* Footer */}
        <footer className="text-center py-4 px-4 text-xs text-muted-foreground border-t border-border mt-4">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </footer>
      </main>

      {/* Mobile bottom tab bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-20 bg-card/95 backdrop-blur-sm border-t border-border">
        <div className="flex items-center justify-around px-2 py-2">
          {MOBILE_TABS.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => navigate(item.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all min-w-[60px] ${
                section === item.id ? "text-primary" : "text-muted-foreground"
              }`}
              data-ocid={`nav.mobile.tab.${item.id}`}
            >
              <item.icon
                className={`h-5 w-5 ${section === item.id ? "text-primary" : "text-muted-foreground"}`}
              />
              <span className="text-[9px] font-medium truncate">
                {item.label === "Diet & Nutrition" ? "Diet" : item.label}
              </span>
            </button>
          ))}

          {/* More button */}
          <button
            type="button"
            onClick={() => setMoreSheetOpen(true)}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all min-w-[60px] ${
              MORE_ITEMS.some((i) => i.id === section)
                ? "text-primary"
                : "text-muted-foreground"
            }`}
            data-ocid="nav.mobile.more.button"
          >
            <MoreHorizontal className="h-5 w-5" />
            <span className="text-[9px] font-medium">More</span>
          </button>
        </div>
      </nav>

      {/* More sheet */}
      <Sheet open={moreSheetOpen} onOpenChange={setMoreSheetOpen}>
        <SheetContent side="bottom" className="pb-safe rounded-t-2xl">
          <SheetHeader className="mb-4">
            <SheetTitle className="text-left">More</SheetTitle>
          </SheetHeader>
          <div className="grid grid-cols-3 gap-3 pb-4">
            {MORE_ITEMS.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => navigate(item.id)}
                className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                  section === item.id
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border text-foreground hover:border-muted-foreground/30"
                }`}
                data-ocid={`nav.more.${item.id}.button`}
              >
                <item.icon className="h-6 w-6" />
                <span className="text-xs font-medium text-center leading-tight">
                  {item.label}
                </span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMoreSheetOpen(false);
                logout();
              }}
              className="flex flex-col items-center gap-2 p-3 rounded-xl border-2 border-destructive/20 text-destructive hover:bg-destructive/5 transition-all"
              data-ocid="nav.more.logout.button"
            >
              <LogOut className="h-6 w-6" />
              <span className="text-xs font-medium">Sign Out</span>
            </button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Dr. Aria AI assistant */}
      <DrAria />

      <Toaster position="top-right" richColors />
    </div>
  );
}
