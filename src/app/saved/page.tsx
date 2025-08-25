
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/app-layout';
import { getSavedContent, removeSavedContent, SavedContent } from '@/lib/storage';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export default function SavedPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [savedItems, setSavedItems] = useState<SavedContent[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const isAuthenticated = localStorage.getItem('isAuthenticated');
    if (!isAuthenticated) {
      router.replace('/');
    } else {
      setSavedItems(getSavedContent());
    }
  }, [router]);

  const handleDelete = (id: string) => {
    removeSavedContent(id);
    setSavedItems(getSavedContent());
    toast({
        title: 'Deleted!',
        description: 'The saved item has been removed.',
        variant: 'destructive'
    });
  };
  
  if (!isClient) {
    return null; // or a loading skeleton
  }

  return (
    <AppLayout>
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <header className="mb-8">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">Saved Content</h1>
            <p className="mt-2 text-lg text-muted-foreground">Here are your saved masterpieces.</p>
        </header>

        {savedItems.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {savedItems.map((item) => (
              <Card key={item.id} className="flex flex-col">
                <CardHeader>
                  <CardTitle>{item.type}</CardTitle>
                  <CardDescription className="truncate">Prompt: {item.prompt}</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="whitespace-pre-wrap text-sm text-muted-foreground line-clamp-4">{item.content}</p>
                </CardContent>
                <CardFooter className="flex justify-between items-center">
                   <p className="text-xs text-muted-foreground">
                    {new Date(item.timestamp).toLocaleDateString()}
                   </p>
                   <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="icon">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete this item.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(item.id)}>Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center border-2 border-dashed rounded-2xl p-12 min-h-[400px]">
            <FileText className="h-16 w-16 text-muted-foreground/50 mb-4" />
            <h3 className="text-xl font-semibold text-muted-foreground">No Saved Content Yet</h3>
            <p className="text-muted-foreground mt-2">Go to the generator to create and save your first masterpiece!</p>
             <Button onClick={() => router.push('/generate')} className="mt-4">Go to Generator</Button>
          </div>
        )}
      </main>
    </AppLayout>
  );
}

