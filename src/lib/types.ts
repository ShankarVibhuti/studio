
import { z } from 'zod';
import type { RecoveryPlanOutput } from '@/ai/flows/generate-recovery-plan';
import type { WorkoutSuggestionOutput as WSO } from '@/ai/flows/suggest-workouts';
import type { Achievement as A } from './achievements';


export const WorkoutFormSchema = z.object({
  workoutType: z.string().min(3, { message: 'Workout type must be at least 3 characters.' }),
  duration: z.coerce.number().min(1, { message: 'Duration must be at least 1 minute.' }),
  intensity: z.enum(['low', 'medium', 'high'], { message: 'Please select an intensity.' }),
  feeling: z.string().min(10, { message: 'Please describe how you feel in at least 10 characters.' }),
  mood: z.enum(['stressed', 'neutral', 'happy', 'calm'], { message: 'Please select your mood.' }),
});

export type WorkoutFormValues = z.infer<typeof WorkoutFormSchema>;

export type { RecoveryPlanOutput } from '@/ai/flows/generate-recovery-plan';
export type WorkoutSuggestionOutput = WSO;
export type Achievement = A;

export type RecoveryPlanInput = z.infer<typeof WorkoutFormSchema>;
