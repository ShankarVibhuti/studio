'use server';

/**
 * @fileOverview Generates personalized future workout suggestions based on user's workout history.
 * 
 * - suggestWorkouts - A function that accepts workout history and returns workout suggestions.
 * - WorkoutHistoryInput - The input type for the suggestWorkouts function.
 * - WorkoutSuggestionOutput - The return type for the suggestWorkouts function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import type { WorkoutEntry } from '@/app/actions';

const WorkoutSuggestionSchema = z.object({
    workoutType: z.string().describe("The type of workout suggested (e.g., 'Full Body Strength')."),
    intensity: z.string().describe("The suggested intensity (e.g., 'medium')."),
    duration: z.number().describe("The suggested duration in minutes (e.g., 45)."),
    reasoning: z.string().describe("A brief explanation for why this workout is being suggested."),
});

const WorkoutSuggestionOutputSchema = z.object({
  suggestions: z.array(WorkoutSuggestionSchema).describe("A list of 3 personalized workout suggestions.")
});
export type WorkoutSuggestionOutput = z.infer<typeof WorkoutSuggestionOutputSchema>;


const WorkoutHistoryInputSchema = z.object({
  history: z.array(z.any()).describe("An array of past workout objects.")
});
export type WorkoutHistoryInput = z.infer<typeof WorkoutHistoryInputSchema>;


export async function suggestWorkouts(history: WorkoutEntry[]): Promise<WorkoutSuggestionOutput> {
  // Map to a simpler structure for the prompt if necessary, or use as is.
  const promptInput = {
    history: history.map(w => ({
      workoutType: w.input.workoutType,
      duration: w.input.duration,
      intensity: w.input.intensity,
      feeling: w.input.feeling,
      date: w.date,
    }))
  };
  return suggestWorkoutsFlow(promptInput);
}


const workoutSuggestionPrompt = ai.definePrompt({
  name: 'workoutSuggestionPrompt',
  input: { schema: WorkoutHistoryInputSchema },
  output: { schema: WorkoutSuggestionOutputSchema },
  prompt: `You are an expert fitness coach. Analyze the user's workout history provided below to identify patterns, progress, and areas for improvement.

Workout History:
\`\`\`json
{{{json history}}}
\`\`\`

Based on this history, generate exactly 3 distinct and personalized future workout suggestions. For each suggestion, provide a workout type, intensity, duration, and a brief reasoning for the recommendation. The reasoning should connect back to their history (e.g., "Since you've been focusing on cardio, try this strength workout to build muscle," or "You mentioned soreness after high-intensity days, so here is a lower-intensity option for active recovery.").

Vary the suggestions to provide a balanced fitness plan. For example, suggest a mix of cardio, strength, and flexibility if the user's history is one-dimensional.
`,
});

const suggestWorkoutsFlow = ai.defineFlow(
  {
    name: 'suggestWorkoutsFlow',
    inputSchema: WorkoutHistoryInputSchema,
    outputSchema: WorkoutSuggestionOutputSchema,
  },
  async (input) => {
    const { output } = await workoutSuggestionPrompt(input);
    return output!;
  }
);
