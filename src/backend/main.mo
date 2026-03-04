import Map "mo:core/Map";
import Array "mo:core/Array";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Initialize the user system state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type Id = Nat;
  type MedicationId = Id;
  type AppointmentId = Id;
  type FamilyMemberId = Id;
  type EmergencyContactId = Id;
  type MoodEntryId = Id;
  type FitnessLogId = Id;
  type MealLogId = Id;

  public type UserProfile = {
    name : Text;
  };

  public type Medication = {
    id : MedicationId;
    name : Text;
    dosage : Text;
    frequency : Text;
    nextDoseTime : Text;
    notes : Text;
    isTaken : Bool;
  };

  public type Appointment = {
    id : AppointmentId;
    doctorName : Text;
    specialty : Text;
    date : Text;
    time : Text;
    reason : Text;
    status : Text;
  };

  public type FamilyMember = {
    id : FamilyMemberId;
    name : Text;
    relation : Text;
    role : Text;
    sharingEnabled : Bool;
  };

  public type EmergencyContact = {
    id : EmergencyContactId;
    name : Text;
    relation : Text;
    phone : Text;
  };

  public type MoodEntry = {
    id : MoodEntryId;
    mood : Text;
    note : Text;
    timestamp : Time.Time;
  };

  public type FitnessLog = {
    id : FitnessLogId;
    date : Text;
    steps : Nat;
    goalMet : Bool;
  };

  public type MealLog = {
    id : MealLogId;
    date : Text;
    foodName : Text;
    calories : Nat;
    protein : Nat;
    carbs : Nat;
    fat : Nat;
  };

  public type HealthMetrics = {
    heartRate : Nat;
    steps : Nat;
    waterIntake : Nat;
    sleepHours : Nat;
  };

  public type UserSettings = {
    theme : Text;
    darkMode : Bool;
  };

  var nextMedicationId = 0;
  var nextAppointmentId = 0;
  var nextFamilyMemberId = 0;
  var nextEmergencyContactId = 0;
  var nextMoodEntryId = 0;
  var nextFitnessLogId = 0;
  var nextMealLogId = 0;

  let userProfiles = Map.empty<Principal, UserProfile>();
  let medications = Map.empty<Principal, Map.Map<MedicationId, Medication>>();
  let appointments = Map.empty<Principal, Map.Map<AppointmentId, Appointment>>();
  let familyMembers = Map.empty<Principal, Map.Map<FamilyMemberId, FamilyMember>>();
  let emergencyContacts = Map.empty<Principal, Map.Map<EmergencyContactId, EmergencyContact>>();
  let moodEntries = Map.empty<Principal, Map.Map<MoodEntryId, MoodEntry>>();
  let fitnessLogs = Map.empty<Principal, Map.Map<FitnessLogId, FitnessLog>>();
  let mealLogs = Map.empty<Principal, Map.Map<MealLogId, MealLog>>();
  let healthMetrics = Map.empty<Principal, HealthMetrics>();
  let userSettings = Map.empty<Principal, UserSettings>();

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Medications
  public shared ({ caller }) func createMedication(medication : Medication) : async MedicationId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    let id = nextMedicationId;
    nextMedicationId += 1;

    let newMedication = {
      id;
      name = medication.name;
      dosage = medication.dosage;
      frequency = medication.frequency;
      nextDoseTime = medication.nextDoseTime;
      notes = medication.notes;
      isTaken = medication.isTaken;
    };

    let userMedications = switch (medications.get(caller)) {
      case (null) {
        let newMap = Map.empty<MedicationId, Medication>();
        medications.add(caller, newMap);
        newMap;
      };
      case (?map) { map };
    };

    userMedications.add(id, newMedication);
    id;
  };

  public shared ({ caller }) func updateMedication(id : MedicationId, updatedMedication : Medication) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    let userMedications = getUserMedicationMap(caller);
    if (userMedications.containsKey(id)) {
      userMedications.add(id, updatedMedication);
    } else {
      Runtime.trap("Medication not found");
    };
  };

  public query ({ caller }) func getMedication(id : MedicationId) : async Medication {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    let userMedications = getUserMedicationMap(caller);
    switch (userMedications.get(id)) {
      case (null) { Runtime.trap("Medication not found") };
      case (?medication) { medication };
    };
  };

  public query ({ caller }) func listMedications() : async [Medication] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    getUserMedicationMap(caller).values().toArray();
  };

  public shared ({ caller }) func deleteMedication(id : MedicationId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    let userMedications = getUserMedicationMap(caller);
    if (userMedications.containsKey(id)) {
      userMedications.remove(id);
    } else {
      Runtime.trap("Medication not found");
    };
  };

  // Appointments
  public shared ({ caller }) func createAppointment(appointment : Appointment) : async AppointmentId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    let id = nextAppointmentId;
    nextAppointmentId += 1;

    let newAppointment = {
      id;
      doctorName = appointment.doctorName;
      specialty = appointment.specialty;
      date = appointment.date;
      time = appointment.time;
      reason = appointment.reason;
      status = appointment.status;
    };

    let userAppointments = switch (appointments.get(caller)) {
      case (null) {
        let newMap = Map.empty<AppointmentId, Appointment>();
        appointments.add(caller, newMap);
        newMap;
      };
      case (?map) { map };
    };

    userAppointments.add(id, newAppointment);
    id;
  };

  public shared ({ caller }) func updateAppointment(id : AppointmentId, updatedAppointment : Appointment) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    let userAppointments = getUserAppointmentMap(caller);
    if (userAppointments.containsKey(id)) {
      userAppointments.add(id, updatedAppointment);
    } else {
      Runtime.trap("Appointment not found");
    };
  };

  public query ({ caller }) func getAppointment(id : AppointmentId) : async Appointment {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    let userAppointments = getUserAppointmentMap(caller);
    switch (userAppointments.get(id)) {
      case (null) { Runtime.trap("Appointment not found") };
      case (?appointment) { appointment };
    };
  };

  public query ({ caller }) func listAppointments() : async [Appointment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    getUserAppointmentMap(caller).values().toArray();
  };

  public shared ({ caller }) func deleteAppointment(id : AppointmentId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    let userAppointments = getUserAppointmentMap(caller);
    if (userAppointments.containsKey(id)) {
      userAppointments.remove(id);
    } else {
      Runtime.trap("Appointment not found");
    };
  };

  // Family Members
  public shared ({ caller }) func createFamilyMember(familyMember : FamilyMember) : async FamilyMemberId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    let id = nextFamilyMemberId;
    nextFamilyMemberId += 1;

    let newFamilyMember = {
      id;
      name = familyMember.name;
      relation = familyMember.relation;
      role = familyMember.role;
      sharingEnabled = familyMember.sharingEnabled;
    };

    let userFamilyMembers = switch (familyMembers.get(caller)) {
      case (null) {
        let newMap = Map.empty<FamilyMemberId, FamilyMember>();
        familyMembers.add(caller, newMap);
        newMap;
      };
      case (?map) { map };
    };

    userFamilyMembers.add(id, newFamilyMember);
    id;
  };

  public shared ({ caller }) func updateFamilyMember(id : FamilyMemberId, updatedFamilyMember : FamilyMember) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    let userFamilyMembers = getUserFamilyMemberMap(caller);
    if (userFamilyMembers.containsKey(id)) {
      userFamilyMembers.add(id, updatedFamilyMember);
    } else {
      Runtime.trap("Family member not found");
    };
  };

  public query ({ caller }) func getFamilyMember(id : FamilyMemberId) : async FamilyMember {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    let userFamilyMembers = getUserFamilyMemberMap(caller);
    switch (userFamilyMembers.get(id)) {
      case (null) { Runtime.trap("Family member not found") };
      case (?familyMember) { familyMember };
    };
  };

  public query ({ caller }) func listFamilyMembers() : async [FamilyMember] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    getUserFamilyMemberMap(caller).values().toArray();
  };

  public shared ({ caller }) func deleteFamilyMember(id : FamilyMemberId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    let userFamilyMembers = getUserFamilyMemberMap(caller);
    if (userFamilyMembers.containsKey(id)) {
      userFamilyMembers.remove(id);
    } else {
      Runtime.trap("Family member not found");
    };
  };

  // Emergency Contacts
  public shared ({ caller }) func createEmergencyContact(contact : EmergencyContact) : async EmergencyContactId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    let id = nextEmergencyContactId;
    nextEmergencyContactId += 1;

    let newContact = {
      id;
      name = contact.name;
      relation = contact.relation;
      phone = contact.phone;
    };

    let userContacts = switch (emergencyContacts.get(caller)) {
      case (null) {
        let newMap = Map.empty<EmergencyContactId, EmergencyContact>();
        emergencyContacts.add(caller, newMap);
        newMap;
      };
      case (?map) { map };
    };

    userContacts.add(id, newContact);
    id;
  };

  public shared ({ caller }) func updateEmergencyContact(id : EmergencyContactId, updatedContact : EmergencyContact) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    let userContacts = getUserEmergencyContactMap(caller);
    if (userContacts.containsKey(id)) {
      userContacts.add(id, updatedContact);
    } else {
      Runtime.trap("Emergency contact not found");
    };
  };

  public query ({ caller }) func getEmergencyContact(id : EmergencyContactId) : async EmergencyContact {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    let userContacts = getUserEmergencyContactMap(caller);
    switch (userContacts.get(id)) {
      case (null) { Runtime.trap("Emergency contact not found") };
      case (?contact) { contact };
    };
  };

  public query ({ caller }) func listEmergencyContacts() : async [EmergencyContact] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    getUserEmergencyContactMap(caller).values().toArray();
  };

  public shared ({ caller }) func deleteEmergencyContact(id : EmergencyContactId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    let userContacts = getUserEmergencyContactMap(caller);
    if (userContacts.containsKey(id)) {
      userContacts.remove(id);
    } else {
      Runtime.trap("Emergency contact not found");
    };
  };

  // Mood Entries
  public shared ({ caller }) func createMoodEntry(moodEntry : MoodEntry) : async MoodEntryId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    let id = nextMoodEntryId;
    nextMoodEntryId += 1;

    let newMoodEntry = {
      id;
      mood = moodEntry.mood;
      note = moodEntry.note;
      timestamp = moodEntry.timestamp;
    };

    let userMoodEntries = switch (moodEntries.get(caller)) {
      case (null) {
        let newMap = Map.empty<MoodEntryId, MoodEntry>();
        moodEntries.add(caller, newMap);
        newMap;
      };
      case (?map) { map };
    };

    userMoodEntries.add(id, newMoodEntry);
    id;
  };

  public query ({ caller }) func listMoodEntries() : async [MoodEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    getUserMoodEntryMap(caller).values().toArray();
  };

  // Fitness Logs
  public shared ({ caller }) func createFitnessLog(fitnessLog : FitnessLog) : async FitnessLogId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    let id = nextFitnessLogId;
    nextFitnessLogId += 1;

    let newFitnessLog = {
      id;
      date = fitnessLog.date;
      steps = fitnessLog.steps;
      goalMet = fitnessLog.goalMet;
    };

    let userFitnessLogs = switch (fitnessLogs.get(caller)) {
      case (null) {
        let newMap = Map.empty<FitnessLogId, FitnessLog>();
        fitnessLogs.add(caller, newMap);
        newMap;
      };
      case (?map) { map };
    };

    userFitnessLogs.add(id, newFitnessLog);
    id;
  };

  public query ({ caller }) func listFitnessLogs() : async [FitnessLog] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    getUserFitnessLogMap(caller).values().toArray();
  };

  // Meal Logs
  public shared ({ caller }) func createMealLog(mealLog : MealLog) : async MealLogId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    let id = nextMealLogId;
    nextMealLogId += 1;

    let newMealLog = {
      id;
      date = mealLog.date;
      foodName = mealLog.foodName;
      calories = mealLog.calories;
      protein = mealLog.protein;
      carbs = mealLog.carbs;
      fat = mealLog.fat;
    };

    let userMealLogs = switch (mealLogs.get(caller)) {
      case (null) {
        let newMap = Map.empty<MealLogId, MealLog>();
        mealLogs.add(caller, newMap);
        newMap;
      };
      case (?map) { map };
    };

    userMealLogs.add(id, newMealLog);
    id;
  };

  public query ({ caller }) func listMealLogs() : async [MealLog] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    getUserMealLogMap(caller).values().toArray();
  };

  // Health Metrics
  public shared ({ caller }) func updateHealthMetrics(metrics : HealthMetrics) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    healthMetrics.add(caller, metrics);
  };

  public query ({ caller }) func getHealthMetrics() : async ?HealthMetrics {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    healthMetrics.get(caller);
  };

  // User Settings
  public shared ({ caller }) func updateUserSettings(settings : UserSettings) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    userSettings.add(caller, settings);
  };

  public query ({ caller }) func getUserSettings() : async ?UserSettings {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    userSettings.get(caller);
  };

  // Helper functions to retrieve user-specific maps
  func getUserMedicationMap(caller : Principal) : Map.Map<MedicationId, Medication> {
    switch (medications.get(caller)) {
      case (null) {
        let newMap = Map.empty<MedicationId, Medication>();
        medications.add(caller, newMap);
        newMap;
      };
      case (?map) { map };
    };
  };

  func getUserAppointmentMap(caller : Principal) : Map.Map<AppointmentId, Appointment> {
    switch (appointments.get(caller)) {
      case (null) {
        let newMap = Map.empty<AppointmentId, Appointment>();
        appointments.add(caller, newMap);
        newMap;
      };
      case (?map) { map };
    };
  };

  func getUserFamilyMemberMap(caller : Principal) : Map.Map<FamilyMemberId, FamilyMember> {
    switch (familyMembers.get(caller)) {
      case (null) {
        let newMap = Map.empty<FamilyMemberId, FamilyMember>();
        familyMembers.add(caller, newMap);
        newMap;
      };
      case (?map) { map };
    };
  };

  func getUserEmergencyContactMap(caller : Principal) : Map.Map<EmergencyContactId, EmergencyContact> {
    switch (emergencyContacts.get(caller)) {
      case (null) {
        let newMap = Map.empty<EmergencyContactId, EmergencyContact>();
        emergencyContacts.add(caller, newMap);
        newMap;
      };
      case (?map) { map };
    };
  };

  func getUserMoodEntryMap(caller : Principal) : Map.Map<MoodEntryId, MoodEntry> {
    switch (moodEntries.get(caller)) {
      case (null) {
        let newMap = Map.empty<MoodEntryId, MoodEntry>();
        moodEntries.add(caller, newMap);
        newMap;
      };
      case (?map) { map };
    };
  };

  func getUserFitnessLogMap(caller : Principal) : Map.Map<FitnessLogId, FitnessLog> {
    switch (fitnessLogs.get(caller)) {
      case (null) {
        let newMap = Map.empty<FitnessLogId, FitnessLog>();
        fitnessLogs.add(caller, newMap);
        newMap;
      };
      case (?map) { map };
    };
  };

  func getUserMealLogMap(caller : Principal) : Map.Map<MealLogId, MealLog> {
    switch (mealLogs.get(caller)) {
      case (null) {
        let newMap = Map.empty<MealLogId, MealLog>();
        mealLogs.add(caller, newMap);
        newMap;
      };
      case (?map) { map };
    };
  };
};
