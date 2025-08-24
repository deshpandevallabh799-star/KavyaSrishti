
'use server';

import { generatePoem } from '@/ai/flows/generate-poem';
import type { GeneratePoemInput, GeneratePoemOutput } from '@/ai/flows/generate-poem';

export async function generatePoemAction(input: GeneratePoemInput): Promise<{
  poem?: GeneratePoemOutput['poem'];
  error?: string;
}> {
  try {
    const result = await generatePoem(input);
    if (!result.poem) {
      return { error: 'The AI returned an empty response. Please try a different prompt.' };
    }
    return { poem: result.poem };
  } catch (e) {
    console.error('Poem generation failed:', e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return { error: `Failed to generate poem: ${errorMessage}` };
  }
}
