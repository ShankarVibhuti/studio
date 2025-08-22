"use server";

import {
  generateRecoveryPlan,
  type RecoveryPlanInput,
} from "@/ai/flows/generate-recovery-plan";
import { z } from "zod";

const workoutFormSchema = z.object({
  workoutType: z.string().min(1, "Workout type is required."),
  duration: z.coerce.number().positive("Duration must be a positive number."),
  intensity: z.enum(["low", "medium", "high"]),
  feeling: z.string().min(1, "Feeling is required."),
});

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
    return { success: true, plan };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: "Failed to generate recovery plan. Please try again later.",
    };
  }
}
