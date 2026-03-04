import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useCreateMoodEntry, useMoodEntries } from "@/hooks/useQueries";
import { BookOpen, Brain, Loader2, RefreshCw, Smile } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { MoodEntry } from "../../backend.d";

const AFFIRMATIONS = [
  "You are stronger than you think. Each challenge you face is building your resilience. 💪",
  "Your mental health matters. Taking care of yourself today is the bravest thing you can do. 🌟",
  "It's okay to rest. It's okay to say no. Your peace is your priority. 🌿",
  "Progress, not perfection. Every small step forward is worth celebrating. 🎯",
  "You are worthy of love, care, and happiness — especially from yourself. ✨",
];

const MOODS = [
  {
    emoji: "😊",
    label: "Happy",
    value: "happy",
    color:
      "bg-yellow-100 border-yellow-300 dark:bg-yellow-950/40 dark:border-yellow-700",
  },
  {
    emoji: "😌",
    label: "Okay",
    value: "okay",
    color:
      "bg-green-100 border-green-300 dark:bg-green-950/40 dark:border-green-700",
  },
  {
    emoji: "😔",
    label: "Sad",
    value: "sad",
    color:
      "bg-blue-100 border-blue-300 dark:bg-blue-950/40 dark:border-blue-700",
  },
  {
    emoji: "😰",
    label: "Anxious",
    value: "anxious",
    color:
      "bg-orange-100 border-orange-300 dark:bg-orange-950/40 dark:border-orange-700",
  },
  {
    emoji: "😤",
    label: "Stressed",
    value: "stressed",
    color: "bg-red-100 border-red-300 dark:bg-red-950/40 dark:border-red-700",
  },
];

type BreathPhase = "ready" | "inhale" | "hold" | "exhale";

function getMoodEmoji(mood: string): string {
  return MOODS.find((m) => m.value === mood)?.emoji ?? "😐";
}

