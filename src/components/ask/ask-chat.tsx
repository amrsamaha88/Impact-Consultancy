"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Sparkles, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface Citation {
  index: number;
  headline: string;
  url: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  citations?: Citation[];
  error?: boolean;
}

const SUGGESTIONS = [
  "What happened in Egypt today?",
  "What are the biggest investment opportunities in Egypt right now?",
  "Which Egyptian companies are exposed to LNG?",
  "What should I watch this month?",
];

export function AskChat({ initialHistory }: { initialHistory: ChatMessage[] }) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialHistory);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  async function ask(question: string) {
    if (!question.trim() || pending) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text: question }, { role: "assistant", text: "" }]);
    setPending(true);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        setMessages((m) => {
          const next = [...m];
          next[next.length - 1] = {
            role: "assistant",
            text: data.error ?? "Something went wrong. Try again.",
            error: true,
          };
          return next;
        });
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        const [textPart] = full.split("\n\n<<<CITATIONS>>>");
        setMessages((m) => {
          const next = [...m];
          next[next.length - 1] = { role: "assistant", text: textPart };
          return next;
        });
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }

      const marker = "\n\n<<<CITATIONS>>>";
      const idx = full.indexOf(marker);
      if (idx !== -1) {
        const textPart = full.slice(0, idx);
        const citationsJson = full.slice(idx + marker.length);
        try {
          const citations = JSON.parse(citationsJson) as Citation[];
          setMessages((m) => {
            const next = [...m];
            next[next.length - 1] = { role: "assistant", text: textPart, citations };
            return next;
          });
        } catch {
          // ignore malformed trailer, text is already shown
        }
      }
    } catch {
      setMessages((m) => {
        const next = [...m];
        next[next.length - 1] = {
          role: "assistant",
          text: "Connection error — try again.",
          error: true,
        };
        return next;
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        <div className="mx-auto max-w-3xl space-y-5 p-4 sm:p-6">
          {messages.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-8 text-center">
              <Sparkles className="mx-auto h-8 w-8 text-gold-500" />
              <p className="mt-3 text-text-secondary">
                Ask anything about Egypt&apos;s economy, markets, companies or government — answers
                are grounded in Impact Intelligence&apos;s own published stories, with citations.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => ask(s)}
                    className="rounded-full border border-border px-3 py-1.5 text-xs text-text-secondary hover:border-gold-500 hover:text-gold-600"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {messages.map((m, i) => (
            <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[85%] rounded-lg px-4 py-3 text-sm whitespace-pre-wrap",
                  m.role === "user"
                    ? "bg-navy-900 text-text-inverse"
                    : m.error
                      ? "bg-risk-100 text-risk-700"
                      : "bg-paper-raised border border-border text-text-primary"
                )}
              >
                {m.text || (pending && i === messages.length - 1 ? "…" : "")}
                {m.citations?.length ? (
                  <div className="mt-3 space-y-1 border-t border-border pt-2">
                    <p className="text-xs font-semibold text-text-muted">Sources</p>
                    {m.citations.map((c) => (
                      <Link
                        key={c.index}
                        href={c.url}
                        className="block text-xs text-gold-600 hover:underline"
                      >
                        [{c.index}] {c.headline}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="border-t border-border bg-paper-raised p-4"
      >
        <div className="mx-auto flex max-w-3xl items-end gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                ask(input);
              }
            }}
            rows={1}
            placeholder="Ask Impact AI about Egypt..."
            className="resize-none"
          />
          <Button type="submit" disabled={pending || !input.trim()} aria-label="Send question">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
