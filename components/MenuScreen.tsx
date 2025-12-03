import React, { useEffect } from 'react';
import { AppScreen } from '../types';
import { speak, playSound } from '../services/audio';

interface Props {
  onSelectScreen: (screen: AppScreen) => void;
}

const MenuScreen: React.FC<Props> = ({ onSelectScreen }) => {
  useEffect(() => {
    speak("Ne oynamak istersin? Bir oyun seç.");
  }, []);

  const handleSelect = (screen: AppScreen, text: string) => {
    playSound('pop');
    speak(text);
    onSelectScreen(screen);
  };

  const handleHover = (text: string) => {
    speak(text);
  };

  const menuItems = [
    { id: AppScreen.ANIMAL, label: 'Hayvanı Bul', icon: '🐶', color: 'bg-orange-100 border-orange-300 text-orange-600', speech: "Hayvanı Bul Oyunu" },
    { id: AppScreen.SHAPE, label: 'Şekil Oyunu', icon: '🔺', color: 'bg-blue-100 border-blue-300 text-blue-600', speech: "Şekil Bulma Oyunu" },
    { id: AppScreen.FRUIT, label: 'Meyve Oyunu', icon: '🍎', color: 'bg-red-100 border-red-300 text-red-600', speech: "Meyve Bulma Oyunu" },
    { id: AppScreen.CUP_GAME, label: 'Topu Bul', icon: '🥤', color: 'bg-purple-100 border-purple-300 text-purple-600', speech: "Topu Bul Oyunu" },
    { id: AppScreen.CIPHER, label: 'Şifreyi Çöz', icon: '🔐', color: 'bg-indigo-100 border-indigo-300 text-indigo-600', speech: "Şifre Çözme Oyunu" },
    { id: AppScreen.COLOR_MATCH, label: 'Boya Beni', icon: '🎨', color: 'bg-pink-100 border-pink-300 text-pink-600', speech: "Boyama Oyunu" },
  ];

  return (
    <div className="flex flex-col items-center justify-center h-full p-4 animate-fade-in overflow-y-auto pt-16">
      <div className="grid grid-cols-2 gap-4 w-full max-w-md pb-4">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => handleSelect(item.id, `Hadi ${item.label} oynayalım!`)}
            onMouseEnter={() => handleHover(item.speech)}
            className={`flex flex-col items-center justify-center p-4 rounded-3xl shadow-xl border-b-8 ${item.color} transform hover:-translate-y-2 transition-all active:translate-y-0 active:border-b-0 bg-white min-h-[140px]`}
          >
            <span className="text-5xl mb-2">{item.icon}</span>
            <span className="text-lg font-bold text-center leading-tight">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default MenuScreen;