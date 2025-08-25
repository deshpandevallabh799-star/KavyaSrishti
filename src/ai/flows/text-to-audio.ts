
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
  mood: z.string().optional().describe('The desired mood for the voice (e.g., Happy, Sad, Calm).'),
  audience: z.string().optional().describe('The target audience for the voice (e.g., Adults, Children).'),
  voiceStyle: z.string().optional().describe('The desired style of the voice (e.g., Narrator, Announcer).'),
  voiceGender: z.enum(['male', 'female']).optional().describe('The desired gender of the voice.'),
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
  async ({ text, voiceGender }) => {
    // The TTS model works best with clean text, so we select the voice directly
    // instead of adding descriptive prefixes to the prompt.
    const selectedVoice = voiceGender === 'female' ? 'Capella' : 'Algenib';

    const { media } = await ai.generate({
      model: 'googleai/gemini-2.5-flash-preview-tts',
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: selectedVoice },
          },
        },
      },
      prompt: text, // Pass only the text to be converted.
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
