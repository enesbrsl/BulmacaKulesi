import React, { useState, useEffect } from 'react';
import { generateEmojiPuzzle } from '../services/genai';
import { PuzzleData } from '../types';

const BilsemPuzzle: React.FC = () => {
  const [puzzle, setPuzzle] = useState<PuzzleData | null>(null);
  const [loading, setLoading] = useState(false);
  const [gameState, setGameState] = useState<'playing' | 'success' | 'wrong'>('playing');

  const loadNewPuzzle = async () => {
    setLoading(true);
    setGameState('playing');
    setPuzzle(null);
    const data = await generateEmojiPuzzle();
    if (data) {
      setPuzzle(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadNewPuzzle();
  }, []);

  const handleAnswer = (index: number) => {
    if (!puzzle) return;
    if (index === puzzle.correctIndex) {
      setGameState('success');
      setTimeout(loadNewPuzzle, 2000); // Auto load next after 2s
    } else {
      setGameState('wrong');
      setTimeout(() => setGameState('playing'), 1000); // Reset state to try again
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-4 relative overflow-hidden">
      
      {/* Success Confetti Effect (CSS only simulation for simplicity) */}
      {gameState === 'success' && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-50">
            <div className="text-9xl animate-bounce">🎉</div>
        </div>
      )}

      <div className="bg-white rounded-3xl p-8 shadow-2xl border-b-8 border-r-8 border-blue-200 w-full max-w-2xl">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-blue-600">
                {loading ? "Yükleniyor..." : (puzzle?.question || "Farklı olanı bul!")}
            </h2>
            <button onClick={loadNewPuzzle} className="w-12 h-12 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-blue-500">
                <i className="fas fa-sync-alt"></i>
            </button>
        </div>

        {loading ? (
             <div className="grid grid-cols-2 gap-4 animate-pulse">
                {[1,2,3,4].map(i => (
                    <div key={i} className="h-32 bg-gray-200 rounded-2xl"></div>
                ))}
             </div>
        ) : puzzle ? (
            <div className="grid grid-cols-2 gap-6">
                {puzzle.options.map((option, idx) => (
                    <button
                        key={idx}
                        onClick={() => handleAnswer(idx)}
                        className={`
                            h-32 md:h-40 text-6xl md:text-7xl rounded-2xl flex items-center justify-center
                            shadow-md transform transition-all duration-200 active:scale-90
                            border-4
                            ${gameState === 'success' && idx === puzzle.correctIndex ? 'bg-green-100 border-green-500 scale-110' : ''}
                            ${gameState === 'wrong' && idx !== puzzle.correctIndex ? 'opacity-50' : 'bg-blue-50 border-white hover:border-blue-300'}
                        `}
                    >
                        {option}
                    </button>
                ))}
            </div>
        ) : (
            <div className="text-center py-10">
                <p>Bir hata oldu.</p>
                <button onClick={loadNewPuzzle} className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg">Yeniden Dene</button>
            </div>
        )}
      </div>

      <div className="mt-6 text-center text-gray-500 font-medium">
        {gameState === 'success' ? "Harika! Doğru cevap!" : "Hangisi farklı?"}
      </div>
    </div>
  );
};

export default BilsemPuzzle;