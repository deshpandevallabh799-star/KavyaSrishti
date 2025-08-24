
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
  poem: z.object({
    english: z.string().describe('The generated poem in English.'),
    hindi: z.string().describe('The generated poem in Hindi.'),
    marathi: z.string().describe('The generated poem in Marathi.'),
  }).describe('The generated poem in multiple languages.'),
});
export type GeneratePoemOutput = z.infer<typeof GeneratePoemOutputSchema>;

export async function generatePoem(input: GeneratePoemInput): Promise<GeneratePoemOutput> {
  return generatePoemFlow(input);
}

const poemStructureTool = ai.defineTool(
  {
    name: 'determinePoemStructure',
    description: 'Determine the appropriate line length and structure for a poem or shayari based on the prompt and language.',
    inputSchema: z.object({
      prompt: z.string().describe('The prompt for the poem.'),
      language: z.string().describe('The language of the poem.'),
    }),
    outputSchema: z.object({
      lineLength: z.string().describe('The suggested line length for the poem.'),
      rhymeScheme: z.string().describe('The suggested rhyme scheme for the poem.'),
    }),
  },
  async (input) => {
    // Placeholder implementation for determining poem structure
    return {lineLength: 'short', rhymeScheme: 'AABB'};
  }
);

const generatePoemPrompt = ai.definePrompt({
  name: 'generatePoemPrompt',
  input: {schema: GeneratePoemInputSchema},
  output: {schema: GeneratePoemOutputSchema},
  tools: [poemStructureTool],
  prompt: `You are a skilled poet specializing in writing poems and shayaris in various languages.

  The user will provide a prompt, and you will generate a {{type}} based on that prompt.
  If an image is provided, use it as visual inspiration for the {{type}}.

  Prompt: {{{prompt}}}
  {{#if imageUri}}
  Image: {{media url=imageUri}}
  {{/if}}

  You MUST use the determinePoemStructure tool to determine the appropriate line length and rhyme scheme for the {{type}}.

  Generate the {{type}} in English, Hindi, and Marathi and provide the output in the structured format.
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
