"use server";

import {
  generateRecoveryPlan,
  type RecoveryPlanInput,
  type RecoveryPlanOutput,
} from "@/ai/flows/generate-recovery-plan";
import { z } from "zod";
import users from '@/lib/users.json';
import workouts from '@/lib/workouts.json';
import { promises as fs } from 'fs';
import path from 'path';

const workoutFormSchema = z.object({
  workoutType: z.string().min(1, "Workout type is required."),
  duration: z.coerce.number().positive("Duration must be a positive number."),
  intensity: z.enum(["low", "medium", "high"]),
  feeling: z.string().min(1, "Feeling is required."),
});

type WorkoutEntry = {
  date: string;
  input: RecoveryPlanInput;
  plan: RecoveryPlanOutput;
}

const workoutsFilePath = path.join(process.cwd(), 'src', 'lib', 'workouts.json');

export async function getRecoveryPlanAction(data: RecoveryPlanInput) {
  const validatedData = workoutFormSchema.safeParse(data);

  if (!validatedData.success) {
    return {
      success: false,
      error: "Invalid data provided. Please check your inputs.",
    };
  }

  try {
    const plan = await generateRecoveryPlan(validatedData.data);
    
    // Save the new workout and plan
    const newWorkout: WorkoutEntry = {
      date: new Date().toISOString(),
      input: validatedData.data,
      plan: plan,
    }
    const updatedWorkouts = [...workouts, newWorkout];
    await fs.writeFile(workoutsFilePath, JSON.stringify(updatedWorkouts, null, 2));

    return { success: true, plan };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: "Failed to generate recovery plan. Please try again later.",
    };
  }
}

export async function getWorkoutsAction(): Promise<WorkoutEntry[]> {
    // For this simple app, we'll return all workouts.
    // In a real app, you'd filter by the logged-in user.
    return workouts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}


const loginSchema = z.object({
    email: z.string().email(),
    password: z.string(),
});

export async function loginAction(data: z.infer<typeof loginSchema>) {
    const user = users.find(u => u.email === data.email && u.password === data.password);
    if (user) {
        return { success: true };
    } else {
        return { success: false, error: "Invalid email or password." };
    }
}

const signupSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6, "Password must be at least 6 characters."),
});

export async function signupAction(data: z.infer<typeof signupSchema>) {
    const userExists = users.find(u => u.email === data.email);
    if (userExists) {
        return { success: false, error: "User with this email already exists." };
    }

    const usersFilePath = path.join(process.cwd(), 'src', 'lib', 'users.json');
    const newUser = { email: data.email, password: data.password };
    const updatedUsers = [...users, newUser];
    
    try {
        await fs.writeFile(usersFilePath, JSON.stringify(updatedUsers, null, 2));
        return { success: true };
    } catch (error) {
        console.error("Failed to write to users.json", error);
        return { success: false, error: "Failed to create account. Please try again." };
    }
}