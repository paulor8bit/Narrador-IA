export enum AppState {
  IDLE = 'IDLE',
  PARSING = 'PARSING',
  READY_TO_GENERATE = 'READY_TO_GENERATE',
  ERROR = 'ERROR'
}

export enum ChapterStatus {
  IDLE = 'IDLE',
  GENERATING = 'GENERATING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export interface Chapter {
  id: string;
  title: string;
  content: string;
  status: ChapterStatus;
  audioBlob: Blob | null;
  progress: number; // 0 to 100 for this chapter
}

export enum VoiceGender {
  FEMALE = 'FEMALE',
  MALE = 'MALE'
}

export interface ProcessingProgress {
  currentChunk: number;
  totalChunks: number;
}