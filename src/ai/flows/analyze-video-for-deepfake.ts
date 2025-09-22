'use server';
/**
 * @fileOverview Analyzes video or audio for signs of deepfake manipulation and provides a confidence score.
 *
 * - analyzeVideoForDeepfake - A function that handles the deepfake analysis process.
 * - AnalyzeVideoForDeepfakeInput - The input type for the analyzeVideoForDeepfake function.
 * - AnalyzeVideoForDeepfakeOutput - The return type for the analyzeVideoForDeepfake function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeVideoForDeepfakeInputSchema = z.object({
  mediaDataUri: z
    .string()
    .describe(
      "A video or audio file to analyze for deepfake manipulation, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  mediaType: z.enum(['video', 'audio']).describe('The type of media being analyzed.'),
});
export type AnalyzeVideoForDeepfakeInput = z.infer<typeof AnalyzeVideoForDeepfakeInputSchema>;

const AnalyzeVideoForDeepfakeOutputSchema = z.object({
  isDeepfake: z.boolean().describe('Whether or not the media is a deepfake.'),
  confidenceScore: z.number().describe('The confidence score of the deepfake analysis (0-1).'),
  explanation: z.string().describe('Explanation of why the media is or is not a deepfake.'),
});
export type AnalyzeVideoForDeepfakeOutput = z.infer<typeof AnalyzeVideoForDeepfakeOutputSchema>;

export async function analyzeVideoForDeepfake(input: AnalyzeVideoForDeepfakeInput): Promise<AnalyzeVideoForDeepfakeOutput> {
  return analyzeVideoForDeepfakeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeVideoForDeepfakePrompt',
  input: {schema: AnalyzeVideoForDeepfakeInputSchema},
  output: {schema: AnalyzeVideoForDeepfakeOutputSchema},
  prompt: `You are an expert in deepfake detection for video and audio. Analyze the {{mediaType}} provided and determine if it is a deepfake.

Provide a confidence score (0-1) indicating the likelihood of the {{mediaType}} being a deepfake.

Explain your reasoning for why the {{mediaType}} is or is not a deepfake, citing specific artifacts if possible (e.g., unnatural lip movements, audio glitches, video distortion).

Media: {{media url=mediaDataUri}}`,
});

const analyzeVideoForDeepfakeFlow = ai.defineFlow(
  {
    name: 'analyzeVideoForDeepfakeFlow',
    inputSchema: AnalyzeVideoForDeepfakeInputSchema,
    outputSchema: AnalyzeVideoForDeepfakeOutputSchema,
  },
  async input => {
    // In a real-world scenario, you might use a specialized model for this.
    // For this demo, we'll use a powerful general model.
    const {output} = await prompt(input);
    return output!;
  }
);
