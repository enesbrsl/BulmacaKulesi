import React, { useState, useEffect } from 'react';
import { Character } from '../types';
import { speak, playSound } from '../services/audio';

interface Props {
  character: Character;
  onBack: () => void;
}

const TOTAL_ROUNDS = 5;

const PuzzleGame: React.FC<Props> = ({ character, onBack }) => {
  const [pieces, setPieces] = useState<number[]>([0, 1, 2, 3]);
  const [solved, setSolved] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [round, setRound] = useState(1);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (round === 1) {
        speak("Parçaları karıştırıyorum. Hadi düzeltelim!");
    } else {
        speak("Sıradaki yapboz geliyor!");
    }
    shuffle();
  }, [round]);

  const shuffle = () => {
    let array = [0, 1, 2, 3];
    // Ensure it's not solved initially
    do {
      array.sort(() => Math.random() - 0.5);
    } while (array[0] === 0 && array[1] === 1 && array[2] === 2 && array[3] === 3);
    setPieces(array);
    setSolved(false);
  };

  const handlePieceClick = (index: number) => {
    if (solved || completed) return;

    if (selectedIdx === null) {
      // Select first piece
      setSelectedIdx(index);
      playSound('pop');
    } else {
      // Swap with second piece
      const newPieces = [...pieces];
      const temp = newPieces[index];
      newPieces[index] = newPieces[selectedIdx];
      newPieces[selectedIdx] = temp;
      
      setPieces(newPieces);
      setSelectedIdx(null);
      playSound('pop');

      // Check win
      if (newPieces.every((val, i) => val === i)) {
        handleWin();
      }
    }
  };

  const handleWin = () => {
      setSolved(true);
      playSound('correct');
      
      if (round < TOTAL_ROUNDS) {
          speak(`Aferin! ${round}. yapboz tamam.`);
          setTimeout(() => {
              setRound(r => r + 1);
          }, 2500);
      } else {
          setCompleted(true);
          speak("Tebrikler! Bütün yapbozları bitirdin!");
          setTimeout(() => {
              onBack();
          }, 4000);
      }
  };

  if (completed) {
      return (
        <div className="flex flex-col items-center justify-center h-full">
            <div className="text-9xl animate-bounce mb-4">🏆</div>
            <h2 className="text-4xl font-bold text-yellow-600 bg-white/80 p-4 rounded-xl shadow-lg">Oyun Bitti!</h2>
        </div>
      );
  }

  return (
    <div className="flex flex-col items-center h-full p-4">
      <div className="w-full flex justify-between items-center mb-4">
        <button onClick={onBack} className="px-4 py-2 bg-white rounded-full text-gray-700 font-bold hover:bg-gray-100 shadow-md border-b-4 border-gray-300">
          <i className="fas fa-arrow-left mr-2"></i> Çıkış
        </button>
        <div className="bg-green-100 text-green-800 px-4 py-2 rounded-full font-bold border-2 border-green-200">
           Yapboz {round} / {TOTAL_ROUNDS}
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center items-center relative w-full max-w-md">
        
        {/* Puzzle Board */}
        <div className="bg-white p-4 rounded-3xl shadow-2xl border-b-8 border-gray-200 w-full aspect-square flex items-center justify-center relative">
            
            {solved && <div className="absolute z-50 text-9xl animate-bounce drop-shadow-lg">🎉</div>}

            <div className="grid grid-cols-2 gap-2 w-full h-full">
            {pieces.map((pieceVal, currentIdx) => (
                <button
                key={currentIdx}
                onClick={() => handlePieceClick(currentIdx)}
                className={`
                    relative rounded-2xl flex items-center justify-center overflow-hidden
                    transition-all duration-300 border-4
                    ${selectedIdx === currentIdx ? 'ring-4 ring-blue-500 z-10 scale-105 border-blue-400' : 'border-transparent'}
                    ${solved ? 'bg-green-50' : 'bg-blue-50 hover:bg-blue-100'}
                `}
                >
                {/* Visual Logic: 
                    We use a combination of background color and corner positioning to simulate a "piece".
                    Red = Top Left, Blue = Top Right, Green = Bottom Left, Yellow = Bottom Right.
                */}
                <div className={`w-full h-full absolute inset-0 opacity-20
                    ${pieceVal === 0 ? 'bg-red-500' : ''}
                    ${pieceVal === 1 ? 'bg-blue-500' : ''}
                    ${pieceVal === 2 ? 'bg-green-500' : ''}
                    ${pieceVal === 3 ? 'bg-yellow-500' : ''}
                `}></div>
                
                {/* The Character Emoji Part */}
                <div className={`text-7xl transform transition-transform duration-500
                    ${pieceVal === 0 ? '-translate-x-4 -translate-y-4' : ''}
                    ${pieceVal === 1 ? 'translate-x-4 -translate-y-4' : ''}
                    ${pieceVal === 2 ? '-translate-x-4 translate-y-4' : ''}
                    ${pieceVal === 3 ? 'translate-x-4 translate-y-4' : ''}
                `}>
                    {character.emoji}
                </div>

                {/* Number hint for kids */}
                <span className="absolute bottom-2 right-2 text-gray-400 text-xl font-bold opacity-50">
                    {pieceVal + 1}
                </span>

                </button>
            ))}
            </div>
        </div>

        <p className="mt-8 text-gray-600 text-center font-medium bg-white/60 px-4 py-2 rounded-full">
            {solved ? "Harikasın!" : "Parçaları doğru yere koy."}
        </p>
      </div>
    </div>
  );
};

export default PuzzleGame;