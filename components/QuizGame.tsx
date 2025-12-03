
import React, { useState, useEffect } from 'react';
import { generateOddOneOut } from '../services/genai';
import { QuizData } from '../types';
import { speak, playSound } from '../services/audio';

interface Props {
  type: 'shape' | 'fruit' | 'animal';
  onBack: () => void;
}

const TOTAL_ROUNDS = 5;

const QuizGame: React.FC<Props> = ({ type, onBack }) => {
  const [quiz, setQuiz] = useState<QuizData | null>(null);
  const [loading, setLoading] = useState(false);
  const [round, setRound] = useState(1);
  const [gameState, setGameState] = useState<'playing' | 'success' | 'completed'>('playing');
  const [wrongIndices, setWrongIndices] = useState<number[]>([]);
  const [score, setScore] = useState(0);

  const loadNewQuiz = async (currentRound: number) => {
    if (currentRound > TOTAL_ROUNDS) {
      finishGame();
      return;
    }

    setLoading(true);
    setGameState('playing');
    setWrongIndices([]);
    setQuiz(null);
    
    // Pass 'currentRound' as level explicitly
    const data = await generateOddOneOut(type, currentRound);
    if (data) {
      setQuiz(data);
      speak(data.question);
    }
    setLoading(false);
  };

  const finishGame = () => {
    setGameState('completed');
    playSound('correct');
    speak(`Oyun bitti! Toplam puanın: ${score}. Harikasın!`);
  };

  useEffect(() => {
    // Initialize game
    setRound(1);
    setScore(0);
    loadNewQuiz(1);
  }, [type]);

  const handleAnswer = (index: number) => {
    if (!quiz || gameState !== 'playing') return;
    if (wrongIndices.includes(index)) return;

    if (index === quiz.correctIndex) {
      setGameState('success');
      playSound('correct');
      speak("Doğru!");
      setScore(s => s + 10); // +10 points
      
      setTimeout(() => {
        if (round < TOTAL_ROUNDS) {
          const nextRound = round + 1;
          setRound(nextRound);
          loadNewQuiz(nextRound);
        } else {
          finishGame();
        }
      }, 1500);
    } else {
      setWrongIndices(prev => [...prev, index]);
      playSound('wrong');
      speak("Yanlış cevap.");
      setScore(s => Math.max(0, s - 5)); // -5 points, min 0
    }
  };

  if (gameState === 'completed') {
    return (
      <div className="flex flex-col items-center justify-center h-full p-4">
        <div className="text-9xl animate-bounce mb-4">🏆</div>
        <h2 className="text-4xl font-bold text-yellow-600 bg-white/80 p-4 rounded-xl shadow-lg mb-4">Oyun Bitti!</h2>
        <div className="text-3xl font-bold text-blue-600 bg-blue-100 px-8 py-4 rounded-full border-4 border-blue-200">
            Skor: {score}
        </div>
        <button 
          onClick={onBack}
          className="mt-8 px-8 py-3 bg-gray-200 text-gray-700 font-bold rounded-full text-xl hover:bg-gray-300"
        >
          Çıkış
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center h-full p-4 relative">
      <div className="w-full flex justify-between items-center mb-4">
        <button 
          onClick={onBack}
          className="px-4 py-2 bg-white rounded-full text-gray-700 font-bold hover:bg-gray-100 shadow-md border-b-4 border-gray-300"
        >
          <i className="fas fa-arrow-left mr-2"></i>
        </button>
        <div className="flex gap-2">
            <div className="bg-yellow-100 text-yellow-800 px-4 py-2 rounded-full font-bold border-2 border-yellow-200">
            Seviye {round}/{TOTAL_ROUNDS}
            </div>
            <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full font-bold border-2 border-blue-200">
            ⭐ {score}
            </div>
        </div>
      </div>

      {gameState === 'success' && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-50">
            <div className="text-9xl animate-bounce">🌟</div>
        </div>
      )}

      <div className="flex-1 flex flex-col justify-center w-full max-w-lg">
        <h2 className="text-2xl font-bold text-center text-gray-700 mb-8 bg-white p-6 rounded-2xl shadow-lg border-b-4 border-gray-200 min-h-[100px] flex items-center justify-center">
          {loading ? "Soru hazırlanıyor..." : (quiz?.question || "Yükleniyor...")}
        </h2>

        {loading ? (
           <div className="grid grid-cols-2 gap-4 animate-pulse">
              {[1,2,3,4].map(i => <div key={i} className="h-40 bg-white/50 rounded-3xl"></div>)}
           </div>
        ) : quiz ? (
          <div className="grid grid-cols-2 gap-6">
            {quiz.options.map((option, idx) => {
              const isWrong = wrongIndices.includes(idx);
              const isCorrect = gameState === 'success' && idx === quiz.correctIndex;
              
              return (
                <button
                  key={idx}
                  onClick={() => handleAnswer(idx)}
                  disabled={isWrong || gameState === 'success'}
                  className={`
                    h-40 text-7xl rounded-3xl flex items-center justify-center
                    shadow-lg border-b-8 transform transition-all
                    ${isCorrect 
                        ? 'bg-green-100 border-green-400 ring-4 ring-green-300 scale-105' 
                        : isWrong 
                            ? 'bg-red-100 border-red-300 opacity-60 cursor-not-allowed' 
                            : 'bg-white border-gray-200 hover:bg-gray-50 active:border-b-0 active:translate-y-2'
                    }
                  `}
                >
                  {isWrong ? '❌' : option}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default QuizGame;
