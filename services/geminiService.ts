import { GoogleGenAI } from "@google/genai";
import { AIActionType, Language } from "../types";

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
  contextTitle: string,
  language: Language
): AsyncGenerator<string, void, unknown> {
  const ai = getGeminiClient();
  if (!ai) return;

  let prompt = "";
  // Adjust system instruction based on language
  const langInstruction = language === 'zh' 
    ? "你是一个日记应用的写作助手。保持专业但个性化的语气。请用中文回答。" 
    : "You are a helpful writing assistant for a journal app. Keep the tone professional but personal. Answer in English.";
    
  const systemInstruction = langInstruction;

  switch (action) {
    case AIActionType.CONTINUE:
      prompt = language === 'zh'
        ? `根据现有的上下文继续写日记。保持自然的流畅度。
           标题: ${contextTitle}
           当前文本: "${currentText}"
           
           只输出续写的内容。不要重复现有的文本。`
        : `Continue writing the following journal entry based on the existing context. Keep the flow natural and continue from where the text ends. 
           Title: ${contextTitle}
           Current Text: "${currentText}"
           
           Output only the continuation text. Do not repeat the existing text.`;
      break;
    case AIActionType.FIX_GRAMMAR:
      prompt = language === 'zh'
        ? `修复以下文本的语法和拼写错误。不要显著改变原意或语气。只返回修改后的文本。
           
           文本: "${currentText}"`
        : `Fix the grammar and spelling of the following text. Do not change the meaning or tone significantly. Return the corrected text only.
           
           Text: "${currentText}"`;
      break;
    case AIActionType.SUMMARIZE:
      prompt = language === 'zh'
        ? `将以下日记条目总结为一个简洁的段落。
           
           文本: "${currentText}"`
        : `Summarize the following journal entry into a concise paragraph.
           
           Text: "${currentText}"`;
      break;
    case AIActionType.MAKE_PROFESSIONAL:
      prompt = language === 'zh'
        ? `重写以下文本，使其听起来更专业、更精致，适合工作报告。
           
           文本: "${currentText}"`
        : `Rewrite the following text to sound more professional, polished, and suitable for a workplace report.
           
           Text: "${currentText}"`;
      break;
    case AIActionType.MAKE_CASUAL:
      prompt = language === 'zh'
        ? `重写以下文本，使其听起来更随意、放松和对话式。
           
           文本: "${currentText}"`
        : `Rewrite the following text to sound more casual, relaxed, and conversational.
           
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