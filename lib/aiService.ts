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
  /** Routage modèle : 'mini' = 17x moins cher (extractions, suggestions),
      'full' = GPT-4o (conversations, dégustation). Défaut : full. */
  tier?: 'mini' | 'full';
};

export async function createChatCompletion(request: ChatCompletionRequest) {
  const { tier, ...rest } = request;
  const { data, error } = await supabase.functions.invoke('sommelier-chat', {
    body: { action: 'chat-completion', tier: tier ?? 'full', request: rest },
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
  // Certains modèles renvoient du JSON entouré de ```json ... ``` malgré
  // response_format. On nettoie avant de parser.
  let cleaned = text.trim();
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) cleaned = fenceMatch[1].trim();
  // Dernier recours : extraire le premier objet JSON de la réponse
  if (!cleaned.startsWith('{') && !cleaned.startsWith('[')) {
    const objMatch = cleaned.match(/[\{\[][\s\S]*[\}\]]/);
    if (objMatch) cleaned = objMatch[0];
  }
  try {
    return JSON.parse(cleaned) as T;
  } catch (e) {
    throw new Error(`Reponse IA non JSON : ${text.slice(0, 200)}`);
  }
}
