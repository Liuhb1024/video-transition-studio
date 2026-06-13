import { dmxFetch } from "./client";

type ChatResponse = {
  choices?: Array<{ message?: { content?: string } }>;
  usage?: unknown;
};

export async function dmxChatCompletion(params: {
  model: string;
  messages: Array<{ role: string; content: string | unknown }>;
  max_tokens?: number;
  temperature?: number;
  userId?: string;
}) {
  const response = await dmxFetch<ChatResponse>("/chat/completions", {
    method: "POST",
    body: JSON.stringify({
      model: params.model,
      messages: params.messages,
      max_tokens: params.max_tokens,
      temperature: params.temperature
    }),
    userId: params.userId
  });
  const text = response.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("模型未返回内容");
  return { text, usage: response.usage };
}
