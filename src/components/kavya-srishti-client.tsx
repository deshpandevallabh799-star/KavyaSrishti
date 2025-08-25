
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { generatePoemAction, translateContentAction, textToAudioAction } from '@/app/actions';
import { Feather, Sparkles, Loader2, ImagePlus, Copy, Share2, X, FileImage, Download, Save, Languages, Volume2 } from 'lucide-react';
import { saveGeneratedContent } from '@/lib/storage';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AudioGenerationDialog } from '@/components/audio-generation-dialog';

const MAX_FILE_SIZE = 4 * 1024 * 1024; // 4MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const formSchema = z.object({
  prompt: z.string().min(5, {
    message: 'Prompt must be at least 5 characters.',
  }).max(500, {
    message: 'Prompt must not be longer than 500 characters.',
  }),
  language: z.enum(['Marathi', 'Hindi', 'English']),
  type: z.enum(['Poem', 'Shayari', 'Song']),
  image: z
    .custom<File | undefined>()
    .refine((file) => !file || file.size <= MAX_FILE_SIZE, 'Max image size is 4MB.')
    .refine(
      (file) => !file || ACCEPTED_IMAGE_TYPES.includes(file.type),
      'Only .jpg, .jpeg, .png and .webp formats are supported.'
    ),
});

type FormValues = z.infer<typeof formSchema>;
type Language = FormValues['language'];

const LANGUAGES: Language[] = ['English', 'Hindi', 'Marathi'];

