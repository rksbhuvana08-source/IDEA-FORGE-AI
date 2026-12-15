import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot,
  X,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export const FloatingAssistant: React.FC = () => {
  const { activeProject, activeIdea } = useApp();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        'Hello, I am NOVA — your 3D AI Innovation Assistant. Ask me to critique your idea, suggest prototype milestones, or explore differentiation angles.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  const currentContext = activeProject || activeIdea || null;
  const contextLabel = activeProject?.title || activeIdea?.projectTitle || null;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const handleSendRef = useRef<(text?: string) => void>(() => {});
  const { listening, ttsEnabled, voiceNote, speakText, toggleTts, toggleVoiceInput } =
    useVoiceAssistant((transcript) => {
      setInput(transcript);
      handleSendRef.current(transcript);
    });

  const handleSend = async (customText?: string) => {
    const text = (customText ?? input).trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = { role: 'user', content: text };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await api.assistantChat({
        message: text,
        history: messages,
        activeProject: currentContext,
      });
      const assistantMsg: ChatMessage = { role: 'assistant', content: res.reply };
      setMessages((prev) => [...prev, assistantMsg]);
      speakText(res.reply);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Connection note: ${err.message || 'Could not reach assistant backend.'}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  handleSendRef.current = handleSend;

  const quickPrompts = [
    'How can I make this prototype stronger for a demo?',
    'What are the top technical risks?',
    'Suggest 3 differentiation angles',
  ];

  return (
    <>
      {/* Floating 3D Orb Trigger */}
      <motion.button
        type="button"
        aria-label="Open AI Innovation Assistant"
        onClick={() => setOpen((o) => !o)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        className="group fixed bottom-6 right-6 z-50 flex h-16 w-16 items-center justify-center rounded-full border border-cyan-300/60 bg-gradient-to-br from-cyan-500/35 via-blue-600/45 to-violet-600/50 shadow-[0_0_34px_rgba(34,211,238,0.5)] backdrop-blur-xl"
      >
        <span className="pointer-events-none absolute -inset-1.5 animate-[spin_8s_linear_infinite] rounded-full border border-dashed border-cyan-400/45" />
        <span className="pointer-events-none absolute -inset-3 animate-[spin_12s_linear_infinite_reverse] rounded-full border border-violet-400/30" />
        <span className="pointer-events-none absolute inset-1.5 animate-pulse rounded-full bg-cyan-400/20" />
        {open ? (
          <X className="relative h-6 w-6 text-white" />
        ) : (
          <Bot className="relative h-6 w-6 text-cyan-100 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
        )}
      </motion.button>

      {/* Assistant Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            transition={{ duration: 0.22 }}
            className="glass-panel holographic-border fixed bottom-24 right-4 z-50 flex h-[500px] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden sm:right-6"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 bg-slate-900/70 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-violet-500">
                  <Sparkles className="h-4 w-4 text-slate-950" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-semibold text-white">
                    NOVA • 3D AI Assistant
                  </h3>
                  <p className="max-w-[210px] truncate text-[11px] text-cyan-300">
                    {contextLabel ? `Context: ${contextLabel}` : 'General Innovation Mode'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  title={ttsEnabled ? 'Mute Voice Responses' : 'Enable Voice Responses'}
                  onClick={toggleTts}
                  className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-cyan-300"
                >
                  {ttsEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-r from-cyan-600/80 to-blue-600/80 text-white'
                        : 'border border-white/10 bg-slate-900/80 text-slate-200'
                    }`}
                  >
                    <p>{msg.content}</p>
                    {msg.role === 'assistant' && (
                      <button
                        type="button"
                        onClick={() => speakText(msg.content)}
                        className="mt-1.5 inline-flex items-center gap-1 text-[10px] text-cyan-300/80 hover:text-cyan-200"
                      >
                        <Volume2 className="h-3 w-3" /> Read aloud
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex items-center gap-2 text-xs text-cyan-300">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Thinking...
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Quick Follow-ups */}
            <div className="flex gap-1.5 overflow-x-auto border-t border-white/5 px-3 py-2">
              {quickPrompts.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSend(q)}
                  className="shrink-0 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-1 text-[11px] text-cyan-200 hover:bg-cyan-500/20"
                >
                  {q}
                </button>
              ))}
            </div>

            {voiceNote && (
              <p className="px-4 pb-1 text-[11px] text-amber-300">{voiceNote}</p>
            )}

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2 border-t border-white/10 bg-slate-950/80 p-3"
            >
              <button
                type="button"
                onClick={toggleVoiceInput}
                title="Voice Input"
                className={`rounded-xl p-2.5 transition ${
                  listening
                    ? 'animate-pulse bg-rose-500/30 text-rose-300 ring-1 ring-rose-400'
                    : 'border border-white/10 bg-slate-900 text-slate-300 hover:text-cyan-300'
                }`}
              >
                {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask NOVA about your project..."
                className="glass-input py-2 text-xs"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="glow-btn px-3 py-2"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
