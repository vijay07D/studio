'use server';
/**
 * @fileOverview Analyzes incoming messages for potential scams and provides a scam probability score.
 *
 * - analyzeMessageForScam - A function that analyzes the message for scam potential.
 * - AnalyzeMessageInput - The input type for the analyzeMessageForScam function.
 * - AnalyzeMessageOutput - The return type for the analyzeMessageForScam function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeMessageInputSchema = z.object({
  messageContent: z.string().describe('The content of the message to analyze.'),
  sourceApp: z
    .string()
    .describe(
      'The source application of the message (e.g., email, SMS, WhatsApp, social media).'
    ),
  sender: z.string().optional().describe('The sender of the message, if available.'),
});
export type AnalyzeMessageInput = z.infer<typeof AnalyzeMessageInputSchema>;

const AnalyzeMessageOutputSchema = z.object({
  isScam: z.boolean().describe('Whether the message is likely a scam.'),
  scamProbability: z
    .number()
    .min(0)
    .max(1)
    .describe('The probability that the message is a scam (0 to 1).'),
  scamCategory:
    z.string().optional().describe('The category of the scam, if identified.'),
  explanation: z
    .string()
    .describe('A detailed explanation of why the message is flagged as a scam.'),
});
export type AnalyzeMessageOutput = z.infer<typeof AnalyzeMessageOutputSchema>;

export async function analyzeMessageForScam(
  input: AnalyzeMessageInput
): Promise<AnalyzeMessageOutput> {
  return analyzeMessageForScamFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeMessagePrompt',
  input: {schema: AnalyzeMessageInputSchema},
  output: {schema: AnalyzeMessageOutputSchema},
  prompt: `You are an AI assistant designed to analyze messages from various sources and determine if they are scams.

  Analyze the following message and provide a scam probability score, a scam category (if applicable), and a detailed explanation.

  Message Content: {{{messageContent}}}
  Source App: {{{sourceApp}}}
  Sender: {{{sender}}}

  Respond in a JSON format with the following keys:
  - isScam (boolean): true if the message is likely a scam, false otherwise.
  - scamProbability (number): The probability that the message is a scam (0 to 1).
  - scamCategory (string, optional): The category of the scam, if identified (e.g., phishing, malware, identity theft).
  - explanation (string): A detailed explanation of why the message is flagged as a scam.

  Consider the following factors when analyzing the message:
  - Suspicious links or QR codes
  - Grammatical errors and typos
  - Urgent or threatening language
  - Requests for personal information
  - Unusual sender or source app
  `,
});

const analyzeMessageForScamFlow = ai.defineFlow(
  {
    name: 'analyzeMessageForScamFlow',
    inputSchema: AnalyzeMessageInputSchema,
    outputSchema: AnalyzeMessageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
