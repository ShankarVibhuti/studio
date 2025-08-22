'use server';

/**
 * @fileOverview Generates a personalized post-workout recovery plan based on user input.
 *
 * - generateRecoveryPlan - A function that accepts workout details and returns a recovery plan.
 * - RecoveryPlanInput - The input type for the generateRecoveryPlan function.
 * - RecoveryPlanOutput - The return type for the generateRecoveryPlan function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecoveryPlanInputSchema = z.object({
  workoutType: z.string().describe('The type of workout performed (e.g., running, yoga, weightlifting).'),
  duration: z.number().describe('The duration of the workout in minutes.'),
  intensity: z.string().describe('The intensity of the workout (e.g., low, medium, high).'),
  feeling: z.string().describe('How the user is feeling physically after the workout (e.g., sore, tired, energized).'),
  mood: z.string().describe("The user's post-workout mood (e.g., stressed, happy, calm, neutral)."),
});
export type RecoveryPlanInput = z.infer<typeof RecoveryPlanInputSchema>;

const RecoveryPlanOutputSchema = z.object({
  stretches: z.array(
    z.object({
      name: z.string().describe('The name of the stretch.'),
      description: z.string().describe('A description of how to perform the stretch.'),
      link: z.string().optional().describe('An optional link to a video or GIF demonstrating the stretch.'),
    })
  ).describe('A list of recommended stretches.'),
  snackSuggestion: z.string().describe('A suggestion for a post-workout snack.'),
  hydrationAdvice: z.string().describe('Advice on how to hydrate after the workout.'),
  additionalTips: z.array(z.string()).describe('Additional recovery tips including at least one mental wellness or relaxation activity based on their mood (e.g., meditation, deep breathing, journaling).'),
});
export type RecoveryPlanOutput = z.infer<typeof RecoveryPlanOutputSchema>;

export async function generateRecoveryPlan(input: RecoveryPlanInput): Promise<RecoveryPlanOutput> {
  return generateRecoveryPlanFlow(input);
}

const recoveryPlanPrompt = ai.definePrompt({
  name: 'recoveryPlanPrompt',
  input: {schema: RecoveryPlanInputSchema},
  output: {schema: RecoveryPlanOutputSchema},
  prompt: `You are an AI recovery coach. A user has completed the following workout:

Type: {{{workoutType}}}
Duration: {{{duration}}} minutes
Intensity: {{{intensity}}}
Feeling (Physical): {{{feeling}}}
Mood (Mental): {{{mood}}}

Generate a personalized recovery plan with the following components:

*   2-3 specific stretching or mobility exercises (with descriptions).
*   A post-workout snack suggestion.
*   Hydration advice.
*   Additional tips: Include general tips (like rest/sleep) AND one specific mental wellness/relaxation recommendation (like meditation, breathing, journaling) tailored to the user's stated mood.

Output should be structured according to the schema description.`, 
});

const generateRecoveryPlanFlow = ai.defineFlow(
  {
    name: 'generateRecoveryPlanFlow',
    inputSchema: RecoveryPlanInputSchema,
    outputSchema: RecoveryPlanOutputSchema,
  },
  async input => {
    const {output} = await recoveryPlanPrompt(input);
    return output!;
  }
);
