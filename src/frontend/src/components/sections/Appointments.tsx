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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useAppointments,
  useCreateAppointment,
  useDeleteAppointment,
} from "@/hooks/useQueries";
import { Calendar, Clock, Filter, Loader2, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Appointment } from "../../backend.d";

const SPECIALTIES = [
  "General Physician",
  "Cardiologist",
  "Endocrinologist",
  "Neurologist",
  "Orthopedic",
  "Dermatologist",
  "Psychiatrist",
  "Gynecologist",
  "Ophthalmologist",
  "ENT Specialist",
];

const SAMPLE_APPOINTMENTS: Appointment[] = [
  {
    id: BigInt(1),
    doctorName: "Dr. Suresh Patel",
    specialty: "Cardiologist",
    date: "2026-03-15",
    time: "10:30",
    reason: "Routine cardiac checkup and ECG",
    status: "upcoming",
  },
  {
    id: BigInt(2),
    doctorName: "Dr. Anita Desai",
    specialty: "Endocrinologist",
    date: "2026-03-22",
    time: "14:00",
    reason: "HbA1c review and diabetes management",
    status: "upcoming",
  },
  {
    id: BigInt(3),
    doctorName: "Dr. Vikram Singh",
    specialty: "General Physician",
    date: "2026-02-10",
    time: "09:00",
    reason: "Annual health checkup",
    status: "completed",
  },
  {
    id: BigInt(4),
    doctorName: "Dr. Meena Krishnan",
    specialty: "Dermatologist",
    date: "2026-01-20",
    time: "16:30",
    reason: "Skin rash treatment follow-up",
    status: "completed",
  },
];

const STATUS_COLORS: Record<string, string> = {
  upcoming: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  completed:
    "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  cancelled: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
};

