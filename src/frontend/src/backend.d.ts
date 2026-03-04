import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface UserProfile {
    name: string;
}
export interface MealLog {
    id: MealLogId;
    fat: bigint;
    carbs: bigint;
    date: string;
    calories: bigint;
    foodName: string;
    protein: bigint;
}
export type Time = bigint;
export type MedicationId = bigint;
export type EmergencyContactId = bigint;
export interface EmergencyContact {
    id: EmergencyContactId;
    relation: string;
    name: string;
    phone: string;
}
export interface HealthMetrics {
    waterIntake: bigint;
    steps: bigint;
    heartRate: bigint;
    sleepHours: bigint;
}
export type FitnessLogId = bigint;
export interface FamilyMember {
    id: FamilyMemberId;
    relation: string;
    name: string;
    role: string;
    sharingEnabled: boolean;
}
export type AppointmentId = bigint;
export interface MoodEntry {
    id: MoodEntryId;
    mood: string;
    note: string;
    timestamp: Time;
}
export type FamilyMemberId = bigint;
export interface UserSettings {
    theme: string;
    darkMode: boolean;
}
export interface Appointment {
    id: AppointmentId;
    status: string;
    date: string;
    time: string;
    specialty: string;
    doctorName: string;
    reason: string;
}
export interface FitnessLog {
    id: FitnessLogId;
    goalMet: boolean;
    date: string;
    steps: bigint;
}
export type MoodEntryId = bigint;
export interface Medication {
    id: MedicationId;
    dosage: string;
    name: string;
    nextDoseTime: string;
    notes: string;
    isTaken: boolean;
    frequency: string;
}
export type MealLogId = bigint;
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createAppointment(appointment: Appointment): Promise<AppointmentId>;
    createEmergencyContact(contact: EmergencyContact): Promise<EmergencyContactId>;
    createFamilyMember(familyMember: FamilyMember): Promise<FamilyMemberId>;
    createFitnessLog(fitnessLog: FitnessLog): Promise<FitnessLogId>;
    createMealLog(mealLog: MealLog): Promise<MealLogId>;
    createMedication(medication: Medication): Promise<MedicationId>;
    createMoodEntry(moodEntry: MoodEntry): Promise<MoodEntryId>;
    deleteAppointment(id: AppointmentId): Promise<void>;
    deleteEmergencyContact(id: EmergencyContactId): Promise<void>;
    deleteFamilyMember(id: FamilyMemberId): Promise<void>;
    deleteMedication(id: MedicationId): Promise<void>;
    getAppointment(id: AppointmentId): Promise<Appointment>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getEmergencyContact(id: EmergencyContactId): Promise<EmergencyContact>;
    getFamilyMember(id: FamilyMemberId): Promise<FamilyMember>;
    getHealthMetrics(): Promise<HealthMetrics | null>;
    getMedication(id: MedicationId): Promise<Medication>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUserSettings(): Promise<UserSettings | null>;
    isCallerAdmin(): Promise<boolean>;
    listAppointments(): Promise<Array<Appointment>>;
    listEmergencyContacts(): Promise<Array<EmergencyContact>>;
    listFamilyMembers(): Promise<Array<FamilyMember>>;
    listFitnessLogs(): Promise<Array<FitnessLog>>;
    listMealLogs(): Promise<Array<MealLog>>;
    listMedications(): Promise<Array<Medication>>;
    listMoodEntries(): Promise<Array<MoodEntry>>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateAppointment(id: AppointmentId, updatedAppointment: Appointment): Promise<void>;
    updateEmergencyContact(id: EmergencyContactId, updatedContact: EmergencyContact): Promise<void>;
    updateFamilyMember(id: FamilyMemberId, updatedFamilyMember: FamilyMember): Promise<void>;
    updateHealthMetrics(metrics: HealthMetrics): Promise<void>;
    updateMedication(id: MedicationId, updatedMedication: Medication): Promise<void>;
    updateUserSettings(settings: UserSettings): Promise<void>;
}
