
import { GoogleGenAI } from "@google/genai";
import { Language } from '../types';
import { GEMINI_API_KEY } from '../config';

let aiClient: GoogleGenAI | null = null;

// Initialize with environment variable OR config file
try {
  let apiKey = '';

  // 1. Try Config File (Highest Priority for manual deployment)
  if (GEMINI_API_KEY && !GEMINI_API_KEY.includes('YOUR_GEMINI')) {
    apiKey = GEMINI_API_KEY;
  }
  // 2. Try Vite (Standard for React/Netlify Build)
  // @ts-ignore
  else if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_KEY) {
    // @ts-ignore
    apiKey = import.meta.env.VITE_API_KEY;
  }
  // 3. Try Standard Process Env (Fallback)
  else if (typeof process !== 'undefined' && process.env && process.env.API_KEY) {
    apiKey = process.env.API_KEY;
  }

  if (apiKey) {
    aiClient = new GoogleGenAI({ apiKey });
  } else {
    console.warn("NextGen AI: No API Key found. App running in Offline Mode.");
  }
} catch (error) {
  console.error("Failed to initialize Google GenAI:", error);
}

// Helper to clean Markdown JSON
const cleanJson = (text: string) => {
  if (!text) return "{}";
  return text.replace(/```json/g, '').replace(/```/g, '').trim();
};

export const getRobotFeedback = async (
  code: string,
  language: Language,
  goal: string
): Promise<{ text: string; emotion: 'happy' | 'thinking' | 'confused' | 'excited' }> => {
  
  // FALLBACK: If no API key is provided, give a gentle offline message
  if (!aiClient) {
    return {
      text: "I'm currently offline (No API Key). I can't check your code, but keep practicing!",
      emotion: 'confused'
    };
  }

  const prompt = `
    You are a friendly, energetic robot tutor named "NextBot" for a child (age 8-12).
    The child is learning ${language}.
    
    Goal: ${goal}
    Child's Code:
    ${code}

    Task:
    1. Analyze if the code achieves the goal.
    2. If correct, give a short, high-energy congratulation (under 20 words).
    3. If incorrect, give a kind, simple hint (under 30 words).
    4. Choose emotion: 'happy', 'thinking', 'confused', 'excited'.

    Output JSON format: { "text": "...", "emotion": "..." }
  `;

  try {
    const response = await aiClient.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });

    const rawText = response.text || '{}';
    const cleanedText = cleanJson(rawText);
    const result = JSON.parse(cleanedText);

    return {
      text: result.text || "I'm processing that logic!",
      emotion: result.emotion || 'thinking'
    };
  } catch (e: any) {
    console.error("Gemini API Error:", e);
    
    if (e.message && e.message.includes('403')) {
        return { text: "Access Denied: Please check your API Key settings.", emotion: 'confused' };
    }
    if (e.message && e.message.includes('429')) {
        return { text: "My brain is tired (Quota Exceeded). Try again in a minute!", emotion: 'thinking' };
    }

    return {
      text: "Beep boop! I had a glitch processing that. Try again?",
      emotion: 'confused'
    };
  }
};

export const simulateCodeExecution = async (code: string, language: Language): Promise<string> => {
  if (!aiClient) return "Offline Mode: Cannot execute code without Cloud Connection (API Key).";

  const prompt = `
    Act as a compiler/interpreter for ${language}.
    Execute the following code and return *only* the output it would produce on the console.
    If there is an error, return a simplified error message suitable for a child.
    
    Code:
    ${code}
  `;

  try {
    const response = await aiClient.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "";
  } catch (e) {
    console.error("Execution Error:", e);
    return "Error executing code. Check console for details.";
  }
};
