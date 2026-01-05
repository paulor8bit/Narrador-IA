import React, { useRef, useState, useEffect } from 'react';
import { Chapter, ChapterStatus } from '../types';

interface ChapterListProps {
  chapters: Chapter[];
  onGenerateChapter: (id: string) => void;
  isGlobalProcessing: boolean; // Limits concurrent generation if needed
}

const ChapterItem: React.FC<{ 
  chapter: Chapter; 
  onGenerate: () => void;
  disabled: boolean 
}> = ({ chapter, onGenerate, disabled }) => {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  useEffect(() => {
    if (chapter.audioBlob) {
      const url = URL.createObjectURL(chapter.audioBlob);
      setAudioUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [chapter.audioBlob]);

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 transition-all hover:bg-slate-800">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Info Info */}
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-white truncate" title={chapter.title}>
            {chapter.title}
          </h4>
          <p className="text-xs text-slate-400 mt-1">
             {Math.ceil(chapter.content.length / 1000)}k caracteres 
             {chapter.status === ChapterStatus.COMPLETE && " • Áudio pronto"}
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3 shrink-0">
          
          {chapter.status === ChapterStatus.IDLE && (
            <button
              onClick={onGenerate}
              disabled={disabled}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              Gerar Áudio
            </button>
          )}

          {chapter.status === ChapterStatus.GENERATING && (
             <div className="flex items-center gap-3 bg-slate-900/50 px-3 py-2 rounded-lg">
                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                <div className="w-24 bg-slate-700 rounded-full h-1.5">
                  <div 
                    className="bg-blue-500 h-1.5 rounded-full transition-all duration-300"
                    style={{ width: `${chapter.progress}%` }}
                  ></div>
                </div>
                <span className="text-xs font-mono text-blue-300">{Math.round(chapter.progress)}%</span>
             </div>
          )}

          {chapter.status === ChapterStatus.COMPLETE && audioUrl && (
            <div className="flex items-center gap-2">
               <audio 
                 controls 
                 src={audioUrl} 
                 className="h-8 w-40 md:w-64 [&::-webkit-media-controls-panel]:bg-slate-300" 
               />
               <a 
                 href={audioUrl} 
                 download={`${chapter.title.replace(/[^a-z0-9]/gi, '_')}.wav`}
                 className="p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors"
                 title="Baixar capítulo"
               >
                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
               </a>
            </div>
          )}

          {chapter.status === ChapterStatus.ERROR && (
             <div className="flex items-center gap-2">
                <span className="text-xs text-red-400 font-medium">Erro ao gerar</span>
                <button 
                  onClick={onGenerate}
                  className="p-1 hover:bg-slate-700 rounded text-slate-300"
                  title="Tentar novamente"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                </button>
             </div>
          )}

        </div>
      </div>
    </div>
  );
};

const ChapterList: React.FC<ChapterListProps> = ({ chapters, onGenerateChapter, isGlobalProcessing }) => {
  return (
    <div className="space-y-3">
      {chapters.map((chapter) => (
        <ChapterItem 
          key={chapter.id} 
          chapter={chapter} 
          onGenerate={() => onGenerateChapter(chapter.id)} 
          disabled={isGlobalProcessing && chapter.status !== ChapterStatus.GENERATING}
        />
      ))}
    </div>
  );
};

export default ChapterList;