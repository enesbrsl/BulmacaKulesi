import React, { useEffect } from 'react';
import { Character } from '../types';
import { speak, playSound, startBackgroundMusic } from '../services/audio';

interface Props {
  characters: Character[];
  onSelect: (character: Character) => void;
}

const IntroScreen: React.FC<Props> = ({ characters, onSelect }) => {
  useEffect(() => {
    // Try to start music on first user interaction usually, but let's try calling it
    // Browsers block audio until interaction, so we hook it to the clicks mostly, 
    // but calling it here sets up the context.
    speak("Merhaba! Oyuna başlamak için bir arkadaş seç.");
    
    const handleInteraction = () => {
        startBackgroundMusic();
        window.removeEventListener('click', handleInteraction);
    };
    window.addEventListener('click', handleInteraction);

    return () => window.removeEventListener('click', handleInteraction);
  }, []);

  const handleSelect = (char: Character) => {
    startBackgroundMusic(); // Ensure music starts
    playSound('pop');
    speak(`Harika! ${char.name} seninle oynamaya hazır.`);
    onSelect(char);
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-4 animate-fade-in bg-blue-50/50">
      <h1 className="text-5xl font-bold text-blue-600 mb-2 drop-shadow-md tracking-wider">Minik Kaşifler</h1>
      <h2 className="text-xl font-medium text-gray-600 mb-8 text-center bg-white/80 p-3 rounded-full shadow-sm">
        Bir karakter seç! 👇
      </h2>
      <div className="grid grid-cols-2 gap-6 w-full max-w-md">
        {characters.map((char) => (
          <button
            key={char.id}
            onClick={() => handleSelect(char)}
            className="flex flex-col items-center justify-center p-6 rounded-3xl bg-white shadow-lg border-b-8 border-gray-200 hover:border-blue-400 hover:bg-blue-50 transform hover:-translate-y-1 transition-all active:translate-y-1 active:border-b-0"
          >
            <span className="text-7xl mb-2 drop-shadow-sm">{char.emoji}</span>
            <span className="text-xl font-bold text-gray-700">{char.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default IntroScreen;