function formatRelativeTime(ts: bigint): string {
  const ms = Number(ts) / 1_000_000; // nanoseconds to ms
  const diff = Date.now() - ms;
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (diff < 60000) return "Just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

const SAMPLE_MOODS: MoodEntry[] = [
  {
    id: BigInt(1),
    mood: "happy",
    note: "Had a great workout today. Feeling accomplished!",
    timestamp: BigInt((Date.now() - 3600000 * 2) * 1_000_000),
  },
  {
    id: BigInt(2),
    mood: "okay",
    note: "Busy day at work. A bit tired but managing.",
    timestamp: BigInt((Date.now() - 3600000 * 26) * 1_000_000),
  },
  {
    id: BigInt(3),
    mood: "anxious",
    note: "Doctor appointment tomorrow. A little nervous.",
    timestamp: BigInt((Date.now() - 3600000 * 50) * 1_000_000),
  },
];

export function MentalHealth() {
  const { data: moodEntries, isLoading } = useMoodEntries();
  const createMood = useCreateMoodEntry();

  const [affirmationIdx, setAffirmationIdx] = useState(0);
  const [selectedMood, setSelectedMood] = useState("");
  const [moodNote, setMoodNote] = useState("");

  // Breathing exercise
  const [breathPhase, setBreathPhase] = useState<BreathPhase>("ready");
  const [breathTimer, setBreathTimer] = useState(0);
  const breathRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const displayMoods =
    moodEntries && moodEntries.length > 0 ? moodEntries : SAMPLE_MOODS;
  const recentMoods = [...displayMoods]
    .sort((a, b) => (b.timestamp > a.timestamp ? 1 : -1))
    .slice(0, 5);

  useEffect(() => {
    return () => {
      if (breathRef.current) clearTimeout(breathRef.current);
    };
  }, []);

  const startBreathing = () => {
    if (breathPhase !== "ready") {
      if (breathRef.current) clearTimeout(breathRef.current);
      setBreathPhase("ready");
      setBreathTimer(0);
      return;
    }

    const runCycle = () => {
      setBreathPhase("inhale");
      setBreathTimer(4);
      breathRef.current = setTimeout(() => {
        setBreathPhase("hold");
        setBreathTimer(7);
        breathRef.current = setTimeout(() => {
          setBreathPhase("exhale");
          setBreathTimer(8);
          breathRef.current = setTimeout(() => {
            setBreathPhase("ready");
            setBreathTimer(0);
          }, 8000);
        }, 7000);
      }, 4000);
    };

    runCycle();
  };

  useEffect(() => {
    if (breathTimer <= 0) return;
    const interval = setInterval(() => {
      setBreathTimer((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [breathTimer]);

  const handleSaveMood = async () => {
    if (!selectedMood) {
      toast.error("Please select your mood first");
      return;
    }
    const entry: MoodEntry = {
      id: BigInt(Date.now()),
      mood: selectedMood,
      note: moodNote,
      timestamp: BigInt(Date.now() * 1_000_000),
    };
    try {
      await createMood.mutateAsync(entry);
      toast.success("Mood logged! 💙");
      setSelectedMood("");
      setMoodNote("");
    } catch {
      toast.error("Failed to save mood entry");
    }
  };

  const breathLabels: Record<BreathPhase, string> = {
    ready: "Start",
    inhale: "Inhale...",
    hold: "Hold...",
    exhale: "Exhale...",
  };

  const breathColors: Record<BreathPhase, string> = {
    ready: "border-primary/30 bg-primary/5",
    inhale: "border-green-400/60 bg-green-100/40 dark:bg-green-950/30",
    hold: "border-amber-400/60 bg-amber-100/40 dark:bg-amber-950/30",
    exhale: "border-blue-400/60 bg-blue-100/40 dark:bg-blue-950/30",
  };

  const circleAnimClass: Record<BreathPhase, string> = {
    ready: "",
    inhale: "breathing-inhale",
    hold: "breathing-hold",
    exhale: "breathing-exhale",
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="text-xl font-display font-bold text-foreground">
          Mental Health
        </h2>
        <p className="text-sm text-muted-foreground">
          Mindfulness tools for inner balance
        </p>
      </div>

      {/* Daily Affirmation */}
      <Card className="border bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950/30 dark:to-blue-950/30">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <Smile className="h-4 w-4 text-purple-500" />
            <span className="text-xs font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wide">
              Daily Affirmation
            </span>
          </div>
          <p className="text-sm leading-relaxed text-foreground italic">
            "{AFFIRMATIONS[affirmationIdx]}"
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="mt-3 text-xs text-purple-600 dark:text-purple-400 hover:text-purple-700 px-0"
            onClick={() =>
              setAffirmationIdx((prev) => (prev + 1) % AFFIRMATIONS.length)
            }
          >
            <RefreshCw className="h-3 w-3 mr-1" />
            New affirmation
          </Button>
        </CardContent>
      </Card>

      {/* Breathing Exercise */}
      <Card className="border">
        <CardContent className="p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <Brain className="h-4 w-4 text-primary" />
            4-7-8 Breathing Exercise
          </h3>
          <div className="flex flex-col items-center gap-4">
            <div
              className={`relative w-28 h-28 rounded-full border-4 flex items-center justify-center transition-all duration-500 ${breathColors[breathPhase]}`}
            >
              <div
                className={`w-full h-full rounded-full absolute ${circleAnimClass[breathPhase]}`}
                style={{
                  background:
                    breathPhase === "inhale"
                      ? "radial-gradient(circle, oklch(0.7 0.15 145 / 0.3), transparent)"
                      : breathPhase === "exhale"
                        ? "radial-gradient(circle, oklch(0.65 0.12 240 / 0.3), transparent)"
                        : "transparent",
                }}
              />
              <div className="text-center z-10">
                <p className="text-lg font-display font-bold text-foreground">
                  {breathPhase !== "ready" ? breathTimer : ""}
                </p>
                <p className="text-xs text-muted-foreground">
                  {breathLabels[breathPhase]}
                </p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground text-center">
              {breathPhase === "ready"
                ? "Inhale 4s → Hold 7s → Exhale 8s"
                : breathPhase === "inhale"
                  ? "Slowly breathe in through your nose"
                  : breathPhase === "hold"
                    ? "Hold your breath gently"
                    : "Exhale completely through your mouth"}
            </p>
            <Button
              onClick={startBreathing}
              variant={breathPhase !== "ready" ? "destructive" : "default"}
              size="sm"
              data-ocid="mental.breathing.button"
            >
              {breathPhase !== "ready" ? "Stop" : "Start Breathing"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Mood Journal */}
      <Card className="border">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-primary" />
            How are you feeling?
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-4">
          <div className="flex gap-2 flex-wrap" data-ocid="mental.mood.select">
            {MOODS.map((mood) => (
              <button
                type="button"
                key={mood.value}
                onClick={() =>
                  setSelectedMood(mood.value === selectedMood ? "" : mood.value)
                }
                className={`flex flex-col items-center gap-1 p-2 rounded-xl border-2 transition-all ${
                  selectedMood === mood.value
                    ? `${mood.color} scale-105`
                    : "border-border hover:border-muted-foreground/30"
                }`}
                data-ocid={`mental.mood.${mood.value}.toggle`}
              >
                <span className="text-xl">{mood.emoji}</span>
                <span className="text-[10px] text-foreground">
                  {mood.label}
                </span>
              </button>
            ))}
          </div>
          <Textarea
            placeholder="How are you feeling today? Write a few words..."
            value={moodNote}
            onChange={(e) => setMoodNote(e.target.value)}
            className="min-h-[80px] resize-none"
            data-ocid="mental.journal.textarea"
          />
          <Button
            onClick={handleSaveMood}
            disabled={!selectedMood || createMood.isPending}
            className="w-full"
            data-ocid="mental.mood.submit_button"
          >
            {createMood.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Save Mood Entry
          </Button>
        </CardContent>
      </Card>

      {/* Recent moods */}
      <Card className="border">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-sm font-semibold text-foreground">
            Recent Entries
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          {isLoading ? (
            <div className="space-y-2" data-ocid="mental.loading_state">
              {["sk-1", "sk-2", "sk-3"].map((k) => (
                <Skeleton key={k} className="h-14 rounded-lg" />
              ))}
            </div>
          ) : recentMoods.length === 0 ? (
            <p
              className="text-sm text-muted-foreground text-center py-4"
              data-ocid="mental.empty_state"
            >
              No entries yet. Log your first mood above!
            </p>
          ) : (
            <div className="space-y-2">
              {recentMoods.map((entry, idx) => (
                <div
                  key={String(entry.id)}
                  className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/40 transition-colors"
                  data-ocid={`mental.mood.item.${idx + 1}`}
                >
                  <span className="text-xl flex-shrink-0">
                    {getMoodEmoji(entry.mood)}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="secondary" className="text-xs capitalize">
                        {entry.mood}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground">
                        {formatRelativeTime(entry.timestamp)}
                      </span>
                    </div>
                    {entry.note && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {entry.note}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
