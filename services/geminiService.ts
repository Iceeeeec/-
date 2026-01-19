import { AIActionType, Language } from "../types";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const BASE_URL = "https://jeniya.top/v1";
const MODEL = "gemini-2.5-flash";

export async function* streamAIContent(
  currentText: string,
  action: AIActionType,
  contextTitle: string,
  language: Language
): AsyncGenerator<string, void, unknown> {
  if (!API_KEY) {
    console.warn("API Key is missing. AI features will not work.");
    return;
  }

  // Adjust system instruction based on language - 明确要求使用 Markdown 格式
  const systemMessage = language === 'zh' 
    ? "你是一个日记应用的写作助手。保持专业但个性化的语气。请用中文回答。你的回答必须使用 Markdown 格式，包括标题（##）、列表（- ）、粗体（**文本**）、斜体（*文本*）等格式。" 
    : "You are a helpful writing assistant for a journal app. Keep the tone professional but personal. Answer in English. Your response MUST use Markdown formatting, including headings (##), lists (- ), bold (**text**), italic (*text*), etc.";

  let userPrompt = "";

  switch (action) {
    case AIActionType.CONTINUE:
      userPrompt = language === 'zh'
        ? `根据现有的上下文继续写日记。保持自然的流畅度。使用 Markdown 格式编写（可以使用列表、标题、粗体等）。
           标题: ${contextTitle}
           当前文本: "${currentText}"
           
           只输出续写的内容。不要重复现有的文本。必须使用 Markdown 格式。`
        : `Continue writing the following journal entry based on the existing context. Keep the flow natural and continue from where the text ends. Use Markdown formatting (lists, headings, bold, etc.).
           Title: ${contextTitle}
           Current Text: "${currentText}"
           
           Output only the continuation text. Do not repeat the existing text. MUST use Markdown format.`;
      break;
    case AIActionType.FIX_GRAMMAR:
      userPrompt = language === 'zh'
        ? `修复以下文本的语法和拼写错误。不要显著改变原意或语气。保持原有的 Markdown 格式（如列表、标题、粗体等）。只返回修改后的文本。
           
           文本: "${currentText}"`
        : `Fix the grammar and spelling of the following text. Do not change the meaning or tone significantly. Preserve the original Markdown formatting (lists, headings, bold, etc.). Return the corrected text only.
           
           Text: "${currentText}"`;
      break;
    case AIActionType.SUMMARIZE:
      userPrompt = language === 'zh'
        ? `将以下日记条目总结为一个简洁的段落。使用 Markdown 格式，可以使用列表突出要点。
           
           文本: "${currentText}"`
        : `Summarize the following journal entry into a concise paragraph. Use Markdown formatting, you can use lists to highlight key points.
           
           Text: "${currentText}"`;
      break;
    case AIActionType.MAKE_PROFESSIONAL:
      userPrompt = language === 'zh'
        ? `重写以下文本，使其听起来更专业、更精致，适合工作报告。使用 Markdown 格式增强可读性（如标题、列表、粗体重点）。
           
           文本: "${currentText}"`
        : `Rewrite the following text to sound more professional, polished, and suitable for a workplace report. Use Markdown formatting to enhance readability (headings, lists, bold for emphasis).
           
           Text: "${currentText}"`;
      break;
    case AIActionType.MAKE_CASUAL:
      userPrompt = language === 'zh'
        ? `重写以下文本，使其听起来更随意、放松和对话式。可以使用 Markdown 格式（如列表、emoji 等）使其更生动。
           
           文本: "${currentText}"`
        : `Rewrite the following text to sound more casual, relaxed, and conversational. You can use Markdown formatting (lists, emoji, etc.) to make it more lively.
           
           Text: "${currentText}"`;
      break;
  }

  try {
    // 使用 OpenAI 兼容的 API 格式
    const response = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: 'system',
            content: systemMessage
          },
          {
            role: 'user',
            content: userPrompt
          }
        ],
        stream: true,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error("Failed to get response reader");
    }

    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      
      // Keep the last incomplete line in buffer
      buffer = lines.pop() || "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed === 'data: [DONE]') continue;
        
        if (trimmed.startsWith('data: ')) {
          try {
            const data = JSON.parse(trimmed.slice(6));
            const content = data.choices?.[0]?.delta?.content;
            if (content) {
              yield content;
            }
          } catch (e) {
            // Skip invalid JSON chunks
            console.warn("Failed to parse SSE chunk:", e);
          }
        }
      }
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}