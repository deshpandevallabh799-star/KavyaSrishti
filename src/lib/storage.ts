
'use client';

export interface SavedContent {
    id: string;
    type: 'Poem' | 'Shayari' | 'Song';
    prompt: string;
    content: string;
    timestamp: string;
}

const STORAGE_KEY = 'kavyaSrishtiSavedContent';

export const getSavedContent = (): SavedContent[] => {
    if (typeof window === 'undefined') return [];
    try {
        const items = localStorage.getItem(STORAGE_KEY);
        return items ? JSON.parse(items) : [];
    } catch (error) {
        console.error('Failed to parse saved content from localStorage', error);
        return [];
    }
};

export const saveGeneratedContent = (content: SavedContent): void => {
    if (typeof window === 'undefined') return;
    const existingContent = getSavedContent();
    const newContent = [content, ...existingContent];
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newContent));
    } catch (error) {
        console.error('Failed to save content to localStorage', error);
    }
};

export const removeSavedContent = (id: string): void => {
    if (typeof window === 'undefined') return;
    const existingContent = getSavedContent();
    const newContent = existingContent.filter(item => item.id !== id);
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newContent));
    } catch (error) {
        console.error('Failed to remove content from localStorage', error);
    }
};
