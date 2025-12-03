import React, { useState, useEffect } from 'react';
import { getColorMatchLevel } from '../services/genai';
import { speak, playSound } from '../services/audio';

interface Props {
  onBack: () => void;
}

const TOTAL_ROUNDS = 5;
const COLORS = [
  { hex: '#ef4444', name: 'Kırmızı' },
  { hex: '#3b82f6', name: 'Mavi' },
  { hex: '#eab308', name: 'Sarı' },
  { hex: '#22c55e', name: 'Yeşil' },
  { hex: '#a855f7', name: 'Mor' },
  { hex: '#f97316', name: 'Turuncu' }
];

const ColorMatchGame: React.FC<Props> = ({ onBack }) => {
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [levelData, setLevelData] = useState<any>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [shapeFill, setShapeFill] = useState<string>('#ffffff'); // Default white
  const [gameState, setGameState] = useState<'playing' | 'success' | 'completed'>('playing');

  useEffect(() => {
    loadLevel(1);
  }, []);

  const loadLevel = (r: number) => {
    if (r > TOTAL_ROUNDS) {
      finishGame();
      return;
    }
    setGameState('playing');
    setShapeFill('#ffffff');
    setSelectedColor(null);
    const data = getColorMatchLevel(r);
    setLevelData(data);
    speak(`${data.shapeName} ${data.colorName} renge boya!`);
  };

  const handleColorSelect = (color: string) => {
    setSelectedColor(color);
    playSound('pop');
  };

  const handleShapeClick = () => {
    if (gameState !== 'playing' || !selectedColor || !levelData) return;

    setShapeFill(selectedColor);

    if (selectedColor === levelData.targetColor) {
      setGameState('success');
      playSound('correct');
      speak("Harika! Doğru renk.");
      setScore(s => s + 10);
      
      setTimeout(() => {
        const next = round + 1;
        setRound(next);
        loadLevel(next);
      }, 1500);
    } else {
      playSound('wrong');
      speak("Bu renk yanlış. Tekrar dene!");
      setScore(s => Math.max(0, s - 5));
      setTimeout(() => setShapeFill('#ffffff'), 500);
    }
  };

  const finishGame = () => {
    setGameState('completed');
    speak(`Tebrikler! Hepsini boyadın. Puanın ${score}.`);
  };

  const renderShape = (type: string) => {
    const commonClasses = "w-48 h-48 drop-shadow-xl transition-all duration-300 cursor-pointer hover:scale-105 border-4 border-black";
    const style = { backgroundColor: shapeFill };

    switch(type) {
      case 'circle':
        return <div className={`${commonClasses} rounded-full`} style={style} onClick={handleShapeClick}></div>;
      case 'square':
        return <div className={`${commonClasses} rounded-3xl`} style={style} onClick={handleShapeClick}></div>;
      case 'triangle':
        // CSS Triangle is tricky with background color changes, using SVG instead
        return (
          <svg viewBox="0 0 100 100" className="w-56 h-56 drop-shadow-xl cursor-pointer hover:scale-105" onClick={handleShapeClick}>
             <polygon points="50,10 90,90 10,90" fill={shapeFill} stroke="black" strokeWidth="3" />
          </svg>
        );
      case 'star':
        return (
          <svg viewBox="0 0 100 100" className="w-56 h-56 drop-shadow-xl cursor-pointer hover:scale-105" onClick={handleShapeClick}>
            <polygon points="50,5 61,40 98,40 68,60 79,95 50,75 21,95 32,60 2,40 39,40" fill={shapeFill} stroke="black" strokeWidth="3" />
          </svg>
        );
      case 'heart':
         return (
             <svg viewBox="0 0 100 100" className="w-56 h-56 drop-shadow-xl cursor-pointer hover:scale-105" onClick={handleShapeClick}>
               <path d="M50,88 C50,88 10,60 10,35 C10,20 20,10 35,10 C45,10 50,20 50,20 C50,20 55,10 65,10 C80,10 90,20 90,35 C90,60 50,88 50,88 Z" fill={shapeFill} stroke="black" strokeWidth="3" />
             </svg>
         );
      default:
        return <div className={`${commonClasses}`} style={style} onClick={handleShapeClick}></div>;
    }
  };

  if (gameState === 'completed') {
    return (
      <div className="flex flex-col items-center justify-center h-full p-4">
        <div className="text-9xl animate-bounce mb-4">🎨</div>
        <h2 className="text-4xl font-bold text-pink-600 bg-white/80 p-4 rounded-xl shadow-lg mb-4">Boyama Bitti!</h2>
        <div className="text-3xl font-bold text-pink-600 bg-pink-100 px-8 py-4 rounded-full border-4 border-pink-200">
            Skor: {score}
        </div>
        <button onClick={onBack} className="mt-8 px-8 py-3 bg-gray-200 rounded-full font-bold">Çıkış</button>
      </div>
    );
  }

  if (!levelData) return <div>Yükleniyor...</div>;

  return (
    <div className="flex flex-col items-center h-full p-4 overflow-hidden">
      <div className="w-full flex justify-between items-center mb-4">
        <button onClick={onBack} className="px-4 py-2 bg-white rounded-full text-gray-700 font-bold hover:bg-gray-100 shadow-md border-b-4 border-gray-300">
          <i className="fas fa-arrow-left mr-2"></i>
        </button>
        <div className="flex gap-2">
            <div className="bg-pink-100 text-pink-800 px-4 py-2 rounded-full font-bold border-2 border-pink-200">
            {round}/{TOTAL_ROUNDS}
            </div>
            <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full font-bold border-2 border-blue-200">
            ⭐ {score}
            </div>
        </div>
      </div>

      <h2 className="text-2xl font-bold text-gray-700 bg-white/90 px-6 py-3 rounded-xl shadow-md mb-8 text-center border-2 border-gray-200">
         {levelData.shapeName} <span style={{color: levelData.targetColor}}>{levelData.colorName}</span> Renge Boya!
      </h2>

      {/* Drawing Area */}
      <div className="flex-1 flex items-center justify-center w-full relative">
        {gameState === 'success' && <div className="absolute top-0 text-6xl animate-bounce z-10">✨</div>}
        {renderShape(levelData.shapeType)}
      </div>

      {/* Palette */}
      <div className="bg-white p-4 rounded-2xl shadow-lg border-4 border-gray-200 w-full max-w-lg mb-4">
         <div className="flex justify-around items-center">
            {COLORS.map((c) => (
                <button
                    key={c.hex}
                    onClick={() => handleColorSelect(c.hex)}
                    className={`w-14 h-14 rounded-full border-4 shadow-sm transform transition-all 
                        ${selectedColor === c.hex ? 'scale-110 ring-4 ring-gray-300 z-10' : 'hover:scale-105'}
                    `}
                    style={{ backgroundColor: c.hex, borderColor: 'white' }}
                >
                </button>
            ))}
         </div>
      </div>
    </div>
  );
};

export default ColorMatchGame;