function formatDate(dateStr: string): string {
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(timeStr: string): string {
  const [h, m] = timeStr.split(":");
  const hour = Number.parseInt(h);
  const ampm = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${m} ${ampm}`;
}

export function Appointments() {
  const { data: appointments, isLoading } = useAppointments();
  const createAppt = useCreateAppointment();
  const deleteAppt = useDeleteAppointment();

  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("upcoming");
  const [specialtyFilter, setSpecialtyFilter] = useState("all");
  const [form, setForm] = useState({
    doctorName: "",
    specialty: "",
    date: "",
    time: "",
    reason: "",
  });

  const displayAppts =
    appointments && appointments.length > 0
      ? appointments
      : SAMPLE_APPOINTMENTS;

  const filtered = displayAppts
    .filter((a) => a.status === tab || tab === "all")
    .filter(
      (a) => specialtyFilter === "all" || a.specialty === specialtyFilter,
    );

  const handleBook = async () => {
    if (!form.doctorName || !form.date || !form.time) return;
    const newAppt: Appointment = {
      id: BigInt(Date.now()),
      doctorName: form.doctorName,
      specialty: form.specialty,
      date: form.date,
      time: form.time,
      reason: form.reason,
      status: "upcoming",
    };
    try {
      await createAppt.mutateAsync(newAppt);
      toast.success("Appointment booked successfully!");
      setOpen(false);
      setForm({
        doctorName: "",
        specialty: "",
        date: "",
        time: "",
        reason: "",
      });
    } catch {
      toast.error("Failed to book appointment");
    }
  };

  const handleDelete = async (id: bigint) => {
    try {
      await deleteAppt.mutateAsync(id);
      toast.success("Appointment removed");
    } catch {
      toast.error("Failed to delete appointment");
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-display font-bold text-foreground">
            Appointments
          </h2>
          <p className="text-sm text-muted-foreground">
            Manage your medical visits
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              size="sm"
              className="gap-1.5"
              data-ocid="appointments.book_button"
            >
              <Plus className="h-4 w-4" />
              Book
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Book Appointment</DialogTitle>
              <DialogDescription>
                Schedule a new medical appointment.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="appt-doctor">Doctor Name *</Label>
                <Input
                  id="appt-doctor"
                  placeholder="Dr. Full Name"
                  value={form.doctorName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, doctorName: e.target.value }))
                  }
                  data-ocid="appointments.doctor.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Specialty</Label>
                <Select
                  value={form.specialty}
                  onValueChange={(v) =>
                    setForm((p) => ({ ...p, specialty: v }))
                  }
                >
                  <SelectTrigger data-ocid="appointments.specialty.select">
                    <SelectValue placeholder="Select specialty..." />
                  </SelectTrigger>
                  <SelectContent>
                    {SPECIALTIES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="appt-date">Date *</Label>
                  <Input
                    id="appt-date"
                    type="date"
                    value={form.date}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, date: e.target.value }))
                    }
                    data-ocid="appointments.date.input"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="appt-time">Time *</Label>
                  <Input
                    id="appt-time"
                    type="time"
                    value={form.time}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, time: e.target.value }))
                    }
                    data-ocid="appointments.time.input"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="appt-reason">Reason for Visit</Label>
                <Input
                  id="appt-reason"
                  placeholder="Brief description of your visit"
                  value={form.reason}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, reason: e.target.value }))
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setOpen(false)}
                data-ocid="appointments.cancel_button"
              >
                Cancel
              </Button>
              <Button
                onClick={handleBook}
                disabled={createAppt.isPending}
                data-ocid="appointments.submit_button"
              >
                {createAppt.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Book Appointment
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        <Tabs value={tab} onValueChange={setTab} className="flex-1">
          <TabsList className="w-full">
            <TabsTrigger
              value="upcoming"
              className="flex-1 text-xs"
              data-ocid="appointments.upcoming.tab"
            >
              Upcoming
            </TabsTrigger>
            <TabsTrigger
              value="completed"
              className="flex-1 text-xs"
              data-ocid="appointments.completed.tab"
            >
              Past
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <Select value={specialtyFilter} onValueChange={setSpecialtyFilter}>
          <SelectTrigger
            className="w-32 h-9 text-xs"
            data-ocid="appointments.filter.select"
          >
            <Filter className="h-3 w-3 mr-1" />
            <SelectValue placeholder="All" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            {SPECIALTIES.map((s) => (
              <SelectItem key={s} value={s} className="text-xs">
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Appointments list */}
      {isLoading ? (
        <div className="space-y-3" data-ocid="appointments.loading_state">
          {["sk-1", "sk-2", "sk-3"].map((k) => (
            <Skeleton key={k} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="text-center py-12 text-muted-foreground"
          data-ocid="appointments.empty_state"
        >
          <Calendar className="h-10 w-10 mx-auto mb-2 opacity-30" />
          <p className="text-sm">No appointments found.</p>
        </div>
      ) : (
        <div className="space-y-3" data-ocid="appointments.list">
          {filtered.map((appt, idx) => (
            <Card
              key={String(appt.id)}
              className="border"
              data-ocid={`appointments.item.${idx + 1}`}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-3 flex-1 min-w-0">
                    <div
                      className={`p-2 rounded-lg flex-shrink-0 ${
                        appt.status === "upcoming"
                          ? "bg-blue-100 dark:bg-blue-950/40"
                          : "bg-muted"
                      }`}
                    >
                      <Calendar
                        className={`h-4 w-4 ${appt.status === "upcoming" ? "text-blue-600" : "text-muted-foreground"}`}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-sm text-foreground">
                          {appt.doctorName}
                        </p>
                        <span
                          className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full capitalize ${STATUS_COLORS[appt.status] ?? ""}`}
                        >
                          {appt.status}
                        </span>
                      </div>
                      {appt.specialty && (
                        <Badge variant="outline" className="text-xs mt-0.5">
                          {appt.specialty}
                        </Badge>
                      )}
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(appt.date)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatTime(appt.time)}
                        </span>
                      </div>
                      {appt.reason && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                          {appt.reason}
                        </p>
                      )}
                    </div>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-destructive hover:text-destructive flex-shrink-0"
                    onClick={() => handleDelete(appt.id)}
                    disabled={deleteAppt.isPending}
                    data-ocid={`appointments.delete_button.${idx + 1}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
