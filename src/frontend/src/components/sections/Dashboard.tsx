import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useHealthMetrics } from "@/hooks/useQueries";
import { useUserProfile } from "@/hooks/useQueries";
import {
  Activity,
  AlertTriangle,
  Brain,
  Calendar,
  ChevronRight,
  Droplets,
  Dumbbell,
  Footprints,
  Heart,
  Moon,
  Pill,
  Users,
} from "lucide-react";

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

interface DashboardProps {
  onNavigate: (section: Section) => void;
}

const QUICK_ACTIONS = [
  {
    id: "medications" as Section,
    icon: Pill,
    label: "Medications",
    color: "text-emerald-600",
    bg: "bg-emerald-50 dark:bg-emerald-950/40",
  },
  {
    id: "fitness" as Section,
    icon: Dumbbell,
    label: "Fitness",
    color: "text-blue-600",
    bg: "bg-blue-50 dark:bg-blue-950/40",
  },
  {
    id: "mental" as Section,
    icon: Brain,
    label: "Mental",
    color: "text-purple-600",
    bg: "bg-purple-50 dark:bg-purple-950/40",
  },
  {
    id: "appointments" as Section,
    icon: Calendar,
    label: "Appts",
    color: "text-amber-600",
    bg: "bg-amber-50 dark:bg-amber-950/40",
  },
  {
    id: "support" as Section,
    icon: Users,
    label: "Support",
    color: "text-teal-600",
    bg: "bg-teal-50 dark:bg-teal-950/40",
  },
  {
    id: "emergency" as Section,
    icon: AlertTriangle,
    label: "Emergency",
    color: "text-red-600",
    bg: "bg-red-50 dark:bg-red-950/40",
  },
];

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function formatDate(): string {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const { data: metrics, isLoading: metricsLoading } = useHealthMetrics();
  const { data: profile } = useUserProfile();

  const name = profile?.name ?? "there";

  const heartRate = metrics ? Number(metrics.heartRate) : 72;
  const steps = metrics ? Number(metrics.steps) : 7420;
  const water = metrics ? Number(metrics.waterIntake) : 6;
  const sleep = metrics ? Number(metrics.sleepHours) : 7;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Greeting Header */}
      <div className="relative overflow-hidden rounded-2xl health-gradient border border-primary/10 p-6">
        <div className="relative z-10">
          <p className="text-sm font-medium text-muted-foreground">
            {formatDate()}
          </p>
          <h1 className="mt-1 text-2xl font-display font-bold text-foreground">
            {getGreeting()}, {name}! 👋
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Here's your health overview for today.
          </p>
        </div>
        <Activity className="absolute right-6 top-1/2 -translate-y-1/2 h-16 w-16 text-primary/10" />
      </div>

      {/* Metric Cards */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Today's Metrics
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {metricsLoading ? (
            ["sk-1", "sk-2", "sk-3", "sk-4"].map((k) => (
              <Skeleton key={k} className="h-28 rounded-xl" />
            ))
          ) : (
            <>
              <Card
                className="metric-card-heart border"
                data-ocid="dashboard.metrics.card"
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-1.5 rounded-lg bg-red-100 dark:bg-red-950/50">
                      <Heart className="h-4 w-4 text-health-heart fill-current" />
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">
                      Heart Rate
                    </span>
                  </div>
                  <p className="text-2xl font-display font-bold text-foreground">
                    {heartRate}
                  </p>
                  <p className="text-xs text-muted-foreground">bpm</p>
                </CardContent>
              </Card>

              <Card className="metric-card-steps border">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-1.5 rounded-lg bg-teal-100 dark:bg-teal-950/50">
                      <Footprints className="h-4 w-4 text-health-steps" />
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">
                      Steps
                    </span>
                  </div>
                  <p className="text-2xl font-display font-bold text-foreground">
                    {steps.toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground">of 10,000</p>
                </CardContent>
              </Card>

              <Card className="metric-card-water border">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-1.5 rounded-lg bg-blue-100 dark:bg-blue-950/50">
                      <Droplets className="h-4 w-4 text-health-water" />
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">
                      Water
                    </span>
                  </div>
                  <p className="text-2xl font-display font-bold text-foreground">
                    {water}
                  </p>
                  <p className="text-xs text-muted-foreground">glasses of 8</p>
                </CardContent>
              </Card>

              <Card className="metric-card-sleep border">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-1.5 rounded-lg bg-purple-100 dark:bg-purple-950/50">
                      <Moon className="h-4 w-4 text-health-sleep" />
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">
                      Sleep
                    </span>
                  </div>
                  <p className="text-2xl font-display font-bold text-foreground">
                    {sleep}h
                  </p>
                  <p className="text-xs text-muted-foreground">of 8h goal</p>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Quick Access
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {QUICK_ACTIONS.map((action) => (
            <button
              type="button"
              key={action.id}
              onClick={() => onNavigate(action.id)}
              className="flex flex-col items-center gap-2 p-3 rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-transform"
              data-ocid={`nav.${action.id}.link`}
            >
              <div className={`p-3 rounded-xl ${action.bg}`}>
                <action.icon className={`h-5 w-5 ${action.color}`} />
              </div>
              <span className="text-xs font-medium text-foreground">
                {action.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Today's Summary */}
      <Card className="border">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-foreground">
              Daily Progress
            </h3>
            <button
              type="button"
              onClick={() => onNavigate("fitness")}
              className="flex items-center gap-1 text-xs text-primary hover:text-primary/80"
            >
              View all <ChevronRight className="h-3 w-3" />
            </button>
          </div>
          <div className="space-y-3">
            <ProgressRow
              label="Steps"
              value={steps}
              max={10000}
              color="bg-health-steps"
            />
            <ProgressRow
              label="Water"
              value={water}
              max={8}
              color="bg-health-water"
            />
            <ProgressRow
              label="Sleep"
              value={sleep}
              max={8}
              color="bg-health-sleep"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ProgressRow({
  label,
  value,
  max,
  color,
}: { label: string; value: number; max: number; color: string }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-muted-foreground w-12">{label}</span>
      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs font-medium text-foreground w-8 text-right">
        {pct}%
      </span>
    </div>
  );
}
