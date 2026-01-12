import { GoogleGenAI } from "@google/genai";
import { AIActionType } from "../types";

const getGeminiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API Key is missing. AI features will not work.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export async function* streamAIContent(
  currentText: string,
  action: AIActionType,
  contextTitle: string
): AsyncGenerator<string, void, unknown> {
  const ai = getGeminiClient();
  if (!ai) return;

  let prompt = "";
  let systemInstruction = "You are a helpful writing assistant for a journal app. Keep the tone professional but personal.";

  switch (action) {
    case AIActionType.CONTINUE:
      prompt = `Continue writing the following journal entry based on the existing context. Keep the flow natural and continue from where the text ends. 
      Title: ${contextTitle}
      Current Text: "${currentText}"
      
      Output only the continuation text. Do not repeat the existing text.`;
      break;
    case AIActionType.FIX_GRAMMAR:
      prompt = `Fix the grammar and spelling of the following text. Do not change the meaning or tone significantly. Return the corrected text only.
      
      Text: "${currentText}"`;
      break;
    case AIActionType.SUMMARIZE:
      prompt = `Summarize the following journal entry into a concise paragraph.
      
      Text: "${currentText}"`;
      break;
    case AIActionType.MAKE_PROFESSIONAL:
      prompt = `Rewrite the following text to sound more professional, polished, and suitable for a workplace report.
      
      Text: "${currentText}"`;
      break;
    case AIActionType.MAKE_CASUAL:
      prompt = `Rewrite the following text to sound more casual, relaxed, and conversational.
      
      Text: "${currentText}"`;
      break;
  }

  try {
    const response = await ai.models.generateContentStream({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction,
      }
    });

    for await (const chunk of response) {
      if (chunk.text) {
        yield chunk.text;
      }
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}
