
import React, { useState, useEffect } from 'react';
import { speak, playSound } from '../services/audio';

interface Props {
  onBack: () => void;
}

const TOTAL_ROUNDS = 5;

const CupGame: React.FC<Props> = ({ onBack }) => {
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState<'showing' | 'shuffling' | 'guessing' | 'success' | 'completed'>('showing');
  const [winningCupId, setWinningCupId] = useState<number>(1);
  const [wrongGuessId, setWrongGuessId] = useState<number | null>(null);
  const [cupOrder, setCupOrder] = useState<number[]>([0, 1, 2]);

  useEffect(() => {
    startRound();
  }, [round]);

  const startRound = () => {
    setGameState('showing');
    setWrongGuessId(null);
    setCupOrder([0, 1, 2]); 
    
    const nextWinnerId = Math.floor(Math.random() * 3);
    setWinningCupId(nextWinnerId);

    speak(`Top ${nextWinnerId + 1} numaralı bardakta. İzle!`);
    
    setTimeout(() => {
      setGameState('shuffling');
      speak("Karıştırıyorum...");
      playSound('shuffle');
      performShuffleAnimation();
    }, 2000);
  };

  const performShuffleAnimation = () => {
    let moves = 0;
    const maxMoves = 8; 
    const intervalTime = 600; // SLOWER: 600ms per swap for easier tracking

    const interval = setInterval(() => {
      setCupOrder(prev => {
        const newOrder = [...prev];
        const slotA = Math.floor(Math.random() * 3);
        let slotB = Math.floor(Math.random() * 3);
        while (slotB === slotA) slotB = Math.floor(Math.random() * 3);

        const temp = newOrder[slotA];
        newOrder[slotA] = newOrder[slotB];
        newOrder[slotB] = temp;
        return newOrder;
      });
      playSound('pop');
      moves++;

      if (moves >= maxMoves) {
        clearInterval(interval);
        setTimeout(() => {
          setGameState('guessing');
          speak("Top nerede?");
        }, 500);
      }
    }, intervalTime);
  };

  const handleCupClick = (cupId: number) => {
    if (gameState !== 'guessing') return;

    if (cupId === winningCupId) {
      setGameState('success');
      playSound('correct');
      speak("Buldun!");
      setScore(s => s + 10);
      
      setTimeout(() => {
        if (round < TOTAL_ROUNDS) {
          setRound(r => r + 1);
        } else {
          finishGame();
        }
      }, 2500);
    } else {
      setWrongGuessId(cupId);
      playSound('wrong');
      speak("Yanlış.");
      setScore(s => Math.max(0, s - 5));
      setTimeout(() => setWrongGuessId(null), 800);
    }
  };

  const finishGame = () => {
    setGameState('completed');
    speak(`Oyun bitti! Puanın ${score}.`);
  };

  if (gameState === 'completed') {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <div className="text-9xl animate-bounce mb-4">🏆</div>
        <h2 className="text-4xl font-bold text-purple-600 bg-white/80 p-4 rounded-xl shadow-lg mb-4">Oyun Bitti!</h2>
        <div className="text-3xl font-bold text-purple-600 bg-purple-100 px-8 py-4 rounded-full border-4 border-purple-200">
            Skor: {score}
        </div>
        <button onClick={onBack} className="mt-8 px-8 py-3 bg-gray-200 rounded-full font-bold">Çıkış</button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center h-full p-4 overflow-hidden">
      <div className="w-full flex justify-between items-center mb-10">
        <button onClick={onBack} className="px-4 py-2 bg-white rounded-full text-gray-700 font-bold hover:bg-gray-100 shadow-md border-b-4 border-gray-300">
          <i className="fas fa-arrow-left mr-2"></i>
        </button>
        <div className="flex gap-2">
            <div className="bg-purple-100 text-purple-800 px-4 py-2 rounded-full font-bold border-2 border-purple-200">
            Tur {round}/{TOTAL_ROUNDS}
            </div>
            <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full font-bold border-2 border-blue-200">
            ⭐ {score}
            </div>
        </div>
      </div>

      <div className="flex-1 w-full max-w-3xl flex flex-col items-center justify-center relative">
        <div className="relative w-full h-48 flex justify-center items-center perspective-1000">
          {[0, 1, 2].map((cupId) => {
             const slotIndex = cupOrder.indexOf(cupId);
             const xPos = (slotIndex - 1) * 120;

             return (
                <div 
                    key={cupId}
                    className="absolute transition-all duration-500 ease-in-out w-28 h-28 flex justify-center items-end"
                    style={{ transform: `translateX(${xPos}%)` }}
                >
                    <div 
                        className={`absolute bottom-2 text-5xl transition-opacity duration-300
                            ${(gameState === 'showing' || gameState === 'success') && winningCupId === cupId ? 'opacity-100 animate-bounce' : 'opacity-0'}
                        `}
                        style={{ zIndex: 0 }}
                    >
                        ⚽
                    </div>
                    <button
                        onClick={() => handleCupClick(cupId)}
                        disabled={gameState !== 'guessing'}
                        className={`
                            relative z-10 text-8xl transition-transform duration-300
                            ${gameState === 'guessing' ? 'hover:-translate-y-2 cursor-pointer' : ''}
                            ${(gameState === 'showing' || gameState === 'success') && winningCupId === cupId ? '-translate-y-16' : ''}
                            ${wrongGuessId === cupId ? 'grayscale opacity-50' : ''}
                        `}
                    >
                         <div className="relative">
                            🪣
                            <span className="absolute inset-0 flex items-center justify-center text-3xl font-bold text-white opacity-40 select-none pointer-events-none">
                                {cupId + 1}
                            </span>
                            {wrongGuessId === cupId && <div className="absolute inset-0 flex items-center justify-center text-5xl">❌</div>}
                         </div>
                    </button>
                </div>
             );
          })}
        </div>
        <div className="mt-16 text-xl font-bold text-gray-600 bg-white/90 px-8 py-4 rounded-full shadow-md text-center border-2 border-purple-100">
            {gameState === 'showing' && "Topu gördün mü?"}
            {gameState === 'shuffling' && "Karıştırıyorum..."}
            {gameState === 'guessing' && "Hangi bardakta?"}
            {gameState === 'success' && "Bravo!"}
        </div>
      </div>
    </div>
  );
};

export default CupGame;
