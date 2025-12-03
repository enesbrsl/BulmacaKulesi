import { GoogleGenAI, Type } from "@google/genai";
import { QuizData, PuzzleData } from "../types";

const getClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
};

// --- DATA LISTS FOR CONSISTENCY (NO REPEATS) ---

// Level 1 -> 5 Progression for Animals
const ANIMAL_LEVELS = [
  { target: 'Kedi', emoji: '🐱', distractors: ['🐶', '🐹', '🐭'] }, // Level 1
  { target: 'Zürafa', emoji: '🦒', distractors: ['🐘', '🦁', '🦓'] }, // Level 2
  { target: 'Güvercin', emoji: '🐦', distractors: ['🦅', '🦉', '🦆'] }, // Level 3
  { target: 'Tavşan', emoji: '🐇', distractors: ['🐢', '🦔', '🐿️'] }, // Level 4
  { target: 'Karınca', emoji: '🐜', distractors: ['🐞', '🐝', '🦗'] }, // Level 5
];

// Level 1 -> 5 Progression for Fruits
const FRUIT_LEVELS = [
  { target: 'Elma', emoji: '🍎', distractors: ['🍌', '🍇', '🍊'] }, // Level 1
  { target: 'Muz', emoji: '🍌', distractors: ['🍎', '🍓', '🍒'] }, // Level 2
  { target: 'Çilek', emoji: '🍓', distractors: ['🍑', '🍍', '🥝'] }, // Level 3
  { target: 'Karpuz', emoji: '🍉', distractors: ['🍋', '🥥', '🍐'] }, // Level 4
  { target: 'Ananas', emoji: '🍍', distractors: ['🥑', '🥦', '🥕'] }, // Level 5
];

// Level 1 -> 5 Progression for Shapes
const SHAPE_LEVELS = [
  { target: 'Kare', emoji: '🟦', distractors: ['🔴', '🔺', '⭐'] }, // Level 1
  { target: 'Daire', emoji: '🔴', distractors: ['🟦', '🔶', '⬛'] }, // Level 2
  { target: 'Üçgen', emoji: '🔺', distractors: ['🟣', '🟩', '🤎'] }, // Level 3
  { target: 'Yıldız', emoji: '⭐', distractors: ['🌙', '☀️', '☁️'] }, // Level 4
  { target: 'Kalp', emoji: '❤️', distractors: ['♦️', '♣️', '♠️'] }, // Level 5
];

/**
 * Generates a quiz question based on type and level.
 */
export const generateOddOneOut = async (type: 'shape' | 'fruit' | 'animal', level: number): Promise<QuizData | null> => {
  try {
    let levelData;
    let safeLevel = Math.max(1, Math.min(level, 5)) - 1; // Ensure 0-4 index

    if (type === 'animal') {
      levelData = ANIMAL_LEVELS[safeLevel];
    } else if (type === 'fruit') {
      levelData = FRUIT_LEVELS[safeLevel];
    } else { // shape
      levelData = SHAPE_LEVELS[safeLevel];
    }
    
    // Shuffle options: Target + Distractors
    const allOptions = [levelData.emoji, ...levelData.distractors];
    
    // Deterministic pseudo-shuffle based on level to ensure consistency
    const shiftAmount = safeLevel % 4; 
    const shuffledOptions = [...allOptions];
    for(let i=0; i<shiftAmount; i++) {
        shuffledOptions.push(shuffledOptions.shift()!);
    }
      
    const correctIndex = shuffledOptions.indexOf(levelData.emoji);

    return {
      question: `${level}. Soru: Hangisi ${levelData.target}?`,
      options: shuffledOptions,
      correctIndex: correctIndex
    };

  } catch (error) {
    console.error("Quiz Gen Error:", error);
    return {
      question: "Hangisi Elma?",
      options: ["🍎", "🍌", "🍇", "🍊"],
      correctIndex: 0
    };
  }
};

// --- DATA FOR CIPHER GAME (Logic Puzzle) ---
const CIPHER_LEVELS = [
  {
    // Level 1: Cars
    rows: [
      { items: ['🚗'], result: 2 },
      { items: ['🚗', '🚗'], result: 4 }
    ],
    question: { items: ['🚗', '🚗', '🚗'], result: '?' }, // 2+2+2=6
    options: ['4', '6', '8'],
    correctIndex: 1
  },
  {
    // Level 2: Cats
    rows: [
      { items: ['🐱'], result: 3 },
      { items: ['🐱', '🐱'], result: 6 }
    ],
    question: { items: ['🐱', '🐱'], result: '?' }, 
    options: ['3', '6', '9'],
    correctIndex: 1
  },
  {
    // Level 3: Mixed Objects (Ball=5, Star=1)
    rows: [
      { items: ['⚽'], result: 5 },
      { items: ['⭐'], result: 1 }
    ],
    question: { items: ['⚽', '⭐'], result: '?' }, // 5+1=6
    options: ['5', '6', '10'],
    correctIndex: 1
  },
  {
    // Level 4: Rockets
    rows: [
      { items: ['🚀'], result: 10 },
      { items: ['🚀', '🚀'], result: 20 }
    ],
    question: { items: ['🚀'], result: '?' },
    options: ['5', '10', '20'],
    correctIndex: 1
  },
  {
    // Level 5: Logic (Flower=4)
    rows: [
      { items: ['🌻', '🌻'], result: 8 },
    ],
    question: { items: ['🌻', '🌻', '🌻'], result: '?' }, // 4+4+4=12
    options: ['8', '12', '16'],
    correctIndex: 1
  }
];

export const getCipherLevel = (level: number) => {
  const safeLevel = Math.max(1, Math.min(level, 5)) - 1;
  return CIPHER_LEVELS[safeLevel];
};

// --- DATA FOR COLOR MATCH GAME ---
const COLOR_MATCH_LEVELS = [
  { targetColor: '#ef4444', colorName: 'Kırmızı', shapeName: 'Yuvarlağı', shapeType: 'circle' },
  { targetColor: '#3b82f6', colorName: 'Mavi', shapeName: 'Kareyi', shapeType: 'square' },
  { targetColor: '#eab308', colorName: 'Sarı', shapeName: 'Üçgeni', shapeType: 'triangle' },
  { targetColor: '#22c55e', colorName: 'Yeşil', shapeName: 'Yıldızı', shapeType: 'star' },
  { targetColor: '#a855f7', colorName: 'Mor', shapeName: 'Kalbi', shapeType: 'heart' },
];

export const getColorMatchLevel = (level: number) => {
  const safeLevel = Math.max(1, Math.min(level, 5)) - 1;
  return COLOR_MATCH_LEVELS[safeLevel];
};

export const generateEmojiPuzzle = async (): Promise<PuzzleData | null> => {
    return null;
};

export const generateColoringOutline = async (promptText: string): Promise<string | null> => {
  return null;
};

export const generateStoryVideo = async (promptText: string): Promise<string | null> => {
  try {
    const ai = getClient();
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: `A cute, colorful animated story for kids about: ${promptText}. Bright colors, friendly style.`,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({operation: operation});
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (videoUri) {
      return `${videoUri}&key=${process.env.API_KEY}`;
    }
    return null;
  } catch (error) {
    console.error("Video Gen Error:", error);
    throw error;
  }
};