import React, { useState, useEffect, useRef } from 'react';
import { Send, User as UserIcon, ShieldAlert, CheckCircle } from 'lucide-react';
import { ChatMessage, User } from '../types.js';

interface ChatBoxProps {
  bookingId: string;
  sender: User;
}

export default function ChatBox({ bookingId, sender }: ChatBoxProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMsgText, setNewMsgText] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Fetch messages
  const fetchMessages = async () => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}/messages`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch (err) {
      console.error("Error loading chat logs:", err);
    }
  };

  // Poll for messages
  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 4000);
    return () => clearInterval(interval);
  }, [bookingId]);

  // Scroll to bottom
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMsgText.trim() || loading) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/bookings/${bookingId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: sender.id,
          senderName: sender.name,
          senderRole: sender.role,
          text: newMsgText.trim()
        })
      });

      if (res.ok) {
        const data = await res.json();
        // Append message instantly
        setMessages(prev => [...prev, data.message]);
        setNewMsgText('');
      }
    } catch (err) {
      console.error("Error sending message:", err);
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'farmer': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'buyer': return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'driver': return 'bg-teal-50 text-teal-700 border-teal-100';
      case 'admin': return 'bg-purple-50 text-purple-700 border-purple-100';
      default: return 'bg-slate-50 text-slate-700 border-slate-100';
    }
  };

  return (
    <div id={`chat-box-${bookingId}`} className="flex flex-col h-[400px] bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 bg-emerald-500 rounded-full animate-ping"></div>
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Logistics Dispatch Chat</span>
        </div>
        <span className="text-[10px] text-slate-400 font-mono">Job context: #{bookingId.slice(-6).toUpperCase()}</span>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-slate-50/50">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 text-xs text-center p-4">
            <p className="font-semibold">Grid Communication Secure channel</p>
            <p className="text-[10px] mt-0.5 max-w-[200px]">Send a message to sync with the warehouse, farm, and trucker team.</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isSelf = msg.senderId === sender.id;
            return (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[85%] ${isSelf ? 'ml-auto items-end' : 'mr-auto items-start'}`}
              >
                {/* Meta details */}
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="text-[10px] font-bold text-slate-700">{msg.senderName}</span>
                  <span className={`text-[9px] font-semibold uppercase px-1.5 py-0.25 rounded border ${getRoleBadgeColor(msg.senderRole)}`}>
                    {msg.senderRole}
                  </span>
                </div>

                {/* Message Bubble */}
                <div
                  className={`px-3 py-2 text-xs rounded-xl shadow-xs leading-relaxed ${
                    isSelf
                      ? 'bg-emerald-600 text-white rounded-tr-none'
                      : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'
                  }`}
                >
                  {msg.text}
                </div>

                {/* Date */}
                <span className="text-[9px] text-slate-400 mt-1 font-mono">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })
        )}
        <div ref={scrollRef} />
      </div>

      {/* Send Input Bar */}
      <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-200 flex gap-2">
        <input
          type="text"
          value={newMsgText}
          onChange={(e) => setNewMsgText(e.target.value)}
          placeholder={`Coordinate as ${sender.role}...`}
          className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 transition-colors"
        />
        <button
          type="submit"
          disabled={!newMsgText.trim() || loading}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium p-2 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center cursor-pointer"
        >
          <Send className="h-4.5 w-4.5" />
        </button>
      </form>
    </div>
  );
}
