import React, { useState, useEffect, useRef } from 'react';
import { StudyDoc, AiChatMessage, AiChatSession } from '../types';
import { askDamajiDoubtSolver } from '../utils/aiDoubtSolver';
import { Sparkles, Send, X, Plus, History, Trash2, Globe, Bot, BookOpen } from 'lucide-react';
import ssdmCollegeLogo from '../assets/logo';

interface DoubtSolverWidgetProps {
  activeDoc: StudyDoc | null;
  isOpen: boolean;
  onToggleOpen: () => void;
  onClose: () => void;
}

export const DoubtSolverWidget: React.FC<DoubtSolverWidgetProps> = ({
  activeDoc,
  isOpen,
  onToggleOpen,
  onClose,
}) => {
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [savedSessions, setSavedSessions] = useState<AiChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string>('');
  const [langPreference, setLangPreference] = useState<'english' | 'marathi'>('english');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const docTitle = activeDoc ? activeDoc.title : 'B.Sc General Science Curriculum';

  // Load chat history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('damaji_doubt_solver_sessions');
      if (stored) {
        setSavedSessions(JSON.parse(stored));
      }
    } catch {
      // ignore
    }

    // Start initial conversation
    startNewSession(false);
  }, []);

  // Auto-scroll
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const saveSessionsToDisk = (sessions: AiChatSession[]) => {
    setSavedSessions(sessions);
    try {
      localStorage.setItem('damaji_doubt_solver_sessions', JSON.stringify(sessions));
    } catch {
      // ignore
    }
  };

  const startNewSession = (clearMessages = true) => {
    const newId = `session_${Date.now()}`;
    setCurrentSessionId(newId);

    const welcomeMsg: AiChatMessage = {
      id: `msg_welcome_${Date.now()}`,
      text: `Hello! I am Damaji Doubt Solver 2.O. Document '${docTitle}' is attached.\n\nAsk any concept doubt, exam question, or request a clear academic explanation below!`,
      isUser: false,
      timestamp: Date.now(),
      docTitle: docTitle,
    };

    if (clearMessages) {
      setMessages([welcomeMsg]);
    } else {
      setMessages((prev) => (prev.length === 0 ? [welcomeMsg] : prev));
    }
  };

  const persistCurrentSession = (updatedMessages: AiChatMessage[]) => {
    if (updatedMessages.length <= 1) return;
    const firstUser = updatedMessages.find((m) => m.isUser)?.text || 'Doubt Inquiry';
    const lastMsg = updatedMessages[updatedMessages.length - 1]?.text || '';

    const sessionObj: AiChatSession = {
      id: currentSessionId || `session_${Date.now()}`,
      docTitle,
      titleSummary: firstUser.slice(0, 50),
      lastMessage: lastMsg.slice(0, 80),
      messages: updatedMessages,
      timestamp: Date.now(),
    };

    const existingIndex = savedSessions.findIndex((s) => s.id === sessionObj.id);
    let newSessions: AiChatSession[];
    if (existingIndex !== -1) {
      newSessions = [...savedSessions];
      newSessions[existingIndex] = sessionObj;
    } else {
      newSessions = [sessionObj, ...savedSessions];
    }
    saveSessionsToDisk(newSessions);
  };

  const handleSend = async (questionText?: string) => {
    const q = (questionText || inputText).trim();
    if (!q || isThinking) return;

    setInputText('');
    const userMsg: AiChatMessage = {
      id: `msg_user_${Date.now()}`,
      text: q,
      isUser: true,
      timestamp: Date.now(),
      docTitle,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setIsThinking(true);

    try {
      const answer = await askDamajiDoubtSolver(q, docTitle, langPreference);
      const aiMsg: AiChatMessage = {
        id: `msg_ai_${Date.now()}`,
        text: answer,
        isUser: false,
        timestamp: Date.now(),
        docTitle,
      };
      const finalMessages = [...nextMessages, aiMsg];
      setMessages(finalMessages);
      persistCurrentSession(finalMessages);
    } catch (err: any) {
      const errMsg: AiChatMessage = {
        id: `msg_err_${Date.now()}`,
        text: `Error resolving query: ${err?.message || 'Please retry in a moment.'}`,
        isUser: false,
        timestamp: Date.now(),
        docTitle,
      };
      setMessages([...nextMessages, errMsg]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleLoadSession = (session: AiChatSession) => {
    setCurrentSessionId(session.id);
    setMessages(session.messages);
    setShowHistoryModal(false);
  };

  const handleDeleteSession = (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedSessions.filter((s) => s.id !== sessionId);
    saveSessionsToDisk(updated);
  };

  const presetChips = [
    { label: 'Summarize Document', prompt: 'Provide a clear, structured academic summary of this document.' },
    { label: 'Explain Key Concepts', prompt: 'Explain the core concepts, principles, and key mechanisms from this document in clear, structured steps.' },
    { label: 'Important Exam Questions', prompt: 'List the most important exam questions and mark weightage from this document.' },
    { label: 'Formulas & Reactions', prompt: 'List all important formulas, equations, and chemical reaction mechanisms from this syllabus.' },
  ];

  return (
    <>
      {/* Floating Launcher Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={onToggleOpen}
          className="flex items-center gap-2.5 py-2.5 px-4 rounded-full bg-gradient-to-r from-indigo-700 via-indigo-600 to-indigo-800 text-white shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all border border-indigo-400/30 group"
          aria-label="Open Damaji Doubt Solver 2.O"
        >
          <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center font-bold text-xs">
            <Sparkles className="w-4 h-4 text-amber-300" />
          </div>
          <span className="font-bold text-xs tracking-tight">Damaji Doubt Solver 2.O</span>
        </button>
      </div>

      {/* Slide-over Chat Drawer Window */}
      {isOpen && (
        <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[440px] bg-white dark:bg-slate-900 shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col animate-in slide-in-from-right duration-200">
          {/* Header */}
          <div className="p-4 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={ssdmCollegeLogo}
                alt="SSDM"
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover shrink-0 ring-2 ring-indigo-500/30 shadow-sm bg-white"
              />
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                  Damaji Doubt Solver 2.O
                </span>
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold truncate">
                  SSDM Assistant · Auto-Attached: {docTitle}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span
                className="py-1 px-2 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-semibold flex items-center gap-1"
                title="Language: English"
              >
                <Globe className="w-3 h-3 text-indigo-500" />
                <span>English</span>
              </span>

              <button
                onClick={() => setShowHistoryModal(true)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Saved chat sessions history"
              >
                <History className="w-4 h-4" />
              </button>

              <button
                onClick={() => startNewSession(true)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Start new chat"
              >
                <Plus className="w-4 h-4" />
              </button>

              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Close chat"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Quick preset chips */}
          <div className="py-2 px-3 bg-slate-100/60 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 overflow-x-auto scrollbar-none flex items-center gap-1.5">
            {presetChips.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(chip.prompt)}
                disabled={isThinking}
                className="py-1 px-2.5 rounded-full bg-white dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-slate-700 dark:text-slate-200 text-[11px] font-medium border border-slate-200 dark:border-slate-700 whitespace-nowrap transition-colors"
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-900/50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.isUser ? 'items-end' : 'items-start'}`}
              >
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 mb-1 px-1">
                  {msg.isUser ? 'You' : 'Damaji Doubt Solver 2.O'}
                </span>
                <div
                  className={`p-3.5 rounded-2xl max-w-[88%] text-xs leading-relaxed whitespace-pre-wrap break-words ${
                    msg.isUser
                      ? 'bg-indigo-600 text-white rounded-br-none shadow-sm'
                      : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700/80 rounded-bl-none shadow-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {isThinking && (
              <div className="flex flex-col items-start">
                <span className="text-[10px] font-bold text-slate-400 mb-1 px-1">Damaji Doubt Solver 2.O</span>
                <div className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-indigo-600 dark:text-indigo-400 font-medium flex items-center gap-2 shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-indigo-600 animate-ping"></span>
                  <span>Analyzing document & solving doubt...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Typing Input */}
          <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ask any doubt about this document in English..."
                disabled={isThinking}
                className="flex-1 py-2 px-3.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isThinking}
                className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white transition-colors"
                aria-label="Send query"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl w-full max-w-md p-5 flex flex-col max-h-[80vh]">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <History className="w-4 h-4 text-indigo-600" />
                Saved Chat Sessions
              </h3>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-3 space-y-2">
              {savedSessions.length === 0 ? (
                <p className="text-center py-8 text-xs text-slate-400">No saved sessions yet.</p>
              ) : (
                savedSessions.map((session) => (
                  <div
                    key={session.id}
                    onClick={() => handleLoadSession(session)}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 hover:border-indigo-400 cursor-pointer transition-all flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 block truncate">
                        {session.docTitle}
                      </span>
                      <strong className="text-xs text-slate-900 dark:text-white block truncate">
                        {session.titleSummary}
                      </strong>
                      <span className="text-[10px] text-slate-400 block truncate mt-0.5">
                        {session.lastMessage}
                      </span>
                    </div>
                    <button
                      onClick={(e) => handleDeleteSession(session.id, e)}
                      className="p-1 text-slate-400 hover:text-red-500 rounded"
                      title="Delete session"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <button
                onClick={() => setShowHistoryModal(false)}
                className="py-1.5 px-3 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
