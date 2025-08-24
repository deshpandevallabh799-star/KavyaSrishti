// src/ai/flows/generate-poem-from-image.ts
'use server';
/**
 * @fileOverview Generates a poem or shayari based on a user-uploaded image.
 *
 * - generatePoemFromImage - A function that generates poem based on an image.
 * - GeneratePoemFromImageInput - The input type for the generatePoemFromImage function.
 * - GeneratePoemFromImageOutput - The return type for the generatePoemFromImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePoemFromImageInputSchema = z.object({
  image: z
    .string()
    .describe(
      "An image to inspire a poem or shayari, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  language: z.enum(['Marathi', 'Hindi', 'English']).describe('The language of the poem or shayari to generate.'),
});
export type GeneratePoemFromImageInput = z.infer<typeof GeneratePoemFromImageInputSchema>;

const GeneratePoemFromImageOutputSchema = z.object({
  poem: z.string().describe('The generated poem or shayari.'),
});
export type GeneratePoemFromImageOutput = z.infer<typeof GeneratePoemFromImageOutputSchema>;

export async function generatePoemFromImage(input: GeneratePoemFromImageInput): Promise<GeneratePoemFromImageOutput> {
  return generatePoemFromImageFlow(input);
}

const generatePoemFromImagePrompt = ai.definePrompt({
  name: 'generatePoemFromImagePrompt',
  input: {schema: GeneratePoemFromImageInputSchema},
  output: {schema: GeneratePoemFromImageOutputSchema},
  prompt: `You are a poet skilled in writing poems and shayaris in various languages.

  Based on the image provided, create a poem or shayari in the specified language.

  Language: {{{language}}}
  Image: {{media url=image}}

  Poem/Shayari:`, // Removed Handlebars logic
});

const generatePoemFromImageFlow = ai.defineFlow(
  {
    name: 'generatePoemFromImageFlow',
    inputSchema: GeneratePoemFromImageInputSchema,
    outputSchema: GeneratePoemFromImageOutputSchema,
  },
  async input => {
    const {output} = await generatePoemFromImagePrompt(input);
    return output!;
  }
);
