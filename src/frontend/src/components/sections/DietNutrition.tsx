import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useCreateMealLog, useMealLogs } from "@/hooks/useQueries";
import { Loader2, Plus, UtensilsCrossed } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { MealLog } from "../../backend.d";

const CALORIE_GOAL = 2000;
const PROTEIN_GOAL = 60;
const CARBS_GOAL = 250;
const FAT_GOAL = 65;

interface FoodSuggestion {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

const INDIAN_FOODS: FoodSuggestion[] = [
  { name: "Dal Tadka (1 cup)", calories: 180, protein: 12, carbs: 28, fat: 5 },
  {
    name: "Steamed Rice (1 cup)",
    calories: 206,
    protein: 4,
    carbs: 44,
    fat: 0,
  },
  { name: "Roti (2 pieces)", calories: 140, protein: 4, carbs: 30, fat: 1 },
  {
    name: "Paneer Bhurji (100g)",
    calories: 265,
    protein: 18,
    carbs: 8,
    fat: 18,
  },
  {
    name: "Sabzi / Mixed Vegs (1 cup)",
    calories: 120,
    protein: 4,
    carbs: 18,
    fat: 4,
  },
  { name: "Idli (2 pieces)", calories: 130, protein: 4, carbs: 26, fat: 1 },
  {
    name: "Masala Dosa (1 piece)",
    calories: 210,
    protein: 5,
    carbs: 38,
    fat: 5,
  },
  {
    name: "Chicken Biryani (1 cup)",
    calories: 380,
    protein: 28,
    carbs: 45,
    fat: 10,
  },
  {
    name: "Curd / Yogurt (1 cup)",
    calories: 100,
    protein: 8,
    carbs: 12,
    fat: 2,
  },
  { name: "Sambar (1 cup)", calories: 95, protein: 6, carbs: 14, fat: 2 },
];

const SAMPLE_MEALS: MealLog[] = [
  {
    id: BigInt(1),
    date: new Date().toISOString().split("T")[0],
    foodName: "Dal Tadka (1 cup)",
    calories: BigInt(180),
    protein: BigInt(12),
    carbs: BigInt(28),
    fat: BigInt(5),
  },
  {
    id: BigInt(2),
    date: new Date().toISOString().split("T")[0],
    foodName: "Steamed Rice (1 cup)",
    calories: BigInt(206),
    protein: BigInt(4),
    carbs: BigInt(44),
    fat: BigInt(0),
  },
  {
    id: BigInt(3),
    date: new Date().toISOString().split("T")[0],
    foodName: "Roti (2 pieces)",
    calories: BigInt(140),
    protein: BigInt(4),
    carbs: BigInt(30),
    fat: BigInt(1),
  },
];

export function DietNutrition() {
  const { data: mealLogs, isLoading } = useMealLogs();
  const createMeal = useCreateMealLog();

  const [open, setOpen] = useState(false);
  const [selectedFood, setSelectedFood] = useState("");
  const [customFood, setCustomFood] = useState({
    name: "",
    calories: "",
    protein: "",
    carbs: "",
    fat: "",
  });
  const [mode, setMode] = useState<"suggest" | "custom">("suggest");

  const today = new Date().toISOString().split("T")[0];
  const allMeals = mealLogs && mealLogs.length > 0 ? mealLogs : SAMPLE_MEALS;
  const todayMeals = allMeals.filter((m) => m.date === today);

  const totalCals = todayMeals.reduce((s, m) => s + Number(m.calories), 0);
  const totalProtein = todayMeals.reduce((s, m) => s + Number(m.protein), 0);
  const totalCarbs = todayMeals.reduce((s, m) => s + Number(m.carbs), 0);
  const totalFat = todayMeals.reduce((s, m) => s + Number(m.fat), 0);

  const handleAddMeal = async () => {
    let foodData: FoodSuggestion | null = null;
    if (mode === "suggest") {
      foodData = INDIAN_FOODS.find((f) => f.name === selectedFood) ?? null;
    } else {
      if (!customFood.name || !customFood.calories) return;
      foodData = {
        name: customFood.name,
        calories: Number.parseInt(customFood.calories) || 0,
        protein: Number.parseInt(customFood.protein) || 0,
        carbs: Number.parseInt(customFood.carbs) || 0,
        fat: Number.parseInt(customFood.fat) || 0,
      };
    }

    if (!foodData) return;

    const newMeal: MealLog = {
      id: BigInt(Date.now()),
      date: today,
      foodName: foodData.name,
      calories: BigInt(foodData.calories),
      protein: BigInt(foodData.protein),
      carbs: BigInt(foodData.carbs),
      fat: BigInt(foodData.fat),
    };

    try {
      await createMeal.mutateAsync(newMeal);
      toast.success(`${foodData.name} added to your log!`);
      setOpen(false);
      setSelectedFood("");
      setCustomFood({
        name: "",
        calories: "",
        protein: "",
        carbs: "",
        fat: "",
      });
    } catch {
      toast.error("Failed to log meal");
    }
  };

  const calsPct = Math.min(100, Math.round((totalCals / CALORIE_GOAL) * 100));
  const proteinPct = Math.min(
    100,
    Math.round((totalProtein / PROTEIN_GOAL) * 100),
  );
  const carbsPct = Math.min(100, Math.round((totalCarbs / CARBS_GOAL) * 100));
  const fatPct = Math.min(100, Math.round((totalFat / FAT_GOAL) * 100));

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-display font-bold text-foreground">
            Diet & Nutrition
          </h2>
          <p className="text-sm text-muted-foreground">Today's food diary</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              size="sm"
              className="gap-1.5"
              data-ocid="diet.add_meal_button"
            >
              <Plus className="h-4 w-4" />
              Add Meal
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Log a Meal</DialogTitle>
              <DialogDescription>
                Choose from Indian food suggestions or enter custom details.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={mode === "suggest" ? "default" : "outline"}
                  onClick={() => setMode("suggest")}
                  className="flex-1"
                >
                  Suggestions
                </Button>
                <Button
                  size="sm"
                  variant={mode === "custom" ? "default" : "outline"}
                  onClick={() => setMode("custom")}
                  className="flex-1"
                >
                  Custom
                </Button>
              </div>

              {mode === "suggest" ? (
                <div className="space-y-1.5">
                  <Label>Select Food</Label>
                  <Select value={selectedFood} onValueChange={setSelectedFood}>
                    <SelectTrigger data-ocid="diet.food.select">
                      <SelectValue placeholder="Choose a food..." />
                    </SelectTrigger>
                    <SelectContent>
                      {INDIAN_FOODS.map((food) => (
                        <SelectItem key={food.name} value={food.name}>
                          {food.name} — {food.calories} kcal
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {selectedFood &&
                    (() => {
                      const f = INDIAN_FOODS.find(
                        (x) => x.name === selectedFood,
                      );
                      if (!f) return null;
                      return (
                        <div className="grid grid-cols-3 gap-2 mt-2">
                          <div className="text-center p-2 bg-muted rounded-lg">
                            <p className="text-xs text-muted-foreground">
                              Protein
                            </p>
                            <p className="text-sm font-bold">{f.protein}g</p>
                          </div>
                          <div className="text-center p-2 bg-muted rounded-lg">
                            <p className="text-xs text-muted-foreground">
                              Carbs
                            </p>
                            <p className="text-sm font-bold">{f.carbs}g</p>
                          </div>
                          <div className="text-center p-2 bg-muted rounded-lg">
                            <p className="text-xs text-muted-foreground">Fat</p>
                            <p className="text-sm font-bold">{f.fat}g</p>
                          </div>
                        </div>
                      );
                    })()}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label>Food Name *</Label>
                    <Input
                      placeholder="e.g. Grilled Chicken"
                      value={customFood.name}
                      onChange={(e) =>
                        setCustomFood((p) => ({ ...p, name: e.target.value }))
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1.5">
                      <Label>Calories (kcal) *</Label>
                      <Input
                        type="number"
                        placeholder="0"
                        value={customFood.calories}
                        onChange={(e) =>
                          setCustomFood((p) => ({
                            ...p,
                            calories: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Protein (g)</Label>
                      <Input
                        type="number"
                        placeholder="0"
                        value={customFood.protein}
                        onChange={(e) =>
                          setCustomFood((p) => ({
                            ...p,
                            protein: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Carbs (g)</Label>
                      <Input
                        type="number"
                        placeholder="0"
                        value={customFood.carbs}
                        onChange={(e) =>
                          setCustomFood((p) => ({
                            ...p,
                            carbs: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Fat (g)</Label>
                      <Input
                        type="number"
                        placeholder="0"
                        value={customFood.fat}
                        onChange={(e) =>
                          setCustomFood((p) => ({ ...p, fat: e.target.value }))
                        }
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setOpen(false)}
                data-ocid="diet.cancel_button"
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddMeal}
                disabled={
                  createMeal.isPending ||
                  (mode === "suggest" ? !selectedFood : !customFood.name)
                }
                data-ocid="diet.submit_button"
              >
                {createMeal.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Log Meal
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Calorie Summary */}
      <Card className="border">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-foreground">
              Calories Today
            </h3>
            <span className="text-xs text-muted-foreground">
              {totalCals} / {CALORIE_GOAL} kcal
            </span>
          </div>
          <Progress value={calsPct} className="h-3 mb-1" />
          <p className="text-xs text-muted-foreground text-right">
            {calsPct}% of daily goal
          </p>

          <div className="grid grid-cols-3 gap-3 mt-4">
            <MacroBar
              label="Protein"
              value={totalProtein}
              goal={PROTEIN_GOAL}
              unit="g"
              color="bg-blue-500"
              pct={proteinPct}
            />
            <MacroBar
              label="Carbs"
              value={totalCarbs}
              goal={CARBS_GOAL}
              unit="g"
              color="bg-amber-500"
              pct={carbsPct}
            />
            <MacroBar
              label="Fat"
              value={totalFat}
              goal={FAT_GOAL}
              unit="g"
              color="bg-red-400"
              pct={fatPct}
            />
          </div>
        </CardContent>
      </Card>

      {/* Today's meal list */}
      <Card className="border">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-sm font-semibold text-foreground">
            Today's Meals
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          {isLoading ? (
            <div className="space-y-2" data-ocid="diet.loading_state">
              {["sk-1", "sk-2", "sk-3"].map((k) => (
                <Skeleton key={k} className="h-12 rounded-lg" />
              ))}
            </div>
          ) : todayMeals.length === 0 ? (
            <div
              className="text-center py-8 text-muted-foreground"
              data-ocid="diet.empty_state"
            >
              <UtensilsCrossed className="h-10 w-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No meals logged yet today.</p>
            </div>
          ) : (
            <div className="space-y-2" data-ocid="diet.meal.list">
              {todayMeals.map((meal, idx) => (
                <div
                  key={String(meal.id)}
                  className="flex items-center justify-between py-2 border-b border-border last:border-0"
                  data-ocid={`diet.meal.item.${idx + 1}`}
                >
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {meal.foodName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      P:{Number(meal.protein)}g · C:{Number(meal.carbs)}g · F:
                      {Number(meal.fat)}g
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-foreground">
                    {Number(meal.calories)} kcal
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function MacroBar({
  label,
  value,
  goal,
  unit,
  color,
  pct,
}: {
  label: string;
  value: number;
  goal: number;
  unit: string;
  color: string;
  pct: number;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium text-foreground">
          {value}
          {unit}
        </span>
      </div>
      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-[10px] text-muted-foreground">
        of {goal}
        {unit}
      </span>
    </div>
  );
}
