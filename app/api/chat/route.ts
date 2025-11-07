import { NextRequest, NextResponse } from 'next/server';

const SYSTEM_PROMPT =
  'You are WhatsHelp, a concise, friendly support assistant. Be brief and helpful.';

async function callOpenAI(messages: Array<{ role: string; content: string }>) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
        temperature: 0.3,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content?.trim();
    if (!content) return null;
    return content;
  } catch {
    return null;
  }
}

function fallbackReply(userText: string): string {
  const lower = userText.toLowerCase();
  if (!userText.trim()) return 'Hi! How can I help you today?';
  if (/(price|cost|plan|subscribe)/.test(lower))
    return 'Our basic plan is $9/mo, pro is $29/mo.';
  if (/(help|support|issue|problem)/.test(lower))
    return 'I can help with setup, billing, and troubleshooting. What?s the issue?';
  if (/(hello|hi|hey)/.test(lower)) return 'Hello! What can I do for you?';
  return 'Got it. Could you share a bit more detail?';
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const messages = (body?.messages ?? []) as Array<{ role: string; content: string }>;
  const userText = messages?.[messages.length - 1]?.content ?? '';

  const openAIResponse = await callOpenAI(messages);
  const reply = openAIResponse ?? fallbackReply(userText);

  return NextResponse.json({ reply });
}
