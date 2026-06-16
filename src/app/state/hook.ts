import { useState, useEffect, useMemo, useCallback } from 'react';
import type { StoryPiece, Character, StoryImage } from '../types';
import { getValidBlocks, selectRandomDialogue, checkConditions } from './gameLogic';

const VIDEO_EXTENSIONS = ['.mp4', '.mkv', '.webm', '.avi', '.mov'];

export const useGameData = () => {
    const [story, setStory] = useState<StoryPiece[]>([]);
    const [characters, setCharacters] = useState<Character[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        try {
            const storyData = safeParseJSON(localStorage.getItem('story'), []);
            const characterData = safeParseJSON(localStorage.getItem('characters'), []);

            setStory(storyData);
            setCharacters(characterData);
        } catch (err) {
            setError('Failed to load game data');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    return { story, characters, isLoading, error };
};

export const useDialogueManager = (
    currentStory: StoryPiece | null,
    characterStats: Record<string, Record<string, string>>,
    storyRandom: number
) => {
    return useMemo(() => {
        if (!currentStory) {
            return { mainDialogues: [], optionDialogues: [] };
        }

        const mainDialogues = selectRandomDialogue(
            currentStory.dialogueBlocks || [],
            characterStats,
            storyRandom
        );

        return { mainDialogues, optionDialogues: [] };
    }, [currentStory, characterStats, storyRandom]);
};

export const useImageManager = (
    currentStory: StoryPiece | null,
    selectedOption: any,
    showOptionDialogue: boolean,
    currentImageIndex: number,
    characterStats: Record<string, Record<string, string>>,
    storyRandom: number
) => {
    const [selectedUrls, setSelectedUrls] = useState<string[]>([]);

    useEffect(() => {
        const images = showOptionDialogue && selectedOption
            ? getValidImages(selectedOption.images || [], characterStats, storyRandom)
            : getValidImages(currentStory?.images || [], characterStats, storyRandom);

        const urls = images
            .map(img => selectRandomUrl(img.url))
            .filter((url): url is string => Boolean(url));

        setSelectedUrls(urls);
    }, [currentStory, selectedOption, showOptionDialogue, characterStats, storyRandom]);

    const currentImageUrl = selectedUrls[currentImageIndex];
    const isVideo = currentImageUrl && isVideoUrl(currentImageUrl);

    return { currentImageUrl, isVideo, totalImages: selectedUrls.length };
};

export const useGamePersistence = (state: any) => {
    const [savedGames, setSavedGames] = useState<any[]>([]);

    useEffect(() => {
        const saves = safeParseJSON(localStorage.getItem('saved-games'), []);
        setSavedGames(saves);
    }, []);

    const saveGame = useCallback(() => {
        try {
            const savedGame = {
                ...state,
                timestamp: Date.now(),
                history: [], // Don't save history to reduce size
            };

            const saves: any[] = safeParseJSON(localStorage.getItem('saved-games'), []);
            saves.push(savedGame);
            localStorage.setItem('saved-games', JSON.stringify(saves));
            setSavedGames(saves);

            return true;
        } catch (err) {
            console.error('Failed to save game:', err);
            return false;
        }
    }, [state]);

    const loadGame = useCallback((index: number) => {
        try {
            const saves = safeParseJSON(localStorage.getItem('saved-games'), []);
            return saves[index] || null;
        } catch (err) {
            console.error('Failed to load game:', err);
            return null;
        }
    }, []);

    return { saveGame, loadGame, savedGames };
};

// Helper functions
const safeParseJSON = <T>(json: string | null, fallback: T): T => {
    if (!json) return fallback;
    try {
        return JSON.parse(json) || fallback;
    } catch {
        return fallback;
    }
};

const getValidImages = (
    images: StoryImage[],
    characterStats: Record<string, Record<string, string>>,
    storyRandom: number
): StoryImage[] => {
    if (!images) return [];
    return images.filter(img =>
        checkConditions(img.conditions, characterStats, storyRandom)
    );
};

const selectRandomUrl = (urls: string | string[] | undefined): string | null => {
    if (!urls) return null;
    if (typeof urls === 'string') return urls;
    if (!Array.isArray(urls) || urls.length === 0) return null;

    const validUrls = urls.filter(url => typeof url === 'string' && url.trim());
    if (validUrls.length === 0) return null;

    return validUrls[Math.floor(Math.random() * validUrls.length)];
};

const isVideoUrl = (url: string): boolean => {
    const lowerUrl = url.trim().toLowerCase();
    return VIDEO_EXTENSIONS.some(ext => lowerUrl.endsWith(ext));
};