export enum AppScreen {
  INTRO = 'intro',
  MENU = 'menu',
  ANIMAL = 'animal',
  SHAPE = 'shape',
  FRUIT = 'fruit',
  CUP_GAME = 'cup_game',
  CIPHER = 'cipher',
  COLOR_MATCH = 'color_match',
}

export interface Character {
  id: string;
  name: string;
  emoji: string;
  color: string;
  description: string;
  promptKeyword: string;
}

export interface QuizData {
  question: string;
  options: string[]; // Emojis
  correctIndex: number;
}

export interface PuzzleData {
  question: string;
  options: string[];
  correctIndex: number;
}

// Global declaration for the AI Studio key picker
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
}