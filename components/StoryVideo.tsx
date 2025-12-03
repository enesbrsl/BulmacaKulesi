import React, { useState, useEffect } from 'react';
import { Character } from '../types';
import { generateStoryVideo } from '../services/genai';

interface Props {
  character: Character;
}

const StoryVideo: React.FC<Props> = ({ character }) => {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsKey, setNeedsKey] = useState(false);

  const handleGenerate = async () => {
    // Check key requirements for Veo
    if (window.aistudio) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (!hasKey) {
            setNeedsKey(true);
            return;
        }
    }

    setLoading(true);
    setError(null);
    setNeedsKey(false);
    
    try {
      const url = await generateStoryVideo(character.promptKeyword);
      if (url) {
        setVideoUrl(url);
      } else {
        setError("Video oluşturulamadı, tekrar dene!");
      }
    } catch (err: any) {
      // Very basic check for 404/auth errors often thrown by Veo if key is missing/invalid project
      if (err.message?.includes('Requested entity was not found') || err.message?.includes('404')) {
         setNeedsKey(true);
      } else {
         setError("Bir hata oluştu.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSelectKey = async () => {
      if (window.aistudio) {
          await window.aistudio.openSelectKey();
          // Assume success and try generating
          setNeedsKey(false);
          handleGenerate();
      }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-4">
      <div className="w-full max-w-2xl bg-white rounded-3xl p-6 shadow-xl border-4 border-purple-200 min-h-[400px] flex flex-col items-center justify-center text-center">
        
        {!videoUrl && !loading && !needsKey && (
          <div className="space-y-6">
            <div className="text-8xl animate-bounce">{character.emoji}</div>
            <h3 className="text-2xl font-bold text-gray-700">
              {character.name} ile bir hikaye izle!
            </h3>
            <button 
              onClick={handleGenerate}
              className="px-8 py-4 bg-purple-500 hover:bg-purple-600 text-white rounded-full text-xl font-bold shadow-lg transform transition active:scale-95"
            >
              <i className="fas fa-play mr-3"></i>
              Filmi Başlat
            </button>
          </div>
        )}

        {needsKey && (
             <div className="space-y-6 max-w-md">
                <i className="fas fa-key text-6xl text-yellow-500"></i>
                <h3 className="text-xl font-bold text-gray-700">Anahtar Gerekli</h3>
                <p className="text-gray-500">Video oluşturmak için özel bir izin gerekiyor. Ailenden yardım isteyebilirsin.</p>
                <button 
                onClick={handleSelectKey}
                className="px-8 py-4 bg-yellow-500 hover:bg-yellow-600 text-white rounded-full text-xl font-bold shadow-lg"
                >
                Anahtar Seç
                </button>
                <div className="mt-4 text-xs text-gray-400">
                    <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="underline">
                        Billing Info
                    </a>
                </div>
           </div>
        )}

        {loading && (
          <div className="space-y-6">
            <div className="relative w-32 h-32">
                <div className="absolute inset-0 border-8 border-purple-100 rounded-full"></div>
                <div className="absolute inset-0 border-8 border-purple-500 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <p className="text-xl font-bold text-purple-600 animate-pulse">
              Hikaye hazırlanıyor...
            </p>
            <p className="text-sm text-gray-400">(Bu biraz zaman alabilir, bekle lütfen!)</p>
          </div>
        )}

        {videoUrl && (
          <div className="w-full h-full flex flex-col items-center">
             <video 
                src={videoUrl} 
                controls 
                autoPlay 
                className="w-full rounded-xl shadow-inner bg-black aspect-video"
             />
             <button 
                onClick={() => setVideoUrl(null)}
                className="mt-6 px-6 py-3 bg-gray-200 text-gray-700 rounded-full font-bold hover:bg-gray-300"
             >
                <i className="fas fa-redo mr-2"></i>
                Yeniden
             </button>
          </div>
        )}

        {error && !needsKey && (
            <div className="text-center space-y-4">
                <div className="text-5xl">😕</div>
                <p className="text-red-500 font-bold">{error}</p>
                <button 
                  onClick={handleGenerate}
                  className="px-6 py-2 bg-blue-500 text-white rounded-full"
                >
                    Tekrar Dene
                </button>
            </div>
        )}
      </div>
    </div>
  );
};

export default StoryVideo;