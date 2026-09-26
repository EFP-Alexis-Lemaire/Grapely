import { supabase } from '@/lib/supabase';

export type ChatMessage = {
  role: 'system' | 'user' | 'assistant';
  content: unknown;
};

type ChatCompletionRequest = {
  messages: ChatMessage[];
  max_tokens?: number;
  temperature?: number;
  response_format?: { type: 'json_object' };
};

export async function createChatCompletion(request: ChatCompletionRequest) {
  const { data, error } = await supabase.functions.invoke('sommelier-chat', {
    body: { action: 'chat-completion', request },
  });

  if (error) throw error;
  if (data?.error) throw new Error(data.error);
  return data.data;
}

export async function getChatText(request: ChatCompletionRequest): Promise<string> {
  const data = await createChatCompletion(request);
  return data.choices?.[0]?.message?.content ?? '';
}

export async function getChatJson<T>(request: ChatCompletionRequest): Promise<T> {
  const text = await getChatText({ ...request, response_format: { type: 'json_object' } });
  if (!text) throw new Error('Reponse vide de l\'IA.');
  return JSON.parse(text) as T;
}
