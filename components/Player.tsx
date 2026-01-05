import React, { useEffect, useRef, useState } from 'react';

interface PlayerProps {
  audioBlob: Blob | null;
  fileName: string;
}

const Player: React.FC<PlayerProps> = ({ audioBlob, fileName }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (audioBlob) {
      const newUrl = URL.createObjectURL(audioBlob);
      setUrl(newUrl);
      return () => {
        URL.revokeObjectURL(newUrl);
      };
    }
  }, [audioBlob]);

  if (!url) return null;

  return (
    <div className="w-full max-w-xl mx-auto bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-700 animate-fade-in">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
        Áudio Gerado com Sucesso
      </h3>
      
      <audio 
        ref={audioRef} 
        controls 
        className="w-full mb-6 [&::-webkit-media-controls-panel]:bg-slate-700 [&::-webkit-media-controls-current-time-display]:text-slate-300"
        src={url}
      />

      <div className="flex justify-center">
        <a 
          href={url} 
          download={`${fileName.replace(/\.[^/.]+$/, "")}_narrado.wav`}
          className="inline-flex items-center justify-center px-6 py-3 text-base font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-800 transition-all duration-200 shadow-lg shadow-blue-500/20"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
          </svg>
          Baixar Áudio Completo (.wav)
        </a>
      </div>
      <p className="text-xs text-center text-slate-500 mt-3">
        O arquivo gerado é um WAV de alta qualidade (24kHz).
      </p>
    </div>
  );
};

export default Player;