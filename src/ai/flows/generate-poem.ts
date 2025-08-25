
// This file is machine-generated - edit with caution!
'use server';
/**
 * @fileOverview A poem/shayari/song generation AI agent.
 *
 * - generatePoem - A function that handles the verse generation process.
 * - GeneratePoemInput - The input type for the generatePoem function.
 * - GeneratePoemOutput - The return type for the generatePoem function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePoemInputSchema = z.object({
  prompt: z.string().describe('A prompt to inspire the verse.'),
  language: z.enum(['Marathi', 'Hindi', 'English']).describe('The language of the verse.'),
  type: z.enum(['Poem', 'Shayari', 'Song']).describe('The type of verse to generate.'),
  imageUri: z
    .string()
    .optional()
    .describe(
      "An optional photo as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type GeneratePoemInput = z.infer<typeof GeneratePoemInputSchema>;

const GeneratePoemOutputSchema = z.object({
  poem: z.string().describe('The generated poem, shayari, or song.'),
});
export type GeneratePoemOutput = z.infer<typeof GeneratePoemOutputSchema>;

export async function generatePoem(input: GeneratePoemInput): Promise<GeneratePoemOutput> {
  return generatePoemFlow(input);
}

// We add booleans to the schema used by the prompt so the template can use it.
const InternalGeneratePoemInputSchema = GeneratePoemInputSchema.extend({
  isShayari: z.boolean(),
  isSong: z.boolean(),
});

const generatePoemPrompt = ai.definePrompt({
  name: 'generatePoemPrompt',
  input: {schema: InternalGeneratePoemInputSchema},
  output: {schema: GeneratePoemOutputSchema},
  prompt: `You are a skilled poet and lyricist specializing in writing poems, shayaris, and songs in various languages.

You MUST generate the {{type}} ONLY in the specified language: {{{language}}}. This is a strict requirement. Do not use any other language or provide translations.

The user will provide a prompt, a desired type of verse (Poem, Shayari, or Song), and a language. Your task is to generate the requested verse.
If an image is provided, use it as visual inspiration.

Language: {{{language}}}
Prompt: {{{prompt}}}
Verse Type: {{type}}
{{#if imageUri}}
Image: {{media url=imageUri}}
{{/if}}

{{#if isShayari}}
A Shayari is a form of poetry from the Indian subcontinent, with origins in Urdu poetry, but you should generate it in the user-specified language. A shayari is typically a couplet, or sher. The lines should rhyme and have the same meter. A sher is a complete poem in itself. It should be concise and expressive, often on themes of love, life, or philosophy. Please generate a single, high-quality Shayari couplet in the specified language.
{{else}}{{#if isSong}}
A Song consists of verses and a chorus. It should have a clear structure, often with repeating elements. Please generate lyrics for a song with at least two verses and a chorus. The chorus should be repeated. Format the song as a simple string, using labels like [Verse 1], [Chorus], etc. to structure the lyrics. Do not output JSON.
{{else}}
A Poem can have multiple stanzas and a more flexible structure. It should explore the prompt's theme in depth. Please generate a well-structured poem.
{{/if}}{{/if}}
`,
});

const generatePoemFlow = ai.defineFlow(
  {
    name: 'generatePoemFlow',
    inputSchema: GeneratePoemInputSchema,
    outputSchema: GeneratePoemOutputSchema,
  },
  async input => {
    // Add booleans to the input for the prompt template.
    const promptInput = {
      ...input,
      isShayari: input.type === 'Shayari',
      isSong: input.type === 'Song',
    };
    const {output} = await generatePoemPrompt(promptInput);
    return output!;
  }
);
