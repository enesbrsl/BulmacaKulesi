
import React, { useState, useEffect } from 'react';
import { getCipherLevel } from '../services/genai';
import { speak, playSound } from '../services/audio';

interface Props {
  onBack: () => void;
}

const TOTAL_ROUNDS = 5;

const CipherGame: React.FC<Props> = ({ onBack }) => {
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [levelData, setLevelData] = useState<any>(null);
  const [gameState, setGameState] = useState<'playing' | 'success' | 'completed'>('playing');
  const [wrongIndices, setWrongIndices] = useState<number[]>([]);

  useEffect(() => {
    loadLevel(1);
  }, []);

  const loadLevel = (r: number) => {
    if (r > TOTAL_ROUNDS) {
      finishGame();
      return;
    }
    setGameState('playing');
    setWrongIndices([]);
    const data = getCipherLevel(r);
    setLevelData(data);
    speak(`${r}. Şifreyi çöz bakalım!`);
  };

  const handleAnswer = (index: number) => {
    if (!levelData || gameState !== 'playing') return;
    if (wrongIndices.includes(index)) return;

    if (index === levelData.correctIndex) {
      setGameState('success');
      playSound('correct');
      speak("Doğru şifre!");
      setScore(s => s + 10);
      
      setTimeout(() => {
         const next = round + 1;
         setRound(next);
         loadLevel(next);
      }, 2000);
    } else {
      setWrongIndices(prev => [...prev, index]);
      playSound('wrong');
      speak("Yanlış şifre.");
      setScore(s => Math.max(0, s - 5));
    }
  };

  const finishGame = () => {
    setGameState('completed');
    speak(`Tebrikler! Şifreleri çözdün. Puanın ${score}.`);
  };

  if (gameState === 'completed') {
    return (
      <div className="flex flex-col items-center justify-center h-full p-4">
        <div className="text-9xl animate-bounce mb-4">🔐</div>
        <h2 className="text-4xl font-bold text-pink-600 bg-white/80 p-4 rounded-xl shadow-lg mb-4">Şifre Çözüldü!</h2>
        <div className="text-3xl font-bold text-pink-600 bg-pink-100 px-8 py-4 rounded-full border-4 border-pink-200">
            Skor: {score}
        </div>
        <button onClick={onBack} className="mt-8 px-8 py-3 bg-gray-200 rounded-full font-bold">Çıkış</button>
      </div>
    );
  }

  if (!levelData) return <div>Yükleniyor...</div>;

  return (
    <div className="flex flex-col items-center h-full p-4 overflow-y-auto">
      <div className="w-full flex justify-between items-center mb-4">
        <button onClick={onBack} className="px-4 py-2 bg-white rounded-full text-gray-700 font-bold hover:bg-gray-100 shadow-md border-b-4 border-gray-300">
          <i className="fas fa-arrow-left mr-2"></i>
        </button>
        <div className="flex gap-2">
            <div className="bg-pink-100 text-pink-800 px-4 py-2 rounded-full font-bold border-2 border-pink-200">
            Seviye {round}/{TOTAL_ROUNDS}
            </div>
            <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full font-bold border-2 border-blue-200">
            ⭐ {score}
            </div>
        </div>
      </div>

      <div className="flex-1 w-full max-w-lg bg-white rounded-3xl shadow-xl border-4 border-pink-200 p-6 flex flex-col items-center">
        <h2 className="text-xl font-bold text-pink-500 mb-6 bg-pink-50 px-4 py-1 rounded-full">İpuçları</h2>
        
        {/* Clue Rows */}
        <div className="space-y-4 w-full mb-8">
            {levelData.rows.map((row: any, i: number) => (
                <div key={i} className="flex items-center justify-between bg-gray-50 p-3 rounded-2xl border-2 border-gray-100">
                    <div className="flex gap-2">
                        {row.items.map((item: string, idx: number) => (
                            <span key={idx} className="text-4xl">{item}</span>
                        ))}
                    </div>
                    <div className="flex items-center gap-2">
                        <i className="fas fa-arrow-right text-gray-400"></i>
                        <span className="text-3xl font-bold text-blue-600 bg-blue-50 w-12 h-12 flex items-center justify-center rounded-lg border border-blue-200">{row.result}</span>
                    </div>
                </div>
            ))}
        </div>

        {/* The Question */}
        <div className="flex items-center justify-between bg-pink-50 p-4 rounded-2xl border-2 border-pink-200 w-full mb-8 animate-pulse">
            <div className="flex gap-2">
                {levelData.question.items.map((item: string, idx: number) => (
                    <span key={idx} className="text-5xl">{item}</span>
                ))}
            </div>
            <div className="flex items-center gap-2">
                <span className="text-3xl font-bold text-pink-400">=</span>
                <span className="text-4xl font-bold text-pink-600 bg-white w-14 h-14 flex items-center justify-center rounded-xl shadow-inner border border-pink-200">?</span>
            </div>
        </div>

        {/* Options */}
        <div className="grid grid-cols-3 gap-4 w-full">
            {levelData.options.map((opt: string, idx: number) => {
                const isWrong = wrongIndices.includes(idx);
                return (
                    <button 
                        key={idx}
                        onClick={() => handleAnswer(idx)}
                        disabled={isWrong || gameState === 'success'}
                        className={`
                            h-20 text-3xl font-bold rounded-2xl shadow-md border-b-4 transition-all
                            ${isWrong 
                                ? 'bg-red-100 text-red-400 border-red-200 opacity-50' 
                                : 'bg-blue-100 text-blue-600 border-blue-300 hover:bg-blue-200 active:border-b-0 active:translate-y-1'
                            }
                            ${gameState === 'success' && idx === levelData.correctIndex ? 'bg-green-100 text-green-600 border-green-300 scale-105' : ''}
                        `}
                    >
                        {opt}
                    </button>
                )
            })}
        </div>

      </div>
    </div>
  );
};

export default CipherGame;
