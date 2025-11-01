"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { v4 as uuid } from "uuid";

type ChatRole = "user" | "assistant" | "system";

interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: number;
}

const welcomeMessage: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi there! I’m your AI assistant. Ask me anything or try brainstorming ideas—I'm ready.",
  createdAt: Date.now()
};

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth"
    });
  }, [messages]);

  const canSend = useMemo(
    () => input.trim().length > 0 && !isLoading,
    [input, isLoading]
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSend) return;

    const question = input.trim();
    const userMessage: ChatMessage = {
      id: uuid(),
      role: "user",
      content: question,
      createdAt: Date.now()
    };

    setInput("");
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((message) => ({
            role: message.role,
            content: message.content
          }))
        })
      });

      if (!response.ok) {
        const detail = await response.json().catch(() => ({}));
        throw new Error(detail?.error ?? "Unable to process your request.");
      }

      const data = (await response.json()) as { message: string };

      const assistantMessage: ChatMessage = {
        id: uuid(),
        role: "assistant",
        content: data.message.trim(),
        createdAt: Date.now()
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col">
      <div className="mx-auto flex w-full max-w-4xl grow flex-col px-4 py-8">
        <header className="pb-6">
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-sky-400">
            Agentic Workspace
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-white sm:text-4xl">
            ChatGPT-Style Assistant
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Start the conversation below. Your messages stay in this browser
            session. Provide context for better answers, and feel free to iterate
            quickly.
          </p>
        </header>

        <div
          ref={scrollRef}
          className="flex grow flex-col space-y-4 overflow-y-auto rounded-3xl border border-slate-800 bg-slate-900/40 p-4 shadow-inner"
        >
          {messages.map((message) => (
            <article
              key={message.id}
              className={`max-w-full rounded-2xl px-4 py-3 text-sm shadow-md transition ${
                message.role === "assistant"
                  ? "self-start bg-slate-800 text-slate-100"
                  : "self-end bg-sky-500 text-white"
              }`}
            >
              <p className="whitespace-pre-wrap leading-relaxed">
                {message.content}
              </p>
            </article>
          ))}
          {isLoading ? (
            <div className="flex items-center gap-2 self-start rounded-full bg-slate-800/80 px-4 py-2 text-xs text-slate-300">
              <span className="h-2 w-2 animate-ping rounded-full bg-sky-400" />
              Thinking…
            </div>
          ) : null}
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-6 flex flex-col gap-3 rounded-3xl border border-slate-800 bg-slate-900/60 p-4 shadow-xl"
        >
          <label className="sr-only" htmlFor="chat-input">
            Ask the assistant
          </label>
          <textarea
            id="chat-input"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            rows={3}
            placeholder="How can the assistant help you today?"
            className="w-full resize-none rounded-2xl border border-transparent bg-slate-900 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Conversations run through the OpenAI Chat Completions API. Add your
              OPENAI_API_KEY in the project settings.
            </p>
            <button
              type="submit"
              disabled={!canSend}
              className="inline-flex items-center justify-center rounded-full bg-sky-500 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
            >
              {isLoading ? "Sending…" : "Send"}
            </button>
          </div>
          {error ? (
            <p className="text-xs font-medium text-rose-400">Error: {error}</p>
          ) : null}
        </form>
      </div>

      <footer className="pb-6 text-center text-xs text-slate-600">
        Built with Next.js, Tailwind CSS, and the OpenAI API.
      </footer>
    </main>
  );
}
