
"use server";

import {
  generateRecoveryPlan,
  type RecoveryPlanInput,
  type RecoveryPlanOutput,
} from "@/ai/flows/generate-recovery-plan";
import { suggestWorkouts, type WorkoutSuggestionOutput } from "@/ai/flows/suggest-workouts";
import { z } from "zod";
import users from '@/lib/users.json';
import workouts from '@/lib/workouts.json';
import { promises as fs } from 'fs';
import path from 'path';
import { checkAchievements, type Achievement } from "@/lib/achievements";


const workoutFormSchema = z.object({
  workoutType: z.string().min(1, "Workout type is required."),
  duration: z.coerce.number().positive("Duration must be a positive number."),
  intensity: z.enum(["low", "medium", "high"]),
  feeling: z.string().min(1, "Feeling is required."),
  mood: z.enum(['stressed', 'neutral', 'happy', 'calm']),
});

export type WorkoutEntry = {
  userId: number;
  date: string;
  input: RecoveryPlanInput;
  plan: RecoveryPlanOutput;
}

const workoutsFilePath = path.join(process.cwd(), 'src', 'lib', 'workouts.json');

const getWorkouts = (): Promise<WorkoutEntry[]> => {
  // In a real app, this would be a database call.
  return Promise.resolve(workouts as WorkoutEntry[]);
}

const getUsers = (): Promise<(typeof users)> => {
  // In a real app, this would be a database call.
  return Promise.resolve(users);
}

export async function getRecoveryPlanAction(data: RecoveryPlanInput, userId: number | null) {
  const validatedData = workoutFormSchema.safeParse(data);

  if (!validatedData.success) {
    return {
      success: false,
      error: "Invalid data provided. Please check your inputs.",
    };
  }

  try {
    const plan = await generateRecoveryPlan(validatedData.data);
    
    // Save the new workout and plan only if a user is logged in
    if (userId) {
      const allWorkouts = await getWorkouts();
      const newWorkout: WorkoutEntry = {
        userId,
        date: new Date().toISOString(),
        input: validatedData.data,
        plan: plan,
      }
      const updatedWorkouts = [...allWorkouts, newWorkout];
      await fs.writeFile(workoutsFilePath, JSON.stringify(updatedWorkouts, null, 2));
    }


    return { success: true, plan };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: "Failed to generate recovery plan. Please try again later.",
    };
  }
}

export async function getWorkoutsAction(userId: number): Promise<WorkoutEntry[]> {
    const allWorkouts = await getWorkouts();
    const userWorkouts = allWorkouts.filter(w => w.userId === userId);
    return userWorkouts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getWorkoutSuggestionsAction(userId: number): Promise<{success: true, suggestions: WorkoutSuggestionOutput} | {success: false, error: string}> {
    try {
        const allWorkouts = await getWorkouts();
        const userWorkouts = allWorkouts.filter(w => w.userId === userId);

        if(userWorkouts.length < 3){
            return {success: false, error: "Not enough workout history to generate suggestions. Keep logging!"}
        }
        
        const suggestions = await suggestWorkouts(userWorkouts);
        return { success: true, suggestions };
    } catch(error) {
        console.error("Error generating workout suggestions:", error);
        return { success: false, error: "Could not generate workout suggestions at this time."};
    }
}


const loginSchema = z.object({
    email: z.string().email(),
    password: z.string(),
});

export async function loginAction(data: z.infer<typeof loginSchema>) {
    const allUsers = await getUsers();
    const user = allUsers.find(u => u.email === data.email && u.password === data.password);
    if (user) {
        return { success: true, userId: user.id };
    } else {
        return { success: false, error: "Invalid email or password." };
    }
}

const signupSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6, "Password must be at least 6 characters."),
});

export async function signupAction(data: z.infer<typeof signupSchema>) {
    const allUsers = await getUsers();
    const userExists = allUsers.find(u => u.email === data.email);
    if (userExists) {
        return { success: false, error: "User with this email already exists." };
    }

    const usersFilePath = path.join(process.cwd(), 'src', 'lib', 'users.json');
    // simple id generation
    const newId = allUsers.length > 0 ? Math.max(...allUsers.map(u => u.id)) + 1 : 1;
    const newUser = { id: newId, email: data.email, password: data.password };
    const updatedUsers = [...allUsers, newUser];
    
    try {
        await fs.writeFile(usersFilePath, JSON.stringify(updatedUsers, null, 2));
        return { success: true };
    } catch (error) {
        console.error("Failed to write to users.json", error);
        return { success: false, error: "Failed to create account. Please try again." };
    }
}


export async function getAchievementsAction(userId: number): Promise<Achievement[]> {
    const allWorkouts = await getWorkouts();
    const userWorkouts = allWorkouts.filter(w => w.userId === userId);
    return checkAchievements(userWorkouts);
}
