import React, { useRef, useState, useEffect } from 'react';
import { Character } from '../types';
import { generateColoringOutline } from '../services/genai';
import { speak, playSound } from '../services/audio';

interface Props {
  character: Character;
  onBack: () => void;
}

const COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', 
  '#3b82f6', '#a855f7', '#ec4899', '#000000', '#ffffff',
];

const ColoringBoard: React.FC<Props> = ({ character, onBack }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedColor, setSelectedColor] = useState('#ef4444');
  const [isDrawing, setIsDrawing] = useState(false);
  const [bgImage, setBgImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Initialize canvas
  const initCanvas = (imgSrc: string | null) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (parent) {
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (imgSrc) {
      const img = new Image();
      img.src = imgSrc;
      img.onload = () => {
        const scale = Math.min(canvas.width / img.width, canvas.height / img.height) * 0.9;
        const x = (canvas.width / 2) - (img.width / 2) * scale;
        const y = (canvas.height / 2) - (img.height / 2) * scale;
        ctx.globalAlpha = 0.3; // Light outline
        ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
        ctx.globalAlpha = 1.0;
      };
    }
  };

  useEffect(() => {
    speak(`${character.name} için bir resim çiziyorum. Hadi boyayalım!`);
    const fetchOutline = async () => {
      setLoading(true);
      const b64 = await generateColoringOutline(character.promptKeyword);
      setBgImage(b64);
      setLoading(false);
    };

    if (!bgImage) fetchOutline();
  }, [character.promptKeyword]);

  useEffect(() => {
    if (!loading) initCanvas(bgImage);
  }, [bgImage, loading]);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx) ctx.beginPath();
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let x, y;

    if ('touches' in e) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = (e as React.MouseEvent).clientX - rect.left;
      y = (e as React.MouseEvent).clientY - rect.top;
    }

    ctx.lineWidth = selectedColor === '#ffffff' ? 30 : 10;
    ctx.lineCap = 'round';
    ctx.strokeStyle = selectedColor;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handleColorSelect = (c: string) => {
    setSelectedColor(c);
    playSound('pop');
  };

  return (
    <div className="flex flex-col h-full p-2 relative">
      <div className="flex justify-between items-center mb-2">
        <button onClick={onBack} className="px-4 py-2 bg-gray-200 rounded-full text-gray-700 font-bold">
            <i className="fas fa-arrow-left mr-2"></i> Geri
        </button>
        <button onClick={() => initCanvas(bgImage)} className="w-10 h-10 rounded-full bg-red-100 text-red-500">
            <i className="fas fa-trash"></i>
        </button>
      </div>

      <div className="flex justify-center space-x-2 mb-2 p-2 bg-white rounded-full shadow-sm overflow-x-auto no-scrollbar">
        {COLORS.map(color => (
          <button
            key={color}
            onClick={() => handleColorSelect(color)}
            className={`w-10 h-10 rounded-full border-4 flex-shrink-0 ${selectedColor === color ? 'scale-110 border-gray-400' : 'border-transparent'}`}
            style={{ backgroundColor: color }}
          >
             {color === '#ffffff' && <i className="fas fa-eraser text-gray-400"></i>}
          </button>
        ))}
      </div>

      <div className="flex-1 bg-white rounded-3xl shadow-inner border-4 border-pink-200 overflow-hidden relative">
        {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
                <p className="text-pink-500 font-bold animate-pulse">Kağıt Hazırlanıyor...</p>
            </div>
        )}
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseUp={stopDrawing}
          onMouseMove={draw}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchEnd={stopDrawing}
          onTouchMove={draw}
          className="touch-none cursor-crosshair w-full h-full"
        />
      </div>
    </div>
  );
};

export default ColoringBoard;