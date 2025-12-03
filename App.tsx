import React, { useState } from 'react';
import { AppScreen, Character } from './types';
import IntroScreen from './components/IntroScreen';
import MenuScreen from './components/MenuScreen';
import QuizGame from './components/QuizGame';
import CupGame from './components/CupGame';
import CipherGame from './components/CipherGame';
import ColorMatchGame from './components/ColorMatchGame';

// Predefined Characters
const CHARACTERS: Character[] = [
  { id: '1', name: 'Robot', emoji: '🤖', color: 'bg-blue-50', description: 'Robot', promptKeyword: 'cute blue robot' },
  { id: '2', name: 'Dino', emoji: '🦖', color: 'bg-green-50', description: 'Dino', promptKeyword: 'cute green baby t-rex' },
  { id: '3', name: 'Kedi', emoji: '🐱', color: 'bg-orange-50', description: 'Kedi', promptKeyword: 'cute orange cat' },
  { id: '4', name: 'Ayıcık', emoji: '🐻', color: 'bg-amber-50', description: 'Ayı', promptKeyword: 'cute teddy bear' },
];

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<AppScreen>(AppScreen.INTRO);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);

  const handleCharacterSelect = (char: Character) => {
    setSelectedCharacter(char);
    setCurrentScreen(AppScreen.MENU);
  };

  const handleBackToMenu = () => {
    setCurrentScreen(AppScreen.MENU);
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col">
      {/* Persistent Tower Header */}
      <div className="w-full bg-blue-500 pt-2 pb-4 relative shadow-lg z-50">
         <h1 className="text-center text-3xl font-bold text-white drop-shadow-md tracking-wider">
            🏰 Bulmaca Kulesi
         </h1>
         {/* Decorative castle teeth */}
         <div className="absolute bottom-0 left-0 w-full h-2 flex justify-between items-end overflow-hidden">
             {Array.from({length: 20}).map((_, i) => (
                 <div key={i} className="w-4 h-2 bg-blue-700 mx-1 rounded-t-sm"></div>
             ))}
         </div>
      </div>

      <div className="flex-1 overflow-hidden relative">
        {/* Intro Screen */}
        {currentScreen === AppScreen.INTRO && (
            <IntroScreen characters={CHARACTERS} onSelect={handleCharacterSelect} />
        )}

        {/* Menu Screen */}
        {currentScreen === AppScreen.MENU && (
            <MenuScreen onSelectScreen={setCurrentScreen} />
        )}

        {/* Games */}
        {currentScreen === AppScreen.ANIMAL && (
            <QuizGame type="animal" onBack={handleBackToMenu} />
        )}

        {currentScreen === AppScreen.SHAPE && (
            <QuizGame type="shape" onBack={handleBackToMenu} />
        )}

        {currentScreen === AppScreen.FRUIT && (
            <QuizGame type="fruit" onBack={handleBackToMenu} />
        )}

        {currentScreen === AppScreen.CUP_GAME && (
            <CupGame onBack={handleBackToMenu} />
        )}

        {currentScreen === AppScreen.CIPHER && (
            <CipherGame onBack={handleBackToMenu} />
        )}

        {currentScreen === AppScreen.COLOR_MATCH && (
            <ColorMatchGame onBack={handleBackToMenu} />
        )}
      </div>
    </div>
  );
}