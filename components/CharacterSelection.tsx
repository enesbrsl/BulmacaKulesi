import React from 'react';
import { Character } from '../types';

interface Props {
  characters: Character[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const CharacterSelection: React.FC<Props> = ({ characters, selectedId, onSelect }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full p-4 animate-fade-in">
      <h2 className="text-3xl font-bold text-blue-600 mb-8 text-center bg-white/80 p-4 rounded-full shadow-sm">
        Karakterini Seç! 👇
      </h2>
      <div className="grid grid-cols-2 gap-6 w-full max-w-md">
        {characters.map((char) => (
          <button
            key={char.id}
            onClick={() => onSelect(char.id)}
            className={`
              relative flex flex-col items-center justify-center p-6 rounded-3xl transition-all duration-300
              ${selectedId === char.id 
                ? 'bg-yellow-300 scale-105 shadow-xl border-4 border-white ring-4 ring-yellow-400' 
                : 'bg-white hover:bg-gray-50 hover:scale-105 shadow-md border-4 border-transparent'}
            `}
          >
            <span className="text-6xl mb-2 drop-shadow-sm">{char.emoji}</span>
            <span className="text-xl font-bold text-gray-700">{char.name}</span>
            
            {selectedId === char.id && (
              <div className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full p-2 shadow-lg animate-bounce">
                <i className="fas fa-check"></i>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default CharacterSelection;