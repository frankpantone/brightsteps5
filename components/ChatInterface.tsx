"use client";

import { useEffect, useRef, useState } from "react";
import CrisisModal from "./CrisisModal";

type Message = {
  role: "user" | "assistant";
  content: string;
};

type Props = {
  agent: "kai" | "nia";
  agentName: string;
  intro: string;
  placeholder: string;
  accent: "forest" | "mist";
};

// Minimal renderer: paragraphs, **bold**, and "- " bullet lines.
function MessageBody({ content }: { content: string }) {
  const renderInline = (text: string, keyPrefix: string) =>
    text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
      part.startsWith("**") && part.endsWith("**") ? (
        <strong key={`${keyPrefix}-${i}`}>{part.slice(2, -2)}</strong>
      ) : (
        <span key={`${keyPrefix}-${i}`}>{part}</span>
      )
    );

  return (
    <div className="space-y-2">
      {content.split(/\n+/).map((line, i) =>
        line.startsWith("- ") ? (
          <p key={i} className="pl-4">
            • {renderInline(line.slice(2), `l${i}`)}
          </p>
        ) : (
          <p key={i}>{renderInline(line, `l${i}`)}</p>
        )
      )}
    </div>
  );
}

export default function ChatInterface({
  agent,
  agentName,
  intro,
  placeholder,
  accent,
}: Props) {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: intro },
  ]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [crisisOpen, setCrisisOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, pending]);

  const accentClasses =
    accent === "forest"
      ? { user: "bg-forest-600", button: "bg-forest-600 hover:bg-forest-700" }
      : { user: "bg-mist-500", button: "bg-mist-500 hover:bg-mist-600" };

  async function send() {
    const message = input.trim();
    if (!message || pending) return;

    setInput("");
    setError(null);
    setMessages((prev) => [...prev, { role: "user", content: message }]);
    setPending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agent, sessionId, message }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      setSessionId(data.sessionId);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply },
      ]);
      if (data.crisis) setCrisisOpen(true);
    } catch {
      setError(
        "We couldn't reach the server. If you need help right now, call 988 or 911."
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
        {messages.map((message, i) => (
          <div
            key={i}
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed shadow-soft sm:max-w-[75%] ${
                message.role === "user"
                  ? `${accentClasses.user} text-white rounded-br-md`
                  : "bg-white text-ink-700 border border-cream-200 rounded-bl-md"
              }`}
            >
              {message.role === "assistant" && (
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-500">
                  {agentName}
                </p>
              )}
              <MessageBody content={message.content} />
            </div>
          </div>
        ))}

        {pending && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-md border border-cream-200 bg-white px-4 py-3 shadow-soft">
              <span className="inline-flex gap-1.5" aria-label={`${agentName} is typing`}>
                <span className="size-2 animate-bounce rounded-full bg-forest-300 [animation-delay:0ms]" />
                <span className="size-2 animate-bounce rounded-full bg-forest-300 [animation-delay:150ms]" />
                <span className="size-2 animate-bounce rounded-full bg-forest-300 [animation-delay:300ms]" />
              </span>
            </div>
          </div>
        )}

        {error && (
          <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-cream-200 bg-cream-50 p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="flex gap-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={placeholder}
            aria-label="Your message"
            className="flex-1 rounded-xl border border-sand-200 bg-white px-4 py-3 text-ink-900 placeholder:text-ink-500/60 focus:outline-none focus:ring-2 focus:ring-forest-400"
          />
          <button
            type="submit"
            disabled={pending || !input.trim()}
            className={`rounded-xl px-6 py-3 font-semibold text-white shadow-soft transition disabled:opacity-50 ${accentClasses.button}`}
          >
            Send
          </button>
        </form>
      </div>

      <CrisisModal open={crisisOpen} onClose={() => setCrisisOpen(false)} />
    </div>
  );
}
