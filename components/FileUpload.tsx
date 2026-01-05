import React, { useRef, useState } from 'react';
import { parseFile } from '../utils/epubParser';
import { Chapter } from '../types';

interface FileUploadProps {
  onFileProcessed: (chapters: Chapter[], fileName: string) => void;
  isProcessing: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileProcessed, isProcessing }) => {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (file: File) => {
    setError(null);
    if (!file) return;

    const extension = file.name.split('.').pop()?.toLowerCase();
    if (extension !== 'txt' && extension !== 'epub') {
      setError("Por favor, envie apenas arquivos .epub ou .txt");
      return;
    }

    setIsLoading(true);
    try {
      const chapters = await parseFile(file);
      onFileProcessed(chapters, file.name);
    } catch (e: any) {
      setError(e.message || "Erro ao processar arquivo");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto mb-8">
      <div
        className={`relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer transition-colors duration-300 ${
          dragActive
            ? "border-blue-500 bg-blue-500/10"
            : "border-slate-600 bg-slate-800/50 hover:bg-slate-800 hover:border-slate-500"
        } ${isProcessing || isLoading ? "opacity-50 pointer-events-none" : ""}`}
        onDragEnter={(e) => { e.preventDefault(); e.stopPropagation(); setDragActive(true); }}
        onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setDragActive(false); }}
        onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
          {isLoading ? (
            <div className="flex flex-col items-center">
               <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
               <p className="text-sm text-slate-300">Lendo arquivo...</p>
            </div>
          ) : (
            <>
              <svg className="w-12 h-12 mb-4 text-slate-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16">
                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"/>
              </svg>
              <p className="mb-2 text-sm text-slate-300"><span className="font-semibold">Clique para enviar</span> ou arraste o arquivo</p>
              <p className="text-xs text-slate-500">EPUB ou TXT (Livros em Português)</p>
            </>
          )}
        </div>
        <input 
          ref={inputRef}
          type="file" 
          className="hidden" 
          accept=".txt,.epub" 
          onChange={handleChange} 
          disabled={isProcessing || isLoading}
        />
      </div>
      {error && (
        <div className="mt-4 p-4 text-sm text-red-400 bg-red-900/20 rounded-lg border border-red-900/50">
          {error}
        </div>
      )}
    </div>
  );
};

export default FileUpload;