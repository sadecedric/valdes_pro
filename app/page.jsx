'use client';

import { useState, useRef, useEffect } from 'react';
import Header from '@/components/Header';
import ChatBubble from '@/components/ChatBubble';
import VoiceNote from '@/components/VoiceNote';
import PlatformsCard from '@/components/PlatformsCard';
import ChatInput from '@/components/ChatInput';
import { WELCOME_MESSAGE, QUICK_REPLIES, SIGNUP_REPLY } from '@/lib/config';
import { sendMessage } from '@/services/chatApi';
import { useRouter } from 'next/navigation';

function getSessionId() {
  const key = 'dj_session_id';
  let id = sessionStorage.getItem(key);
  if (!id) { id = crypto.randomUUID(); sessionStorage.setItem(key, id); }
  return id;
}

export default function Page() {
  const router = useRouter();
  const [isDark, setIsDark] = useState(false);
  const [messages, setMessages] = useState([]);
  const [history, setHistory] = useState([
    { role: 'assistant', content: WELCOME_MESSAGE },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef(null);
  const sessionIdRef = useRef(null);

  useEffect(() => {
    sessionIdRef.current = getSessionId();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (text) => {
    const normalizedText = text.toLocaleLowerCase('fr');
    if (normalizedText.includes('crash')) {
      router.push('/crash');
      return;
    }
    const asksForPredictor = /\b(bot|pr[ée]dicteur|predictor|pr[ée]dictions?)\b/i.test(normalizedText);
    if (asksForPredictor) {
      router.push('/apple-fortune');
      return;
    }

    const currentHistory = history;

    setMessages((prev) => [
      ...prev,
      { id: Date.now(), sender: 'user', text },
    ]);

    if (text.trim().toLocaleLowerCase('fr').includes('comment s\'inscrire')) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, sender: 'assistant', text: SIGNUP_REPLY },
      ]);
      setHistory((prev) => [
        ...prev,
        { role: 'user', content: text },
        { role: 'assistant', content: SIGNUP_REPLY },
      ]);
      return;
    }

    setIsLoading(true);

    try {
      const reply = await sendMessage(text, currentHistory.slice(-20), sessionIdRef.current);
      setMessages((prev) => [
        ...prev,
        { id: Date.now(), sender: 'assistant', text: reply },
      ]);
      setHistory((prev) => [
        ...prev,
        { role: 'user', content: text },
        { role: 'assistant', content: reply },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          sender: 'assistant',
          text: "Désolé, je n'ai pas pu répondre. Réessaie dans un instant.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={isDark ? 'dark' : ''}>
      <div className="flex flex-col h-dvh max-w-md mx-auto bg-[#f5edff] dark:bg-slate-950 text-gray-900 dark:text-white overflow-hidden shadow-2xl shadow-violet-900/10">

        <Header isDark={isDark} onToggleTheme={() => setIsDark((d) => !d)} />

        <main className="flex-1 overflow-y-auto min-h-0 px-3 py-4 space-y-3 scrollbar-thin">
          <ChatBubble sender="assistant" text={WELCOME_MESSAGE} />

          <ChatBubble sender="assistant">
            <VoiceNote src="/welcome.ogg" />
          </ChatBubble>

          <div className="space-y-2.5 pt-1">
            {QUICK_REPLIES.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => {
                  const question = q.toLocaleLowerCase('fr');
                  if (question.includes('crash')) {
                    router.push('/crash');
                  } else if (question.includes('comment avoir le bot de prediction')) {
                    router.push('/comment-avoir-bot');
                  } else if (question.includes('apple of fortune')) {
                    router.push('/apple-fortune');
                  } else {
                    handleSend(q);
                  }
                }}
                disabled={isLoading}
                className="w-full rounded-2xl border-2 border-violet-300 bg-white/70 px-4 py-3.5 text-left text-[15px] font-bold text-violet-800 transition-colors hover:bg-violet-100 active:scale-[0.99] disabled:opacity-50 dark:border-violet-500/40 dark:bg-slate-900/60 dark:text-violet-200 dark:hover:bg-slate-800"
              >
                {q}
              </button>
            ))}
          </div>

          {messages.map((msg) => (
            <ChatBubble key={msg.id} sender={msg.sender} text={msg.text} />
          ))}

          {isLoading && (
            <ChatBubble sender="assistant">
              <span className="flex gap-1 items-center py-0.5">
                <span className="w-2 h-2 rounded-full bg-violet-400 dark:bg-violet-500 animate-bounce [animation-delay:0ms]" />
                <span className="w-2 h-2 rounded-full bg-violet-400 dark:bg-violet-500 animate-bounce [animation-delay:150ms]" />
                <span className="w-2 h-2 rounded-full bg-violet-400 dark:bg-violet-500 animate-bounce [animation-delay:300ms]" />
              </span>
            </ChatBubble>
          )}

          <div ref={bottomRef} />
        </main>

        <div className="flex-shrink-0 bg-white dark:bg-slate-900 border-t border-violet-100 dark:border-slate-800">
          <PlatformsCard />
          <ChatInput onSend={handleSend} disabled={isLoading} />
        </div>

      </div>
    </div>
  );
}
