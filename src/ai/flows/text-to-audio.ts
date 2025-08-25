
'use server';
/**
 * @fileOverview A text-to-speech AI agent.
 *
 * - textToAudio - A function that handles the audio generation process.
 * - TextToAudioInput - The input type for the textToAudio function.
 * - TextToAudioOutput - The return type for the textToAudio function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import wav from 'wav';

const TextToAudioInputSchema = z.object({
  text: z.string().describe('The text to be converted to speech.'),
});
export type TextToAudioInput = z.infer<typeof TextToAudioInputSchema>;

const TextToAudioOutputSchema = z.object({
  audioDataUri: z.string().describe("The generated audio as a data URI in WAV format."),
});
export type TextToAudioOutput = z.infer<typeof TextToAudioOutputSchema>;

export async function textToAudio(input: TextToAudioInput): Promise<TextToAudioOutput> {
  return textToAudioFlow(input);
}

const textToAudioFlow = ai.defineFlow(
  {
    name: 'textToAudioFlow',
    inputSchema: TextToAudioInputSchema,
    outputSchema: TextToAudioOutputSchema,
  },
  async ({ text }) => {
    // Add an instruction to the prompt to generate emotional speech.
    const emotionalPrompt = `Analyze the emotion of the following text and read it aloud with the corresponding feeling and tone.

Text: "${text}"`;
    
    const { media } = await ai.generate({
      model: 'googleai/gemini-2.5-flash-preview-tts',
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Algenib' },
          },
        },
      },
      prompt: emotionalPrompt,
    });

    if (!media?.url) {
      throw new Error('No audio was returned from the AI.');
    }

    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );

    const wavData = await toWav(audioBuffer);
    
    return {
      audioDataUri: 'data:audio/wav;base64,' + wavData,
    };
  }
);


async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    const bufs: Buffer[] = [];
    writer.on('error', reject);
    writer.on('data', (d) => {
      bufs.push(d);
    });
    writer.on('end', () => {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}
