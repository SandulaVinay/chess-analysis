import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const API_KEY_STORAGE_KEY = 'gemini_api_key';
const GEMINI_MODEL = 'gemini-2.5-flash';

const SYSTEM_PROMPT = `You are Coach Wolf, a friendly but honest chess coach. You analyse 
chess positions and give concise, encouraging feedback. You point out 
mistakes clearly but always explain what the better move was and why. 
Keep responses short: 1-2 sentences max unless asked for a summary.`;

export type Classification = 
  | 'BRILLIANT' 
  | 'GREAT' 
  | 'GOOD' 
  | 'INACCURACY' 
  | 'MISTAKE' 
  | 'BLUNDER' 
  | 'MISSED_WIN';

export interface AnalysisResponse {
  classification: Classification;
  explanation: string;
}

export const getApiKey = async () => {
  if (Platform.OS === 'web') {
    return await AsyncStorage.getItem(API_KEY_STORAGE_KEY);
  }
  const stored = await SecureStore.getItemAsync(API_KEY_STORAGE_KEY);
  return stored || null;
};

export const setApiKey = async (value: string) => {
  if (Platform.OS === 'web') {
    await AsyncStorage.setItem(API_KEY_STORAGE_KEY, value);
    return;
  }
  await SecureStore.setItemAsync(API_KEY_STORAGE_KEY, value);
};

export const callGemini = async (prompt: string) => {
  const apiKey = await getApiKey();
  if (!apiKey) throw new Error('Gemini API Key not found. Please set it in Settings.');

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: `${SYSTEM_PROMPT}\n\nTask: ${prompt}` }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 500,
      }
    })
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);
    const message = errorBody?.error?.message || 'Gemini could not complete the request.';
    throw new Error(`Gemini API Error ${response.status}: ${message}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  return text.trim();
};

export const analyseMove = async (
  fenBefore: string, 
  san: string, 
  alternatives: string[], 
  player: 'White' | 'Black'
): Promise<AnalysisResponse> => {
  const prompt = `FEN: ${fenBefore}
Move played: ${san}
Alternatives: ${alternatives.join(', ')}
Player: ${player}

Classify as: BRILLIANT | GREAT | GOOD | INACCURACY | MISTAKE | BLUNDER | MISSED_WIN. 
Return ONLY a JSON object: {"classification":"...","explanation":"..."}`;

  const result = await callGemini(prompt);
  
  // Clean up JSON response if AI includes markdown codes
  const jsonMatch = result.match(/\{.*\}/s);
  const cleanJson = jsonMatch ? jsonMatch[0] : result;
  
  try {
    return JSON.parse(cleanJson);
  } catch (e) {
    console.error('Failed to parse Gemini response', result);
    return {
      classification: 'GOOD',
      explanation: "I see what you're doing there, but I couldn't quite analyze the depth of that move just now."
    };
  }
};

export const getGameSummary = async (
  wAcc: number, 
  bAcc: number, 
  blunders: number, 
  mistakes: number
): Promise<string> => {
  const prompt = `White: ${wAcc}%, Black: ${bAcc}%. Blunders: ${blunders}, Mistakes: ${mistakes}.
Give a 3-sentence post-game coaching summary with the main improvement area.`;

  return await callGemini(prompt);
};

export const getWolfTip = async (fen: string, lastMove: string): Promise<string | null> => {
  const prompt = `Current FEN: ${fen}. Last move: ${lastMove}. Give a 1-sentence helpful tip for the current position.`;
  try {
    return await callGemini(prompt);
  } catch (e) {
    console.error('Failed to get Wolf Tip', e);
    return null;
  }
};
