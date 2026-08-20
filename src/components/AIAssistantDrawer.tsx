import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Send,
  Loader2,
  Bot,
  User,
  HelpCircle,
  Shield,
  Lightbulb,
  Building,
  RefreshCw,
} from 'lucide-react';
import { api } from '../services/api';
import { UserRole } from '../types';

interface AIAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentRole: UserRole;
}

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

export const AIAssistantDrawer: React.FC<AIAssistantDrawerProps> = ({
  isOpen,
  onClose,
  currentRole,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: `Hello! I am CityOS Municipal AI Assistant. How can I help you regarding civic reports, municipal department SLAs, emergency advisories, or city services today?`,
    },
  ]);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSend = async (userPrompt?: string) => {
    const textToSend = userPrompt || input;
    if (!textToSend.trim() || isLoading) return;

    const newMsgs: Message[] = [...messages, { role: 'user', text: textToSend.trim() }];
    setMessages(newMsgs);
    setInput('');
    setIsLoading(true);

    try {
      const res = await api.askAssistant(textToSend.trim(), currentRole);
      setMessages([...newMsgs, { role: 'assistant', text: res.reply }]);
    } catch (err: any) {
      setMessages([
        ...newMsgs,
        {
          role: 'assistant',
          text: 'I am currently operating with simulated municipal knowledge. How can I assist with your civic inquiry?',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const sampleQuestions =
    currentRole === 'citizen'
      ? [
          'How do I report a broken streetlight in my street?',
          'What happens after I submit a civic complaint?',
          'Who is responsible for water supply leaks in Indiranagar?',
        ]
      : currentRole === 'worker'
      ? [
          'What safety equipment is required for high-voltage light repair?',
          'How do I log proof of work photo if camera fails?',
          'What is the standard SLA for water main bursts?',
        ]
      : [
          'What are the worst affected areas during heavy monsoon rains?',
          'How does duplicate complaint merging work?',
          'Which department currently has the highest backlog?',
        ];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/60 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-md bg-white text-slate-900 h-full shadow-2xl flex flex-col justify-between border-l border-slate-200">
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white shadow-sm">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold flex items-center gap-1.5">
                CityOS Municipal Assistant
                <span className="text-[9px] bg-sky-500/20 text-sky-300 px-1.5 py-0.2 rounded font-bold uppercase">
                  Gemini
                </span>
              </h3>
              <p className="text-[11px] text-slate-400 capitalize">
                Context: {currentRole} Persona
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages List */}
        <div className="p-4 space-y-3 flex-1 overflow-y-auto">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-2.5 text-xs ${
                m.role === 'user' ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold ${
                  m.role === 'user'
                    ? 'bg-sky-600 text-white'
                    : 'bg-indigo-100 text-indigo-800'
                }`}
              >
                {m.role === 'user' ? <User className="w-3 h-3" /> : <Bot className="w-3.5 h-3.5" />}
              </div>
              <div
                className={`p-3 rounded-2xl max-w-[80%] leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-sky-600 text-white rounded-tr-none shadow-xs'
                    : 'bg-slate-100 text-slate-800 rounded-tl-none border border-slate-200'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-sky-600" />
              <span>CityOS AI is answering...</span>
            </div>
          )}
        </div>

        {/* Suggested Pills & Input Form */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-3">
          {/* Quick pills */}
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Suggested Prompts:</span>
            <div className="flex flex-wrap gap-1">
              {sampleQuestions.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSend(q)}
                  className="text-[11px] bg-white border border-slate-200 hover:border-sky-400 hover:text-sky-700 text-slate-700 px-2 py-1 rounded-lg text-left transition"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about municipal services..."
              className="flex-1 text-xs bg-white border border-slate-300 rounded-xl px-3 py-2.5 focus:outline-none focus:border-sky-500 text-slate-900"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white p-2.5 rounded-xl transition shadow-sm shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
