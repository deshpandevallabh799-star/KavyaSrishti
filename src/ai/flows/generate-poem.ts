
// This file is machine-generated - edit with caution!
'use server';
/**
 * @fileOverview A poem/shayari generation AI agent.
 *
 * - generatePoem - A function that handles the poem generation process.
 * - GeneratePoemInput - The input type for the generatePoem function.
 * - GeneratePoemOutput - The return type for the generatePoem function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePoemInputSchema = z.object({
  prompt: z.string().describe('A prompt to inspire the poem.'),
  language: z.enum(['Marathi', 'Hindi', 'English']).describe('The language of the poem.'),
  type: z.enum(['Poem', 'Shayari']).describe('The type of verse to generate.'),
  imageUri: z
    .string()
    .optional()
    .describe(
      "An optional photo as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type GeneratePoemInput = z.infer<typeof GeneratePoemInputSchema>;

const GeneratePoemOutputSchema = z.object({
  poem: z.string().describe('The generated poem or shayari.'),
});
export type GeneratePoemOutput = z.infer<typeof GeneratePoemOutputSchema>;

export async function generatePoem(input: GeneratePoemInput): Promise<GeneratePoemOutput> {
  return generatePoemFlow(input);
}

const generatePoemPrompt = ai.definePrompt({
  name: 'generatePoemPrompt',
  input: {schema: GeneratePoemInputSchema},
  output: {schema: GeneratePoemOutputSchema},
  prompt: `You are a skilled poet specializing in writing poems and shayaris in various languages.

The user will provide a prompt, a desired type of verse (Poem or Shayari), and a language. Your task is to generate the requested verse.
If an image is provided, use it as visual inspiration.

Language: {{{language}}}
Prompt: {{{prompt}}}
Verse Type: {{type}}
{{#if imageUri}}
Image: {{media url=imageUri}}
{{/if}}

{{#if (eq type "Shayari")}}
A Shayari is a form of poetry from the Indian subcontinent, it is an Urdu form of poetry. A shayari is a couplet, or sher. The lines should rhyme and have the same meter. A sher is a complete poem in itself. It should be concise and expressive, often on themes of love, life, or philosophy. Please generate a single, high-quality Shayari couplet.
{{else}}
A Poem can have multiple stanzas and a more flexible structure. It should explore the prompt's theme in depth. Please generate a well-structured poem.
{{/if}}

Generate the {{type}} only in the specified language.
`,
});

const generatePoemFlow = ai.defineFlow(
  {
    name: 'generatePoemFlow',
    inputSchema: GeneratePoemInputSchema,
    outputSchema: GeneratePoemOutputSchema,
  },
  async input => {
    const {output} = await generatePoemPrompt(input);
    return output!;
  }
);
