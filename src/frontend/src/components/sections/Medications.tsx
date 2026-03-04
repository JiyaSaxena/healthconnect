import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  useCreateMedication,
  useDeleteMedication,
  useMedications,
  useUpdateMedication,
} from "@/hooks/useQueries";
import { Bell, Check, Loader2, Pill, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Medication } from "../../backend.d";

const EMPTY_FORM = {
  name: "",
  dosage: "",
  frequency: "",
  nextDoseTime: "",
  notes: "",
};

export function Medications() {
  const { data: medications, isLoading } = useMedications();
  const createMed = useCreateMedication();
  const updateMed = useUpdateMedication();
  const deleteMed = useDeleteMedication();

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const handleAdd = async () => {
    if (!form.name || !form.dosage) return;
    const newMed: Medication = {
      id: BigInt(Date.now()),
      name: form.name,
      dosage: form.dosage,
      frequency: form.frequency,
      nextDoseTime: form.nextDoseTime,
      notes: form.notes,
      isTaken: false,
    };
    try {
      await createMed.mutateAsync(newMed);
      toast.success("Medication added successfully");
      setOpen(false);
      setForm(EMPTY_FORM);
    } catch {
      toast.error("Failed to add medication");
    }
  };

  const handleMarkTaken = async (med: Medication) => {
    try {
      await updateMed.mutateAsync({
        id: med.id,
        med: { ...med, isTaken: !med.isTaken },
      });
      toast.success(
        med.isTaken ? "Marked as not taken" : "Marked as taken! 💊",
      );
    } catch {
      toast.error("Failed to update medication");
    }
  };

  const handleDelete = async (id: bigint) => {
    try {
      await deleteMed.mutateAsync(id);
      toast.success("Medication removed");
    } catch {
      toast.error("Failed to delete medication");
    }
  };

  const sampleMeds: Medication[] = [
    {
      id: BigInt(1),
      name: "Metformin",
      dosage: "500mg",
      frequency: "Twice daily",
      nextDoseTime: "2:00 PM",
      notes: "Take with food. refill soon",
      isTaken: true,
    },
    {
      id: BigInt(2),
      name: "Lisinopril",
      dosage: "10mg",
      frequency: "Once daily",
      nextDoseTime: "8:00 PM",
      notes: "For blood pressure",
      isTaken: false,
    },
    {
      id: BigInt(3),
      name: "Vitamin D3",
      dosage: "2000 IU",
      frequency: "Once daily",
      nextDoseTime: "9:00 AM",
      notes: "With breakfast",
      isTaken: false,
    },
  ];

  const displayMeds =
    medications && medications.length > 0 ? medications : sampleMeds;

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-display font-bold text-foreground">
            Medications
          </h2>
          <p className="text-sm text-muted-foreground">
            Track your daily medications
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              size="sm"
              className="gap-1.5"
              data-ocid="medications.add_button"
            >
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Medication</DialogTitle>
              <DialogDescription>
                Add a new medication to your schedule.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="med-name">Medication Name *</Label>
                <Input
                  id="med-name"
                  placeholder="e.g. Aspirin"
                  value={form.name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, name: e.target.value }))
                  }
                  data-ocid="medications.name.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="med-dosage">Dosage *</Label>
                <Input
                  id="med-dosage"
                  placeholder="e.g. 100mg"
                  value={form.dosage}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, dosage: e.target.value }))
                  }
                  data-ocid="medications.dosage.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="med-freq">Frequency</Label>
                <Input
                  id="med-freq"
                  placeholder="e.g. Once daily"
                  value={form.frequency}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, frequency: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="med-time">Next Dose Time</Label>
                <Input
                  id="med-time"
                  type="time"
                  value={form.nextDoseTime}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, nextDoseTime: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="med-notes">Notes</Label>
                <Input
                  id="med-notes"
                  placeholder="e.g. Take with food"
                  value={form.notes}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, notes: e.target.value }))
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setOpen(false)}
                data-ocid="medications.cancel_button"
              >
                Cancel
              </Button>
              <Button
                onClick={handleAdd}
                disabled={createMed.isPending}
                data-ocid="medications.submit_button"
              >
                {createMed.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Add Medication
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="space-y-3" data-ocid="medications.loading_state">
          {["sk-1", "sk-2", "sk-3"].map((k) => (
            <Skeleton key={k} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-3" data-ocid="medications.list">
          {displayMeds.map((med, idx) => (
            <Card
              key={String(med.id)}
              className={`border transition-all ${med.isTaken ? "opacity-60" : ""}`}
              data-ocid={`medications.item.${idx + 1}`}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div
                      className={`p-2 rounded-lg flex-shrink-0 ${med.isTaken ? "bg-muted" : "bg-primary/10"}`}
                    >
                      <Pill
                        className={`h-4 w-4 ${med.isTaken ? "text-muted-foreground" : "text-primary"}`}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p
                          className={`font-semibold text-sm truncate ${med.isTaken ? "line-through text-muted-foreground" : "text-foreground"}`}
                        >
                          {med.name}
                        </p>
                        {med.notes.toLowerCase().includes("refill") && (
                          <Badge
                            variant="destructive"
                            className="text-xs flex items-center gap-1"
                          >
                            <Bell className="h-2.5 w-2.5" /> Refill Soon
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {med.dosage} · {med.frequency}
                      </p>
                      {med.nextDoseTime && (
                        <p className="text-xs text-primary mt-0.5">
                          Next: {med.nextDoseTime}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button
                      size="sm"
                      variant={med.isTaken ? "outline" : "default"}
                      className="h-8 px-2.5 text-xs"
                      onClick={() => handleMarkTaken(med)}
                      disabled={updateMed.isPending}
                    >
                      <Check className="h-3.5 w-3.5 mr-1" />
                      {med.isTaken ? "Undo" : "Take"}
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => handleDelete(med.id)}
                      disabled={deleteMed.isPending}
                      data-ocid={`medications.delete_button.${idx + 1}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {displayMeds.length === 0 && (
            <div
              className="text-center py-12 text-muted-foreground"
              data-ocid="medications.empty_state"
            >
              <Pill className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No medications added yet.</p>
              <p className="text-xs mt-1">
                Tap "Add" to start tracking your medications.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
