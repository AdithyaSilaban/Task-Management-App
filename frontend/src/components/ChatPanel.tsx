import { type FormEvent, useEffect, useRef, useState } from "react";
import { api, getErrorMessage } from "@/lib/api";

const EXAMPLE_QUESTIONS = [
  "Tampilkan semua task yang statusnya belum selesai.",
  "Berapa jumlah task yang sudah selesai?",
  "Tugas apa saja yang deadlinenya hari ini?",
];

interface Message {
  from: "user" | "ai" | "error";
  text: string;
}

const MESSAGE_STYLES: Record<Message["from"], string> = {
  user: "self-end bg-primary text-white",
  ai: "self-start bg-canvas",
  error: "self-start bg-[#fdeee4] text-danger",
};

export function ChatPanel() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const listEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages, loading]);

  async function ask(text: string) {
    if (!text.trim() || loading) return;
    setQuestion("");
    setMessages((current) => [...current, { from: "user", text }]);
    setLoading(true);
    let reply: Message;
    try {
      reply = { from: "ai", text: (await api.chat(text)).answer };
    } catch (err) {
      reply = { from: "error", text: getErrorMessage(err) };
    }
    setMessages((current) => [...current, reply]);
    setLoading(false);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    ask(question);
  }

  return (
    <aside
      aria-label="Tanya AI"
      className="flex w-full flex-col gap-4 border-line bg-white p-6 max-lg:border-t lg:sticky lg:top-0 lg:h-dvh lg:w-90 lg:shrink-0 lg:border-l"
    >
      <div>
        <h2 className="text-lg font-bold">Tanya AI</h2>
        <p className="mt-1 text-muted">Tanyakan tentang data task.</p>
      </div>

      <div
        aria-live="polite"
        className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto"
      >
        {messages.map((message, index) => (
          <p
            key={index}
            className={`max-w-[88%] rounded-[10px] px-3.5 py-2.5 wrap-anywhere whitespace-pre-line ${MESSAGE_STYLES[message.from]}`}
          >
            {message.text}
          </p>
        ))}
        {loading && <p className="text-muted">Mencari jawaban…</p>}
        <div ref={listEndRef} />
      </div>

      <div className="flex flex-col gap-1.5">
        {EXAMPLE_QUESTIONS.map((example) => (
          <button
            key={example}
            onClick={() => ask(example)}
            disabled={loading}
            className="min-h-11 rounded-lg border border-line px-3 py-2 text-left text-[13px] hover:bg-canvas disabled:opacity-60"
          >
            {example}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          aria-label="Pertanyaan"
          placeholder="Tulis pertanyaan"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          maxLength={500}
          className="field min-w-0 flex-1"
        />
        <button disabled={loading} className="btn btn-primary">
          Kirim
        </button>
      </form>
    </aside>
  );
}