export function KavyaSrishtiClient() {
  const [isLoading, setIsLoading] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [isAudioDialogOpen, setIsAudioDialogOpen] = useState(false);
  const [originalPoem, setOriginalPoem] = useState<string | null>(null);
  const [displayedPoem, setDisplayedPoem] = useState<string | null>(null);
  const [audioDataUri, setAudioDataUri] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [currentDisplayLanguage, setCurrentDisplayLanguage] = useState<Language>('English');
  const imageInputRef = useRef<HTMLInputElement>(null);
  const resultCardRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      prompt: '',
      language: 'English',
      type: 'Poem',
      image: undefined,
    },
  });

  const fileToDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true);
    setOriginalPoem(null);
    setDisplayedPoem(null);
    setAudioDataUri(null);
    setCurrentDisplayLanguage(values.language);

    let imageUri: string | undefined = undefined;
    if (values.image) {
      try {
        imageUri = await fileToDataURL(values.image);
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error processing image',
          description: 'Could not read the selected image file.',
        });
        setIsLoading(false);
        return;
      }
    }

    const result = await generatePoemAction({
      prompt: values.prompt,
      language: values.language,
      type: values.type,
      imageUri,
    });

    if (result.error) {
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: result.error,
      });
    } else if (result.poem) {
      setOriginalPoem(result.poem);
      setDisplayedPoem(result.poem);
    }
    setIsLoading(false);
  };
  
  useEffect(() => {
    if ((displayedPoem || isLoading) && resultCardRef.current) {
        resultCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [displayedPoem, isLoading]);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      form.setValue('image', file, { shouldValidate: true });
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const clearImage = () => {
    form.setValue('image', undefined, { shouldValidate: true });
    setImagePreview(null);
    if (imageInputRef.current) {
      imageInputRef.current.value = '';
    }
  };

  const handleCopy = () => {
    if (!displayedPoem) return;
    navigator.clipboard.writeText(displayedPoem);
    toast({
      title: 'Copied to clipboard!',
    });
  };

  const handleShare = async () => {
    if (!displayedPoem) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `A ${form.watch('type')} from KavyaSrishti`,
          text: displayedPoem,
        });
      } catch (error) {
        // Fallback to copy if sharing fails, e.g., permission denied
        if (error instanceof DOMException && (error.name === 'AbortError' || error.name === 'NotAllowedError')) {
            handleCopy();
            toast({
                title: 'Sharing cancelled',
                description: 'Content copied to clipboard instead.',
            });
        } else {
            console.error('Error sharing:', error);
            handleCopy();
             toast({
                variant: 'destructive',
                title: 'Sharing failed',
                description: 'Content copied to clipboard instead.',
            });
        }
      }
    } else {
      // Fallback for browsers that don't support navigator.share
      handleCopy();
    }
  };
  
  const handleSave = () => {
    if (!originalPoem) return;
    const { type, prompt } = form.getValues();
    saveGeneratedContent({
        id: Date.now().toString(),
        type,
        prompt,
        content: originalPoem, // Always save the original
        timestamp: new Date().toISOString(),
    });
    toast({
        title: 'Content Saved!',
        description: `Your ${type.toLowerCase()} has been saved.`,
    });
  };

  const handleDownload = () => {
      if (!displayedPoem) return;
      const { type, prompt } = form.getValues();
      const blob = new Blob([`Prompt: ${prompt}\n\nLanguage: ${currentDisplayLanguage}\n\n${displayedPoem}`], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type.toLowerCase()}_${Date.now()}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      toast({
        title: 'Download Started',
      });
  }

  const handleTranslate = async (targetLanguage: Language) => {
    if (!originalPoem || targetLanguage === currentDisplayLanguage) return;

    if (targetLanguage === form.getValues('language')) {
        setDisplayedPoem(originalPoem);
        setCurrentDisplayLanguage(targetLanguage);
        return;
    }

    setIsTranslating(true);
    const result = await translateContentAction({
        content: originalPoem,
        targetLanguage,
    });
    if (result.error) {
        toast({
            variant: 'destructive',
            title: 'Translation Failed',
            description: result.error,
        });
    } else if (result.translatedText) {
        setDisplayedPoem(result.translatedText);
        setCurrentDisplayLanguage(targetLanguage);
    }
    setIsTranslating(false);
  }

  const handleTextToAudio = async (options: { mood: string; audience: string; voiceStyle: string; voiceGender: 'male' | 'female' }) => {
    if (!displayedPoem) return;
    setIsGeneratingAudio(true);
    setIsAudioDialogOpen(false);
    setAudioDataUri(null);

    const result = await textToAudioAction({ 
        text: displayedPoem,
        ...options
    });

    if (result.error) {
        toast({
            variant: 'destructive',
            title: 'Audio Generation Failed',
            description: result.error,
        });
    } else if (result.audioDataUri) {
        setAudioDataUri(result.audioDataUri);
    }
    setIsGeneratingAudio(false);
  }


  const typeOfVerse = form.watch('type');

  return (
    <>
    <AudioGenerationDialog
        open={isAudioDialogOpen}
        onOpenChange={setIsAudioDialogOpen}
        onGenerate={handleTextToAudio}
        isGenerating={isGeneratingAudio}
    />
    <div className="w-full max-w-6xl mx-auto flex flex-col items-center font-headline">
      <header className="flex flex-col items-center text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">Verse Generator</h1>
        <p className="mt-2 text-lg text-muted-foreground">Craft unique poems, shayaris, and songs with the spark of AI.</p>
      </header>

      <div className="w-full grid lg:grid-cols-2 gap-8">
        <Card className="shadow-lg transition-shadow hover:shadow-xl rounded-2xl">
          <CardHeader>
            <CardTitle>Create Your Verse</CardTitle>
            <CardDescription>Provide a prompt, an image, and a language to inspire the AI.</CardDescription>
          </CardHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <CardContent className="space-y-6">
                <FormField
                  control={form.control}
                  name="prompt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Prompt</FormLabel>
                      <FormControl>
                        <Textarea placeholder="e.g., a lonely boat on a misty lake at dawn" {...field} rows={4} className="resize-none" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="language"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Language</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a language" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {LANGUAGES.map(lang => (
                            <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Type of Verse</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="flex flex-wrap gap-x-4 gap-y-2"
                        >
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="Poem" />
                            </FormControl>
                            <FormLabel className="font-normal">
                              Poem
                            </FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="Shayari" />
                            </FormControl>
                            <FormLabel className="font-normal">
                              Shayari
                            </FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="Song" />
                            </FormControl>
                            <FormLabel className="font-normal">
                              Song
                            </FormLabel>
                          </FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="image"
                  render={() => (
                    <FormItem>
                      <FormLabel>Visual Inspiration (Optional)</FormLabel>
                      <FormControl>
                        <div>
                          <Input
                            type="file"
                            className="hidden"
                            ref={imageInputRef}
                            onChange={handleImageChange}
                            accept={ACCEPTED_IMAGE_TYPES.join(',')}
                          />
                           <div
                            className="border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-primary transition-colors bg-background/50"
                            onClick={() => imageInputRef.current?.click()}
                          >
                             {imagePreview ? (
                              <div className="relative group w-full h-40">
                                <Image src={imagePreview} alt="Selected preview" layout="fill" objectFit="contain" className="rounded-md" />
                                <Button
                                  variant="destructive"
                                  size="icon"
                                  className="absolute -top-2 -right-2 h-7 w-7 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                  onClick={(e) => { e.stopPropagation(); clearImage(); }}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                <ImagePlus className="h-8 w-8" />
                                <p>Click to upload an image</p>
                                <p className="text-xs">Max 4MB</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={isLoading} size="lg" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-md transition-all hover:shadow-lg active:scale-[0.98]">
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-5 w-5" />
                      Generate {typeOfVerse}
                    </>
                  )}
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>

        <div className="min-h-[400px] lg:min-h-full flex flex-col" ref={resultCardRef}>
          {(isLoading || isTranslating) && (
             <Card className="w-full h-full flex flex-col justify-center items-center bg-card/50">
              <CardHeader>
                <Skeleton className="h-8 w-3/4" />
              </CardHeader>
              <CardContent className="w-full p-6 pt-0 space-y-4">
                 <Skeleton className="h-4 w-full" />
                 <Skeleton className="h-4 w-5/6" />
                 <Skeleton className="h-4 w-full" />
                 <div className="pt-4">
                    <Skeleton className="h-4 w-4/6" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                 </div>
              </CardContent>
             </Card>
          )}
          {!isLoading && !isTranslating && displayedPoem && (
            <Card className="w-full h-full flex flex-col animate-in fade-in-50 duration-500 shadow-lg rounded-2xl bg-accent/50">
               <CardHeader className="flex-row justify-between items-center pb-2">
                <CardTitle className="text-accent-foreground">Your AI {typeOfVerse}</CardTitle>
                <div className="flex gap-1">
                   <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                         <Button variant="ghost" size="icon" title="Translate">
                            <Languages className="h-5 w-5 text-accent-foreground/80" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                          {LANGUAGES.map(lang => (
                            <DropdownMenuItem key={lang} onSelect={() => handleTranslate(lang)} disabled={currentDisplayLanguage === lang}>
                                {lang}
                            </DropdownMenuItem>
                          ))}
                      </DropdownMenuContent>
                   </DropdownMenu>
                   <Button variant="ghost" size="icon" onClick={handleCopy} title="Copy">
                     <Copy className="h-5 w-5 text-accent-foreground/80" />
                   </Button>
                   <Button variant="ghost" size="icon" onClick={handleShare} title="Share">
                     <Share2 className="h-5 w-5 text-accent-foreground/80" />
                   </Button>
                   <Button variant="ghost" size="icon" onClick={handleDownload} title="Download">
                     <Download className="h-5 w-5 text-accent-foreground/80" />
                   </Button>
                   <Button variant="ghost" size="icon" onClick={handleSave} title="Save">
                     <Save className="h-5 w-5 text-accent-foreground/80" />
                   </Button>
                </div>
              </CardHeader>
              <CardContent className="flex-grow flex flex-col p-6">
                <p className="text-accent-foreground whitespace-pre-wrap text-base md:text-lg leading-relaxed">{displayedPoem}</p>
                {isGeneratingAudio && (
                    <div className="flex items-center gap-2 mt-4 text-accent-foreground/80">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>Generating audio...</span>
                    </div>
                )}
                {audioDataUri && (
                    <audio controls src={audioDataUri} className="w-full mt-4 rounded-lg">
                        Your browser does not support the audio element.
                    </audio>
                )}
              </CardContent>
               <CardFooter className="flex-col items-start gap-4">
                 {(typeOfVerse === 'Poem' || typeOfVerse === 'Song') && (
                     <Button 
                        onClick={() => setIsAudioDialogOpen(true)} 
                        disabled={isGeneratingAudio}
                        variant="secondary"
                        className="w-full"
                    >
                         {isGeneratingAudio ? (
                             <>
                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                Please wait...
                             </>
                         ) : (
                            <>
                                <Volume2 className="mr-2 h-5 w-5" />
                                Convert to Audio
                            </>
                         )}
                     </Button>
                 )}
                <p className="text-xs text-accent-foreground/80">
                    Displaying in: {currentDisplayLanguage}
                </p>
               </CardFooter>
            </Card>
          )}
          {!isLoading && !isTranslating && !displayedPoem && (
            <div className="w-full h-full flex flex-col justify-center items-center text-center border-2 border-dashed rounded-2xl p-8">
              <FileImage className="h-16 w-16 text-muted-foreground/50 mb-4" />
              <h3 className="text-xl font-semibold text-muted-foreground">Your masterpiece will appear here</h3>
              <p className="text-muted-foreground mt-2">Fill out the form and let the magic happen.</p>
            </div>
          )}
        </div>
      </div>
    </div>
    </>
  );
}
