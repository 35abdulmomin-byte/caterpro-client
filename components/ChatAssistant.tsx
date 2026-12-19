"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { HiChatAlt2, HiX } from "react-icons/hi";
import { api } from "@/lib/api";

type Message = { role: "user" | "assistant"; text: string };

const greeting =
  "Hi! I am CaterPro Assistant. Tell me your event type, number of guests, budget and food preferences, and I will suggest a package.";

export default function ChatAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const message = text.trim();
    if (!message || loading) return;

    const history: Message[] = [...messages, { role: "user", text: message }];
    setMessages(history);
    setText("");
    setLoading(true);
    try {
      const r = await api("/api/assistant", "POST", { messages: history });
      setMessages([...history, { role: "assistant", text: r.reply }]);
    } catch (error) {
      toast.error((error as Error).message);
      setMessages([...history, { role: "assistant", text: "Sorry, I could not answer that. Please try again." }]);
    } finally {
      setLoading(false);
    }
  }

  const bubble = "max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={open ? "Close assistant" : "Open CaterPro Assistant"}
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-marigold text-3xl text-leaf-dark shadow-lg hover:brightness-110"
      >
        {open ? <HiX /> : <HiChatAlt2 />}
      </button>

      {open && (
        <div className="fixed bottom-24 right-5 z-50 flex h-[28rem] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-xl border border-leaf/20 bg-white shadow-xl">
          <div className="bg-leaf px-4 py-3 font-bold text-white">CaterPro Assistant</div>

          <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-3">
            <div className={`${bubble} self-start bg-leaf/10`}>{greeting}</div>
            {messages.map((m, i) => (
              <div key={i} className={`${bubble} ${m.role === "user" ? "self-end bg-leaf text-white" : "self-start bg-leaf/10"}`}>
                {m.text}
              </div>
            ))}
            {loading && <div className={`${bubble} animate-pulse self-start bg-leaf/10`}>Thinking...</div>}
            <div ref={bottom} />
          </div>

          <form onSubmit={send} className="flex gap-2 border-t border-leaf/10 p-3">
            <input
              value={text}
              maxLength={500}
              onChange={(e) => setText(e.target.value)}
              placeholder="Ask about packages..."
              aria-label="Message"
              className="min-w-0 flex-1 rounded-lg border border-leaf/30 px-3 py-2"
            />
            <button disabled={loading || !text.trim()} className="rounded-lg bg-leaf px-4 font-semibold text-white disabled:opacity-50">
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
}