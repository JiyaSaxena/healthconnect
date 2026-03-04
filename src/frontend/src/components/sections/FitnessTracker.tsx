import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useCreateFitnessLog, useFitnessLogs } from "@/hooks/useQueries";
import {
  Dumbbell,
  Flame,
  Footprints,
  Loader2,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { FitnessLog } from "../../backend.d";

const STEP_GOAL = 10000;

const SAMPLE_LOGS: FitnessLog[] = [
  { id: BigInt(1), date: "2026-02-26", steps: BigInt(8234), goalMet: false },
  { id: BigInt(2), date: "2026-02-27", steps: BigInt(11200), goalMet: true },
  { id: BigInt(3), date: "2026-02-28", steps: BigInt(9876), goalMet: false },
  { id: BigInt(4), date: "2026-03-01", steps: BigInt(10450), goalMet: true },
  { id: BigInt(5), date: "2026-03-02", steps: BigInt(12100), goalMet: true },
  { id: BigInt(6), date: "2026-03-03", steps: BigInt(7600), goalMet: false },
  { id: BigInt(7), date: "2026-03-04", steps: BigInt(4200), goalMet: false },
];

function calcStreak(logs: FitnessLog[]): number {
  const sorted = [...logs].sort((a, b) => b.date.localeCompare(a.date));
  let streak = 0;
  for (const log of sorted) {
    if (log.goalMet) streak++;
    else break;
  }
  return streak;
}

function getWeeklyLogs(logs: FitnessLog[]): FitnessLog[] {
  const sorted = [...logs].sort((a, b) => a.date.localeCompare(b.date));
  return sorted.slice(-7);
}

function getDayLabel(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString("en-US", { weekday: "short" });
}

function getTodayStr(): string {
  return new Date().toISOString().split("T")[0];
}

export function FitnessTracker() {
  const { data: fitnessLogs, isLoading } = useFitnessLogs();
  const createLog = useCreateFitnessLog();

  const [stepsInput, setStepsInput] = useState("");

  const displayLogs =
    fitnessLogs && fitnessLogs.length > 0 ? fitnessLogs : SAMPLE_LOGS;
  const weeklyLogs = getWeeklyLogs(displayLogs);
  const streak = calcStreak(displayLogs);

  const todayLog = displayLogs.find((l) => l.date === getTodayStr());
  const todaySteps = todayLog ? Number(todayLog.steps) : 0;
  const progressPct = Math.min(100, Math.round((todaySteps / STEP_GOAL) * 100));

  const maxSteps = Math.max(
    ...weeklyLogs.map((l) => Number(l.steps)),
    STEP_GOAL,
  );

  const handleAddSteps = async () => {
    const steps = Number.parseInt(stepsInput);
    if (Number.isNaN(steps) || steps <= 0) {
      toast.error("Please enter a valid step count");
      return;
    }
    const todayStr = getTodayStr();
    const newLog: FitnessLog = {
      id: BigInt(Date.now()),
      date: todayStr,
      steps: BigInt(steps),
      goalMet: steps >= STEP_GOAL,
    };
    try {
      await createLog.mutateAsync(newLog);
      toast.success(
        `${steps.toLocaleString()} steps logged! ${steps >= STEP_GOAL ? "🎉 Goal reached!" : ""}`,
      );
      setStepsInput("");
    } catch {
      toast.error("Failed to log steps");
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="text-xl font-display font-bold text-foreground">
          Fitness Tracker
        </h2>
        <p className="text-sm text-muted-foreground">
          Stay active, stay healthy
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3" data-ocid="fitness.loading_state">
          {["sk-1", "sk-2", "sk-3"].map((k) => (
            <Skeleton key={k} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          {/* Today's steps */}
          <Card className="border">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Footprints className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Today's Steps
                    </p>
                    <p className="text-3xl font-display font-bold text-foreground">
                      {todaySteps.toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Goal</p>
                  <p className="text-lg font-bold text-muted-foreground">
                    {STEP_GOAL.toLocaleString()}
                  </p>
                </div>
              </div>
              <Progress value={progressPct} className="h-3" />
              <p className="text-xs text-muted-foreground mt-2 text-right">
                {progressPct}% of daily goal
              </p>
            </CardContent>
          </Card>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3">
            <Card className="border">
              <CardContent className="p-3 text-center">
                <div className="flex justify-center mb-1">
                  <Trophy className="h-5 w-5 text-amber-500" />
                </div>
                <p className="text-2xl font-display font-bold text-foreground">
                  {streak}
                </p>
                <p className="text-xs text-muted-foreground">Day Streak</p>
              </CardContent>
            </Card>
            <Card className="border">
              <CardContent className="p-3 text-center">
                <div className="flex justify-center mb-1">
                  <Flame className="h-5 w-5 text-orange-500" />
                </div>
                <p className="text-2xl font-display font-bold text-foreground">
                  {Math.round(todaySteps * 0.04)}
                </p>
                <p className="text-xs text-muted-foreground">Cal Burned</p>
              </CardContent>
            </Card>
            <Card className="border">
              <CardContent className="p-3 text-center">
                <div className="flex justify-center mb-1">
                  <TrendingUp className="h-5 w-5 text-green-500" />
                </div>
                <p className="text-2xl font-display font-bold text-foreground">
                  {Math.round(todaySteps * 0.00076 * 10) / 10}
                </p>
                <p className="text-xs text-muted-foreground">km Today</p>
              </CardContent>
            </Card>
          </div>

          {/* Weekly chart */}
          <Card className="border">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold text-foreground">
                Weekly Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="flex items-end gap-2 h-24">
                {weeklyLogs.map((log) => {
                  const height = Math.max(
                    8,
                    Math.round((Number(log.steps) / maxSteps) * 100),
                  );
                  const isGoalMet = Number(log.steps) >= STEP_GOAL;
                  const isToday = log.date === getTodayStr();
                  return (
                    <div
                      key={log.date}
                      className="flex-1 flex flex-col items-center gap-1"
                    >
                      <div
                        className="w-full flex items-end justify-center"
                        style={{ height: "80px" }}
                      >
                        <div
                          className={`w-full rounded-t-sm transition-all ${
                            isToday
                              ? "bg-primary"
                              : isGoalMet
                                ? "bg-health-success"
                                : "bg-muted-foreground/30"
                          }`}
                          style={{ height: `${height}%` }}
                        />
                      </div>
                      <span className="text-[9px] text-muted-foreground">
                        {getDayLabel(log.date)}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-health-success inline-block" />{" "}
                  Goal met
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-primary inline-block" />{" "}
                  Today
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Add steps form */}
          <Card className="border">
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <Dumbbell className="h-4 w-4 text-primary" />
                Log Today's Steps
              </h3>
              <div className="flex gap-2">
                <div className="flex-1">
                  <Label htmlFor="steps-input" className="sr-only">
                    Steps
                  </Label>
                  <Input
                    id="steps-input"
                    type="number"
                    placeholder="Enter step count"
                    value={stepsInput}
                    onChange={(e) => setStepsInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAddSteps()}
                    data-ocid="fitness.steps.input"
                  />
                </div>
                <Button
                  onClick={handleAddSteps}
                  disabled={createLog.isPending}
                  data-ocid="fitness.add_button"
                >
                  {createLog.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Log
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
