'use server';
/**
 * @fileOverview Analyzes images for signs of deepfake manipulation and provides a confidence score.
 *
 * - analyzeImageForDeepfake - A function that handles the deepfake analysis process.
 * - AnalyzeImageForDeepfakeInput - The input type for the analyzeImageForDeepfake function.
 * - AnalyzeImageForDeepfakeOutput - The return type for the analyzeImageForDeepfake function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeImageForDeepfakeInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo to analyze for deepfake manipulation, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeImageForDeepfakeInput = z.infer<typeof AnalyzeImageForDeepfakeInputSchema>;

const AnalyzeImageForDeepfakeOutputSchema = z.object({
  isDeepfake: z.boolean().describe('Whether or not the image is a deepfake.'),
  confidenceScore: z.number().describe('The confidence score of the deepfake analysis (0-1).'),
  explanation: z.string().describe('Explanation of why the image is or is not a deepfake.'),
});
export type AnalyzeImageForDeepfakeOutput = z.infer<typeof AnalyzeImageForDeepfakeOutputSchema>;

export async function analyzeImageForDeepfake(input: AnalyzeImageForDeepfakeInput): Promise<AnalyzeImageForDeepfakeOutput> {
  return analyzeImageForDeepfakeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeImageForDeepfakePrompt',
  input: {schema: AnalyzeImageForDeepfakeInputSchema},
  output: {schema: AnalyzeImageForDeepfakeOutputSchema},
  prompt: `You are an expert in deepfake detection. Analyze the image provided and determine if it is a deepfake.

Provide a confidence score (0-1) indicating the likelihood of the image being a deepfake.

Explain your reasoning for why the image is or is not a deepfake.

Image: {{media url=photoDataUri}}`,
});

const analyzeImageForDeepfakeFlow = ai.defineFlow(
  {
    name: 'analyzeImageForDeepfakeFlow',
    inputSchema: AnalyzeImageForDeepfakeInputSchema,
    outputSchema: AnalyzeImageForDeepfakeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
