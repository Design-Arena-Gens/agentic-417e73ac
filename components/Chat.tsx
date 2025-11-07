"use client";

import { useEffect, useMemo, useRef, useState } from 'react';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
};

function formatTime(ts: number) {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: 'Hi! I\'m WhatsHelp. Ask me anything about support or pricing.',
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  const canSend = useMemo(() => input.trim().length > 0 && !loading, [input, loading]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, loading]);

  async function send() {
    if (!canSend) return;
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: input.trim(),
      timestamp: Date.now(),
    };
    setMessages((m) => [...m, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const payload = {
        messages: [...messages, userMessage].map((m) => ({ role: m.role, content: m.content })),
      };
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      const assistant: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: String(data?.reply ?? 'Sorry, something went wrong.'),
        timestamp: Date.now(),
      };
      setMessages((m) => [...m, assistant]);
    } catch (e) {
      const assistant: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'Network error. Please try again.',
        timestamp: Date.now(),
      };
      setMessages((m) => [...m, assistant]);
    } finally {
      setLoading(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <div className="app">
      <div className="phone">
        <header className="topbar">
          <div className="avatar" aria-hidden />
          <div className="meta">
            <div className="name">WhatsHelp</div>
            <div className="status">online</div>
          </div>
        </header>

        <main className="messages" role="log" aria-live="polite">
          {messages.map((m) => (
            <div key={m.id} className={`bubble ${m.role}`}>
              <div className="content">{m.content}</div>
              <div className="time">{formatTime(m.timestamp)}</div>
            </div>
          ))}
          {loading && (
            <div className="bubble assistant typing">
              <div className="dots">
                <span />
                <span />
                <span />
              </div>
            </div>
          )}
          <div ref={endRef} />
        </main>

        <footer className="composer">
          <input
            aria-label="Message"
            placeholder="Type a message"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
          />
          <button onClick={send} disabled={!canSend} aria-busy={loading}>
            Send
          </button>
        </footer>
      </div>
    </div>
  );
}
