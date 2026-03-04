import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Appointment,
  EmergencyContact,
  FamilyMember,
  FitnessLog,
  HealthMetrics,
  MealLog,
  Medication,
  MoodEntry,
  UserProfile,
  UserSettings,
} from "../backend.d";
import { useActor } from "./useActor";

// ─── Health Metrics ──────────────────────────────────────────────────────────

export function useHealthMetrics() {
  const { actor, isFetching } = useActor();
  return useQuery<HealthMetrics | null>({
    queryKey: ["healthMetrics"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getHealthMetrics();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateHealthMetrics() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (metrics: HealthMetrics) => {
      if (!actor) throw new Error("No actor");
      return actor.updateHealthMetrics(metrics);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["healthMetrics"] }),
  });
}

// ─── Medications ─────────────────────────────────────────────────────────────

export function useMedications() {
  const { actor, isFetching } = useActor();
  return useQuery<Medication[]>({
    queryKey: ["medications"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listMedications();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateMedication() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (med: Medication) => {
      if (!actor) throw new Error("No actor");
      return actor.createMedication(med);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["medications"] }),
  });
}

export function useUpdateMedication() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, med }: { id: bigint; med: Medication }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateMedication(id, med);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["medications"] }),
  });
}

export function useDeleteMedication() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteMedication(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["medications"] }),
  });
}

// ─── Appointments ─────────────────────────────────────────────────────────────

export function useAppointments() {
  const { actor, isFetching } = useActor();
  return useQuery<Appointment[]>({
    queryKey: ["appointments"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAppointments();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateAppointment() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (appt: Appointment) => {
      if (!actor) throw new Error("No actor");
      return actor.createAppointment(appt);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["appointments"] }),
  });
}

export function useDeleteAppointment() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteAppointment(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["appointments"] }),
  });
}

// ─── Family Members ───────────────────────────────────────────────────────────

export function useFamilyMembers() {
  const { actor, isFetching } = useActor();
  return useQuery<FamilyMember[]>({
    queryKey: ["familyMembers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listFamilyMembers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateFamilyMember() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (m: FamilyMember) => {
      if (!actor) throw new Error("No actor");
      return actor.createFamilyMember(m);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["familyMembers"] }),
  });
}

export function useUpdateFamilyMember() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, m }: { id: bigint; m: FamilyMember }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateFamilyMember(id, m);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["familyMembers"] }),
  });
}

export function useDeleteFamilyMember() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteFamilyMember(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["familyMembers"] }),
  });
}

// ─── Emergency Contacts ───────────────────────────────────────────────────────

export function useEmergencyContacts() {
  const { actor, isFetching } = useActor();
  return useQuery<EmergencyContact[]>({
    queryKey: ["emergencyContacts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listEmergencyContacts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateEmergencyContact() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (c: EmergencyContact) => {
      if (!actor) throw new Error("No actor");
      return actor.createEmergencyContact(c);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["emergencyContacts"] }),
  });
}

export function useDeleteEmergencyContact() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteEmergencyContact(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["emergencyContacts"] }),
  });
}

// ─── Mood Entries ─────────────────────────────────────────────────────────────

export function useMoodEntries() {
  const { actor, isFetching } = useActor();
  return useQuery<MoodEntry[]>({
    queryKey: ["moodEntries"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listMoodEntries();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateMoodEntry() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (e: MoodEntry) => {
      if (!actor) throw new Error("No actor");
      return actor.createMoodEntry(e);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["moodEntries"] }),
  });
}

// ─── Fitness Logs ─────────────────────────────────────────────────────────────

export function useFitnessLogs() {
  const { actor, isFetching } = useActor();
  return useQuery<FitnessLog[]>({
    queryKey: ["fitnessLogs"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listFitnessLogs();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateFitnessLog() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (log: FitnessLog) => {
      if (!actor) throw new Error("No actor");
      return actor.createFitnessLog(log);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["fitnessLogs"] }),
  });
}

// ─── Meal Logs ────────────────────────────────────────────────────────────────

export function useMealLogs() {
  const { actor, isFetching } = useActor();
  return useQuery<MealLog[]>({
    queryKey: ["mealLogs"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listMealLogs();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateMealLog() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (log: MealLog) => {
      if (!actor) throw new Error("No actor");
      return actor.createMealLog(log);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["mealLogs"] }),
  });
}

// ─── User Settings ────────────────────────────────────────────────────────────

export function useUserSettings() {
  const { actor, isFetching } = useActor();
  return useQuery<UserSettings | null>({
    queryKey: ["userSettings"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getUserSettings();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateUserSettings() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (settings: UserSettings) => {
      if (!actor) throw new Error("No actor");
      return actor.updateUserSettings(settings);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["userSettings"] }),
  });
}

// ─── User Profile ─────────────────────────────────────────────────────────────

export function useUserProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["userProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveUserProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (profile: UserProfile) => {
      if (!actor) throw new Error("No actor");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["userProfile"] }),
  });
}
