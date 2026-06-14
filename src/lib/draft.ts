import type { Exercise, LoggedExercise, Session, WorkoutType } from "../types";
import { EXERCISES, WORKOUTS, exercisesFor } from "../data/program";
import { todayISO } from "./date";
import { uid } from "./storage";

function loggedFrom(ex: Exercise): LoggedExercise {
  return {
    exerciseId: ex.id,
    name: ex.name,
    muscles: ex.muscles,
    sets: Array.from({ length: Math.max(1, ex.defaultSets) }, () => ({
      weight: ex.load ?? "",
      reps: ex.defaultReps,
      done: false,
    })),
  };
}

export function draftFromWorkout(type: WorkoutType): Session {
  return {
    id: uid(),
    date: todayISO(),
    workoutType: type,
    label: WORKOUTS[type].name,
    exercises: exercisesFor(type).map(loggedFrom),
    createdAt: Date.now(),
  };
}

export function draftFromExercises(exercises: Exercise[], minutes: number): Session {
  return {
    id: uid(),
    date: todayISO(),
    workoutType: "quick",
    label: `Quick · ${minutes} min`,
    durationMin: minutes,
    exercises: exercises.map(loggedFrom),
    createdAt: Date.now(),
  };
}

export function loggedFromId(id: string): LoggedExercise | null {
  const ex = EXERCISES[id];
  return ex ? loggedFrom(ex) : null;
}
