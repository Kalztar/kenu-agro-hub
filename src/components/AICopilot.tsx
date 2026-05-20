import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Bot, Send, X, MessageSquareCode, ShieldAlert, Cpu } from 'lucide-react';
import { User } from '../types.js';

interface AICopilotProps {
  currentUser: User | null;
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

export default function AICopilot({ currentUser }: AICopilotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Hello! I am your **Kenu AI Logistics Copilot**. How can I help you optimize your agricultural dispatch today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isMockMode, setIsMockMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  if (!currentUser) return null;

  // Role-based suggestions
  const getSuggestions = () => {
    switch (currentUser.role) {
      case 'farmer':
        return [
          { text: 'Suggest crop pricing', query: 'Suggest crop pricing recommendations based on current catalog' },
          { text: 'Draft crop description', query: 'Draft a professional crop description for organic lettuce' },
          { text: 'Show active bookings', query: 'Show my active bookings status' }
        ];
      case 'buyer':
        return [
          { text: 'Show available crops', query: 'Show available crops in the catalog' },
          { text: 'Check active orders', query: 'Check the status of my active orders' }
        ];
      case 'driver':
        return [
          { text: 'Cargo safety checklist', query: 'Show cargo safety and cold-chain checklist' },
          { text: 'Show available jobs', query: 'Show available dispatch jobs' }
        ];
      case 'admin':
        return [
          { text: 'Summarize growth trends', query: 'Summarize financial and regional growth trends' }
        ];
      default:
        return [];
    }
  };

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMessage = textToSend;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          history: messages.slice(-10), // Send last 10 messages for context
          user: currentUser
        })
      });

      if (res.ok) {
        const data = await res.json();
        setMessages(prev => [...prev, { role: 'model', text: data.reply }]);
        setIsMockMode(!!data.isMock);
      } else {
        setMessages(prev => [...prev, { role: 'model', text: '⚠️ **Communication Link Offline**: I could not reach the server. Please verify the dev server is active.' }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'model', text: '⚠️ **Network Interrupted**: An error occurred while sending your request.' }]);
    } finally {
      setLoading(false);
    }
  };

  // Safe markdown text formatter helper
  const renderTextContent = (text: string) => {
    // Escape simple markdown tokens for bolding and bullet list
    const parts = text.split('\n').map((line, lineIdx) => {
      let content = line;
      // Handle list formatting
      const isBullet = content.trim().startsWith('- ') || content.trim().startsWith('* ');
      if (isBullet) {
        content = content.replace(/^[\s*-]+/, '').trim();
      }

      // Handle bold formatting (**text**)
      const boldRegex = /\*\*(.*?)\*\*/g;
      const formattedContent = [];
      let lastIndex = 0;
      let match;

      while ((match = boldRegex.exec(content)) !== null) {
        if (match.index > lastIndex) {
          formattedContent.push(content.substring(lastIndex, match.index));
        }
        formattedContent.push(<strong key={match.index} className="font-bold text-slate-900">{match[1]}</strong>);
        lastIndex = boldRegex.lastIndex;
      }

      if (lastIndex < content.length) {
        formattedContent.push(content.substring(lastIndex));
      }

      if (isBullet) {
        return (
          <li key={lineIdx} className="ml-4 list-disc list-outside text-slate-700 leading-relaxed mb-1">
            {formattedContent.length > 0 ? formattedContent : content}
          </li>
        );
      }

      return (
        <p key={lineIdx} className="text-slate-700 leading-relaxed mb-2 min-h-[1em]">
          {formattedContent.length > 0 ? formattedContent : content}
        </p>
      );
    });

    return <div className="space-y-0.5">{parts}</div>;
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* 1. Floating Action Button (FAB) */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="relative group h-14 w-14 rounded-full bg-gradient-to-tr from-emerald-600 to-emerald-400 text-white flex items-center justify-center shadow-lg hover:shadow-emerald-500/20 hover:shadow-xl cursor-pointer focus:outline-none"
      >
        <div className="absolute inset-0 rounded-full bg-emerald-400 opacity-20 animate-ping" />
        <div className="relative flex items-center justify-center">
          {isOpen ? <X className="h-6 w-6 transition-transform duration-200 rotate-90" /> : <Sparkles className="h-6 w-6 transition-transform duration-200" />}
        </div>
      </motion.button>

      {/* 2. Chat Drawer Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 250 }}
            className="absolute bottom-20 right-0 w-[360px] max-w-[calc(100vw-32px)] h-[500px] bg-white/95 backdrop-blur-md border border-slate-200 rounded-3xl shadow-2xl flex flex-col overflow-hidden z-50"
          >
            {/* Header */}
            <div className="p-4 bg-slate-900 text-white flex justify-between items-center relative overflow-hidden">
              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-emerald-400 to-transparent" />
              <div className="relative flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 border border-emerald-500/30">
                  <Bot className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold font-mono tracking-wider uppercase text-emerald-400">Coop AI Navigator</h4>
                  <p className="text-[9px] text-slate-400 font-mono tracking-tight">Active session for {currentUser.name}</p>
                </div>
              </div>

              {/* Status Badge */}
              <div className="relative flex items-center gap-1.5 bg-slate-800 px-2 py-1 rounded-full border border-slate-700/50">
                {isMockMode ? (
                  <>
                    <Cpu className="h-3 w-3 text-amber-400" />
                    <span className="text-[8px] font-mono text-amber-300 font-bold uppercase tracking-wider">Sim Mode</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3 w-3 text-emerald-400" />
                    <span className="text-[8px] font-mono text-emerald-300 font-bold uppercase tracking-wider">Gemini 2.5</span>
                  </>
                )}
              </div>
            </div>

            {/* Chat Body messages */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex gap-2 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                >
                  {msg.role === 'model' && (
                    <div className="h-6 w-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 flex-shrink-0 border border-emerald-200">
                      <Bot className="h-3.5 w-3.5" />
                    </div>
                  )}
                  <div
                    className={`rounded-2xl px-3 py-2 text-xs border ${
                      msg.role === 'user'
                        ? 'bg-slate-900 border-slate-950 text-white rounded-tr-none'
                        : 'bg-white border-slate-200/80 text-slate-850 rounded-tl-none shadow-sm'
                    }`}
                  >
                    {renderTextContent(msg.text)}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex gap-2 max-w-[80%]">
                  <div className="h-6 w-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 flex-shrink-0 border border-emerald-200">
                    <Bot className="h-3.5 w-3.5" />
                  </div>
                  <div className="bg-white border border-slate-200/80 rounded-2xl rounded-tl-none px-3.5 py-3 text-xs shadow-sm flex items-center gap-1">
                    <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggestion Chips & Form Footer */}
            <div className="p-3 bg-white border-t border-slate-100 space-y-2">
              {/* Suggestion Chips */}
              <div className="flex flex-wrap gap-1.5 max-h-[72px] overflow-y-auto py-0.5">
                {getSuggestions().map((chip, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(chip.query)}
                    className="text-[10px] font-medium font-mono text-emerald-800 bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200/60 px-2 py-1 rounded-full cursor-pointer transition-colors whitespace-nowrap"
                  >
                    {chip.text}
                  </button>
                ))}
              </div>

              {/* Chat Input form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend(input);
                }}
                className="flex items-center gap-2 border border-slate-200 rounded-xl p-1 bg-slate-50/80 focus-within:border-emerald-500/80 focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-500/10 transition-all"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask Kenu AI Logistics..."
                  className="flex-1 bg-transparent px-2.5 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
                  disabled={loading}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  className="h-8 w-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center cursor-pointer hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
