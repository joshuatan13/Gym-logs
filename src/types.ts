// Domain model for Lift Log.

// Coarse muscle groups used for balance analysis & time-aware suggestions.
export type Muscle =
  | "chest"
  | "back"
  | "lats"
  | "shoulders"
  | "biceps"
  | "triceps"
  | "quads"
  | "hamstrings"
  | "glutes"
  | "calves"
  | "adductors"
  | "abductors"
  | "core"
  | "lower_back"
  | "hip_flexors"
  | "mobility";

// How an exercise functions in a session. "corrective" = back/hip rehab work
// that Joshua wants to keep progressing despite chronic back pain.
export type ExerciseKind = "warmup" | "main" | "corrective" | "cardio";

export interface Exercise {
  id: string;
  name: string;
  /** Original code from the spreadsheet, e.g. "A1", "W2", "C1". */
  code?: string;
  kind: ExerciseKind;
  muscles: Muscle[];
  defaultSets: number;
  /** Free-form target reps, e.g. "10", "10es", "30s". */
  defaultReps: string;
  /** Target load / cue, e.g. "120 plate", "55lbs db". */
  load?: string;
  notes?: string;
  /** Estimated minutes to complete (incl. rest) — drives the time budget. */
  minutes: number;
  /** True for the back/hip rehab work that should be prioritized. */
  backCare?: boolean;
}

export interface ExerciseBlock {
  /** e.g. "Warm Up", "Superset #1". */
  title: string;
  exerciseIds: string[];
}

export type WorkoutType =
  | "upper1"
  | "lower1"
  | "upper2"
  | "lower2"
  | "cardio"
  | "mobility";

export interface WorkoutTemplate {
  type: WorkoutType;
  name: string;
  blurb: string;
  blocks: ExerciseBlock[];
  /** Rough full-session length, minutes. */
  fullMinutes: number;
}

// ---- Logging ----

export interface SetEntry {
  weight: string; // free-form to allow "120 plate", "bw", etc.
  reps: string;
  done: boolean;
}

export interface LoggedExercise {
  exerciseId: string;
  /** Snapshot of the name in case the catalog changes later. */
  name: string;
  muscles: Muscle[];
  sets: SetEntry[];
  skipped?: boolean;
}

export interface Session {
  id: string;
  /** ISO date (yyyy-mm-dd) the session was performed. */
  date: string;
  workoutType: WorkoutType | "quick";
  /** Label shown in history, e.g. "Upper Body #1" or "Quick · 25 min". */
  label: string;
  durationMin?: number;
  backPainBefore?: number; // 0-10
  backPainAfter?: number; // 0-10
  energy?: number; // 1-5
  notes?: string;
  exercises: LoggedExercise[];
  createdAt: number;
}

export type CoachRole = "user" | "assistant";
export interface CoachMessage {
  role: CoachRole;
  content: string;
  ts: number;
}

export interface Settings {
  apiKey: string;
  model: string;
  units: "lb" | "kg";
  /** Weekly set targets per muscle group (used for balance/lacking analysis). */
  // (kept simple — derived defaults live in muscles.ts)
}

export interface AppData {
  sessions: Session[];
  coach: CoachMessage[];
  settings: Settings;
  /** First-run flag for onboarding. */
  onboarded: boolean;
}
