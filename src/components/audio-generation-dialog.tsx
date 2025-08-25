
'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';

interface AudioGenerationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGenerate: (options: { mood: string; audience: string; voiceStyle: string; voiceGender: 'male' | 'female' }) => void;
  isGenerating: boolean;
}

const MOODS = ['Default', 'Happy', 'Sad', 'Calm', 'Energetic', 'Dramatic', 'Romantic'];
const AUDIENCES = ['Default', 'Adults', 'Teenagers', 'Children'];
const VOICE_STYLES = ['Default', 'Narrator', 'Announcer', 'Character', 'Poet', 'Deep Voice', 'Warm Voice', 'Bright Voice'];
const GENDERS: Array<{value: 'male' | 'female', label: string}> = [{value: 'male', label: 'Default (Male)'}, {value: 'female', label: 'Female'}];

export function AudioGenerationDialog({ open, onOpenChange, onGenerate, isGenerating }: AudioGenerationDialogProps) {
  const [mood, setMood] = useState('Default');
  const [audience, setAudience] = useState('Default');
  const [voiceStyle, setVoiceStyle] = useState('Default');
  const [voiceGender, setVoiceGender] = useState<'male' | 'female'>('male');

  const handleGenerateClick = () => {
    onGenerate({
      mood: mood === 'Default' ? '' : mood,
      audience: audience === 'Default' ? '' : audience,
      voiceStyle: voiceStyle === 'Default' ? '' : voiceStyle,
      voiceGender: voiceGender,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Customize Audio Generation</DialogTitle>
          <DialogDescription>
            Select the desired characteristics for the generated audio.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="mood" className="text-right">
              Mood
            </Label>
            <Select value={mood} onValueChange={setMood}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select a mood" />
              </SelectTrigger>
              <SelectContent>
                {MOODS.map((m) => (
                  <SelectItem key={m} value={m}>{m}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="audience" className="text-right">
              Audience
            </Label>
            <Select value={audience} onValueChange={setAudience}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select an audience" />
              </SelectTrigger>
              <SelectContent>
                {AUDIENCES.map((a) => (
                  <SelectItem key={a} value={a}>{a}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="voice-style" className="text-right">
              Voice Style
            </Label>
            <Select value={voiceStyle} onValueChange={setVoiceStyle}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select a voice style" />
              </SelectTrigger>
              <SelectContent>
                {VOICE_STYLES.map((vs) => (
                  <SelectItem key={vs} value={vs}>{vs}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
           <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="voice-gender" className="text-right">
              Voice
            </Label>
            <Select value={voiceGender} onValueChange={(v) => setVoiceGender(v as 'male' | 'female')}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select a voice" />
              </SelectTrigger>
              <SelectContent>
                {GENDERS.map((g) => (
                  <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="secondary">
              Cancel
            </Button>
          </DialogClose>
          <Button onClick={handleGenerateClick} disabled={isGenerating}>
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              'Generate Audio'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
