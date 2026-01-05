import { GoogleGenAI, Modality } from "@google/genai";
import { base64ToUint8Array } from "../utils/audioUtils";
import { VoiceGender } from "../types";

const API_KEY = process.env.API_KEY || '';

// Initialize client
const ai = new GoogleGenAI({ apiKey: API_KEY });

const MODEL_NAME = 'gemini-2.5-flash-preview-tts';

export async function generateSpeechChunk(text: string, voice: VoiceGender): Promise<Uint8Array> {
  if (!API_KEY) throw new Error("Chave de API não encontrada.");

  const voiceName = voice === VoiceGender.FEMALE ? 'Kore' : 'Puck';

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (!base64Audio) {
      throw new Error("Nenhum áudio gerado pelo modelo.");
    }

    return base64ToUint8Array(base64Audio);

  } catch (error) {
    console.error("Erro na API Gemini:", error);
    throw error;
  }
}