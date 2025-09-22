'use server';
/**
 * @fileOverview Analyzes the content of a QR code for potential security risks.
 *
 * - analyzeQrCodeContent - A function that scans a QR code and analyzes the linked content for potential security risks.
 * - AnalyzeQrCodeContentInput - The input type for the analyzeQrCodeContent function.
 * - AnalyzeQrCodeContentOutput - The return type for the analyzeQrCodeContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeQrCodeContentInputSchema = z.object({
  qrCodeDataUri: z
    .string()
    .describe(
      "A QR code image as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeQrCodeContentInput = z.infer<typeof AnalyzeQrCodeContentInputSchema>;

const AnalyzeQrCodeContentOutputSchema = z.object({
  isSafe: z.boolean().describe('Whether the QR code content is safe or not.'),
  explanation: z
    .string()
    .describe('A detailed explanation of why the QR code content is considered safe or unsafe.'),
  url: z.string().optional().describe('The URL extracted from the QR code, if any.'),
  category: z.string().optional().describe('The category of the scam, if applicable')
});
export type AnalyzeQrCodeContentOutput = z.infer<typeof AnalyzeQrCodeContentOutputSchema>;

export async function analyzeQrCodeContent(
  input: AnalyzeQrCodeContentInput
): Promise<AnalyzeQrCodeContentOutput> {
  return analyzeQrCodeContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeQrCodeContentPrompt',
  input: {schema: AnalyzeQrCodeContentInputSchema},
  output: {schema: AnalyzeQrCodeContentOutputSchema},
  prompt: `You are a security expert analyzing the content of a QR code for potential security risks.

You will receive a QR code image as a data URI. Extract the URL from the QR code. If the QR code does not contain a URL, explain what it does contain.
Analyze the content for potential security risks such as phishing, malware, or other scams.

Based on your analysis, determine if the QR code content is safe or not, and provide a detailed explanation.

QR Code Image: {{media url=qrCodeDataUri}}

Respond in the following JSON format:
{
  "isSafe": true|false,
  "explanation": "Explanation of why the QR code content is considered safe or unsafe.",
  "url": "The URL extracted from the QR code, if any.",
  "category": "The category of the scam, if applicable (e.g., phishing, malware, identity theft)."
}
`,
});

const analyzeQrCodeContentFlow = ai.defineFlow(
  {
    name: 'analyzeQrCodeContentFlow',
    inputSchema: AnalyzeQrCodeContentInputSchema,
    outputSchema: AnalyzeQrCodeContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
