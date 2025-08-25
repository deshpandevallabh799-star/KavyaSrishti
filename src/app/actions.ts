
'use server';

import { generatePoem } from '@/ai/flows/generate-poem';
import type { GeneratePoemInput, GeneratePoemOutput } from '@/ai/flows/generate-poem';
import { textToAudio } from '@/ai/flows/text-to-audio';
import type { TextToAudioInput, TextToAudioOutput } from '@/ai/flows/text-to-audio';
import { translateContent } from '@/ai/flows/translate-content';
import type { TranslateContentInput, TranslateContentOutput } from '@/ai/flows/translate-content';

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

export async function translateContentAction(input: TranslateContentInput): Promise<{
  translatedText?: TranslateContentOutput['translatedText'];
  error?: string;
}> {
  try {
    const result = await translateContent(input);
    if (!result.translatedText) {
        return { error: 'The AI returned an empty response during translation.' };
    }
    return { translatedText: result.translatedText };
  } catch (e) {
    console.error('Content translation failed:', e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return { error: `Failed to translate content: ${errorMessage}` };
  }
}

export async function textToAudioAction(input: TextToAudioInput): Promise<{
  audioDataUri?: TextToAudioOutput['audioDataUri'];
  error?: string;
}> {
    try {
        const result = await textToAudio(input);
        if (!result.audioDataUri) {
            return { error: 'The AI returned an empty response when generating audio.' };
        }
        return { audioDataUri: result.audioDataUri };
    } catch (e) {
        console.error('Text to audio conversion failed:', e);
        const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
        return { error: `Failed to generate audio: ${errorMessage}` };
    }
}
