import React, { useState, useRef } from 'react';
import { AppState, VoiceGender, Chapter, ChapterStatus } from './types';
import FileUpload from './components/FileUpload';
import ChapterList from './components/ChapterList';
import { chunkText } from './utils/textUtils';
import { generateSpeechChunk } from './services/geminiService';
import { pcm16ToFloat32, createWavBlob } from './utils/audioUtils';

// Config constants
// Aumentado para 5000 para reduzir drasticamente o número de chamadas e o overhead de tokens
const CHUNK_SIZE = 5000; 
const REQUEST_DELAY = 800;

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [voice, setVoice] = useState<VoiceGender>(VoiceGender.FEMALE);
  const [fileName, setFileName] = useState<string>("");
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  // Track currently processing chapter to prevent massive parallel requests
  const [processingChapterId, setProcessingChapterId] = useState<string | null>(null);

  const handleFileProcessed = (loadedChapters: Chapter[], name: string) => {
    setChapters(loadedChapters);
    setFileName(name);
    setAppState(AppState.READY_TO_GENERATE);
    setErrorMessage(null);
  };

  const updateChapter = (id: string, updates: Partial<Chapter>) => {
    setChapters(prev => prev.map(ch => ch.id === id ? { ...ch, ...updates } : ch));
  };

  const generateChapter = async (chapterId: string) => {
    if (processingChapterId) return; 
    
    const chapter = chapters.find(c => c.id === chapterId);
    if (!chapter) return;

    setProcessingChapterId(chapterId);
    updateChapter(chapterId, { status: ChapterStatus.GENERATING, progress: 0, audioBlob: null });
    setErrorMessage(null);

    // Otimizado: chunkText agora usa o novo limite de 5000 caracteres
    const chunks = chunkText(chapter.content, CHUNK_SIZE);
    const audioParts: Float32Array[] = [];
    
    try {
      for (let i = 0; i < chunks.length; i++) {
        const progress = Math.round(((i + 1) / chunks.length) * 100);
        updateChapter(chapterId, { progress });

        let retries = 3;
        let success = false;
        
        while (retries > 0 && !success) {
            try {
                const pcmData = await generateSpeechChunk(chunks[i], voice);
                audioParts.push(pcm16ToFloat32(pcmData));
                success = true;
            } catch (e) {
                retries--;
                console.warn(`Falha no bloco ${i}, tentativas restantes: ${retries}`, e);
                if (retries === 0) throw e;
                await new Promise(r => setTimeout(r, 3000)); // Espera maior em caso de erro (rate limiting)
            }
        }
        
        await new Promise(resolve => setTimeout(resolve, REQUEST_DELAY));
      }

      const blob = createWavBlob(audioParts, 24000);
      updateChapter(chapterId, { status: ChapterStatus.COMPLETE, audioBlob: blob, progress: 100 });

    } catch (err: any) {
      console.error(err);
      updateChapter(chapterId, { status: ChapterStatus.ERROR, progress: 0 });
      setErrorMessage(`Erro no capítulo "${chapter.title}": ${err.message}`);
    } finally {
      setProcessingChapterId(null);
    }
  };

  const reset = () => {
    setAppState(AppState.IDLE);
    setChapters([]);
    setFileName("");
    setProcessingChapterId(null);
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col">
      {/* Header */}
      <header className="bg-slate-950 border-b border-slate-800 py-6 px-4 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path>
                </svg>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Narrador IA</h1>
          </div>
          <div className="flex items-center gap-4">
             {appState === AppState.READY_TO_GENERATE && (
                 <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
                    <button 
                        onClick={() => setVoice(VoiceGender.FEMALE)}
                        className={`px-3 py-1 text-sm rounded-md transition-all ${voice === VoiceGender.FEMALE ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
                    >
                        Mulher
                    </button>
                    <button 
                        onClick={() => setVoice(VoiceGender.MALE)}
                        className={`px-3 py-1 text-sm rounded-md transition-all ${voice === VoiceGender.MALE ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
                    >
                        Homem
                    </button>
                 </div>
             )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto p-4 sm:p-8">
        
        {/* Step 1: File Upload */}
        {appState === AppState.IDLE && (
          <div className="animate-fade-in space-y-8">
            <div className="text-center space-y-4 mb-12">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
                Transforme Livros em Áudio
              </h2>
              <p className="text-lg text-slate-400 max-w-2xl mx-auto">
                Faça upload de um arquivo EPUB ou TXT. O sistema identificará os capítulos para você narrar e baixar individualmente de forma otimizada.
              </p>
            </div>
            
            <FileUpload onFileProcessed={handleFileProcessed} isProcessing={false} />
          </div>
        )}

        {/* Step 2: Chapter List */}
        {appState === AppState.READY_TO_GENERATE && (
          <div className="animate-fade-in space-y-6">
             <div className="flex items-center justify-between pb-4 border-b border-slate-800">
               <div>
                  <h3 className="text-xl font-semibold text-white truncate max-w-md">{fileName}</h3>
                  <p className="text-sm text-slate-400">{chapters.length} Capítulos identificados</p>
               </div>
               <button onClick={reset} className="text-sm text-red-400 hover:text-red-300 underline">
                 Escolher outro livro
               </button>
             </div>

            {errorMessage && (
                <div className="p-4 bg-red-900/30 border border-red-800 rounded-lg text-red-200 text-sm flex items-center gap-2">
                    <span>⚠️</span> {errorMessage}
                </div>
            )}

            <div className="bg-slate-900 rounded-xl">
               <ChapterList 
                 chapters={chapters} 
                 onGenerateChapter={generateChapter}
                 isGlobalProcessing={!!processingChapterId}
               />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;