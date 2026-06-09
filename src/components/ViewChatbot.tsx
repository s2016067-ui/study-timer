import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  MessageSquare, Sparkles, Send, Trash2, HelpCircle, BookOpen, 
  TrendingUp, Loader2, ArrowRight, User
} from "lucide-react";
import { ChatMessage, Subject, StudyLog, AppSettings } from "../types";

interface ViewChatbotProps {
  subjects: Subject[];
  activeSubjectId: string;
  logs: StudyLog[];
  activeGoal: string;
  settings: AppSettings;
}

export default function ViewChatbot({ 
  subjects, 
  activeSubjectId, 
  logs,
  activeGoal,
  settings
}: ViewChatbotProps) {
  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "ai",
      text: "哈囉！我是您的 StudyTime 陪讀助理 🎓\n\n不論您正在攻讀微分幾何、重力力學，亦或是 React TypeScript 機算，我都可以為您進行觀念拆解、設計測驗，甚至提供一對一的認知輔導！\n\n您可以自由用下面的快捷指令，或是直接提問任何學習難關！",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll to latest bubbles
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const activeSubject = subjects.find(s => s.id === activeSubjectId) || subjects[0];
  const isLight = settings.theme === "light";
  const isAurora = settings.theme === "aurora";

  // Send message handler
  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    // Add user message to history
    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);

    try {
      // Map existing messages to history structure for server API
      const historyContext = messages.map(m => ({
        role: m.role === "user" ? "user" : "model",
        text: m.text
      }));

      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: textToSend,
          history: historyContext,
          currentSubject: activeSubject.name,
          currentGoal: activeGoal || "自主學習與複習"
        })
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "傳輸失敗");
      }

      const data = await response.json();

      const aiMessage: ChatMessage = {
        id: `msg-ai-${Date.now()}`,
        role: "ai",
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (e: any) {
      console.error("Chatbot query error:", e);
      const errorMessage: ChatMessage = {
        id: `msg-err-${Date.now()}`,
        role: "ai",
        text: `【連線錯誤】 哎呀，系統開了點小差... ${e.message || "請檢查您的 Gemini API 密鑰配置。"}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Instant trigger short-cuts
  const triggerShortcut = async (action: "quiz" | "theorem" | "weekly") => {
    if (isLoading) return;

    let userLabelText = "";
    if (action === "quiz") {
      userLabelText = `⚡ 【出個考題】 考考我的${activeSubject.name}核心概念！`;
    } else if (action === "theorem") {
      userLabelText = `📖 【解釋定理】 請為我解碼${activeSubject.name}裡最經典的一個定理與直覺比喻！`;
    } else if (action === "weekly") {
      userLabelText = `📊 【分析學習週報】 計算分析我這一週的專注數據並規劃下週大綱！`;
    }

    // Append user query bubble
    const userMessage: ChatMessage = {
      id: `shortcut-${Date.now()}`,
      role: "user",
      text: userLabelText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await fetch("/api/ai/action", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          actionType: action,
          subject: activeSubject.name,
          logs: logs
        })
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "傳輸中斷");
      }

      const data = await response.json();

      const aiMessage: ChatMessage = {
        id: `msg-ai-${Date.now()}`,
        role: "ai",
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (e: any) {
      console.error(e);
      const errorMessage: ChatMessage = {
        id: `msg-err-${Date.now()}`,
        role: "ai",
        text: `【助理連線失敗】 ${e.message || "請務必在設置面板或 secrets 配置中配置有效的 Gemini API Key。"}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Erase conversation history
  const handleClearChatHistory = () => {
    if (confirm("確認要清空目前的對話歷程嗎？")) {
      setMessages([
        {
          id: "welcome",
          role: "ai",
          text: "哈囉！歷程已清空。我是您的 StudyTime 陪讀助理 🎓\n\n今天有什麼學術難點需要我們一起攜手攻克嗎？",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  };

  return (
    <div className={`flex flex-col h-[75vh] max-w-4xl mx-auto rounded-3xl border backdrop-blur-md overflow-hidden shadow-2xl relative ${
      isLight 
        ? "bg-white border-slate-200 text-slate-800" 
        : "bg-white/5 border-white/10"
    }`}>
      
      {/* Chat header area */}
      <div className={`p-4 border-b flex justify-between items-center z-10 ${
        isLight ? "bg-slate-50 border-slate-200" : "bg-white/5 border-white/10"
      }`}>
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-500/15 text-indigo-500 rounded-xl">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className={`text-sm font-bold flex items-center gap-1.5 ${isLight ? "text-slate-850" : "text-white"}`}>
              StudyTime 陪讀助理
              <span className="text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 py-0.5 px-2 rounded-full border border-indigo-500/10">
                Gemini 3.5 AI
              </span>
            </h3>
            <p className={`text-[10px] ${isLight ? "text-slate-500" : "opacity-55"}`}>
              當前陪同科目：<span className="text-indigo-600 dark:text-indigo-300 font-semibold">{activeSubject.name}</span>
            </p>
          </div>
        </div>

        <button
          onClick={handleClearChatHistory}
          className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-white/5 transition-all cursor-pointer"
          title="清空對話歷程"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Floating Sparkles accent bg */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(99,102,241,0.05),transparent_40%)] pointer-events-none"></div>

      {/* Messages Feed Arena */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5 scrollbar-thin">
        <AnimatePresence initial={false}>
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 max-w-[85%] ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
              >
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border uppercase font-bold text-xs ${
                  isUser 
                    ? "bg-slate-700 border-white/10 text-white" 
                    : "bg-indigo-500/20 border-indigo-500/20 text-indigo-500"
                }`}>
                  {isUser ? <User className="w-4.5 h-4.5" /> : <Sparkles className="w-4 h-4 animate-pulse" />}
                </div>

                {/* Bubble card */}
                <div className="space-y-1">
                  <div className={`p-4 rounded-2xl text-xs leading-relaxed font-sans whitespace-pre-line shadow-sm border ${
                    isUser 
                      ? "bg-indigo-600 border-indigo-500/30 text-white rounded-tr-none" 
                      : isLight 
                        ? "bg-slate-50 border-slate-200/80 text-slate-800 rounded-tl-none whitespace-pre-line" 
                        : "bg-white/5 border-white/10 text-gray-100 rounded-tl-none whitespace-pre-line"
                  }`}>
                    {msg.text}
                  </div>
                  <p className={`text-[9px] opacity-45 font-mono ${isUser ? "text-right" : "text-left"}`}>
                    {msg.timestamp}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Typing indicator bubble */}
        {isLoading && (
          <div className="flex gap-3 max-w-[85%] mr-auto">
            <div className="w-8 h-8 rounded-full bg-indigo-500/10 border border-indigo-500/15 text-indigo-500 flex items-center justify-center shrink-0">
              <Loader2 className="w-4 h-4 animate-spin" />
            </div>
            <div className={`p-4 rounded-2xl rounded-tl-none border flex items-center gap-2 ${
              isLight ? "bg-slate-50 border-slate-200" : "bg-white/5 border-white/10"
            }`}>
              <div className="flex space-x-1.5">
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></div>
              </div>
              <span className={`text-[10px] font-mono italic ${isLight ? "text-slate-500" : "text-gray-400"}`}>
                StudyTime AI 思考中...
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Shortcuts guidance panel */}
      <div className={`p-3 border-t space-y-2 z-10 ${
        isLight ? "bg-slate-50 border-slate-200" : "bg-white/5 border-white/10"
      }`}>
        <span className={`text-[10px] font-bold uppercase tracking-widest px-1 ml-0.5 flex items-center gap-1 ${
          isLight ? "text-indigo-600" : "text-indigo-300"
        }`}>
          <Sparkles className="w-3 h-3 text-indigo-500" />
          快捷研究工具:
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {/* Action 1 */}
          <button
            onClick={() => triggerShortcut("quiz")}
            disabled={isLoading}
            className={`p-2 rounded-xl border text-left transition-all flex items-center gap-2 cursor-pointer group disabled:opacity-50 ${
              isLight 
                ? "bg-white hover:bg-slate-100 border-slate-200 text-slate-800" 
                : "bg-white/5 hover:bg-indigo-600/15 border-white/5 hover:border-indigo-500/30"
            }`}
          >
            <div className="p-1.5 bg-indigo-500/10 text-indigo-500 rounded-lg group-hover:bg-indigo-500/20">
              <HelpCircle className="w-4 h-4" />
            </div>
            <div>
              <span className={`text-[11px] font-bold block ${isLight ? "text-slate-800" : "text-white"}`}>出題大師</span>
              <span className="text-[9px] opacity-50 block mt-0.5">針對當前科目速測觀念</span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-gray-500 ml-auto group-hover:text-indigo-600 transition-colors" />
          </button>

          {/* Action 2 */}
          <button
            onClick={() => triggerShortcut("theorem")}
            disabled={isLoading}
            className={`p-2 rounded-xl border text-left transition-all flex items-center gap-2 cursor-pointer group disabled:opacity-50 ${
              isLight 
                ? "bg-white hover:bg-slate-100 border-slate-200 text-slate-800" 
                : "bg-white/5 hover:bg-indigo-600/15 border-white/5 hover:border-indigo-500/30"
            }`}
          >
            <div className="p-1.5 bg-indigo-500/10 text-indigo-500 rounded-lg group-hover:bg-indigo-500/20">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <span className={`text-[11px] font-bold block ${isLight ? "text-slate-800" : "text-white"}`}>核心定理比喻</span>
              <span className="text-[9px] opacity-50 block mt-0.5">生動比喻解密各類概念</span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-gray-500 ml-auto group-hover:text-indigo-600 transition-colors" />
          </button>

          {/* Action 3 */}
          <button
            onClick={() => triggerShortcut("weekly")}
            disabled={isLoading}
            className={`p-2 rounded-xl border text-left transition-all flex items-center gap-2 cursor-pointer group disabled:opacity-50 ${
              isLight 
                ? "bg-white hover:bg-slate-100 border-slate-200 text-slate-800" 
                : "bg-white/5 hover:bg-indigo-600/15 border-white/5 hover:border-indigo-500/30"
            }`}
          >
            <div className="p-1.5 bg-indigo-500/10 text-indigo-500 rounded-lg group-hover:bg-indigo-500/20">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <span className={`text-[11px] font-bold block ${isLight ? "text-slate-800" : "text-white"}`}>AI 指導建議</span>
              <span className="text-[9px] opacity-50 block mt-0.5">匯出專屬下週規畫建議</span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-gray-500 ml-auto group-hover:text-indigo-600 transition-colors" />
          </button>
        </div>
      </div>

      {/* Input box form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputText);
        }}
        className={`p-4 border-t flex gap-2.5 items-center z-10 ${
          isLight ? "bg-slate-50 border-slate-200" : "bg-white/5 border-white/10"
        }`}
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={isLoading}
          placeholder={`對「${activeSubject.name}」所學有所疑問？在此直接對話詢問吧...`}
          className={`flex-1 px-4 py-3 rounded-2xl border outline-none text-xs transition-all shadow-inner ${
            isLight 
              ? "bg-white focus:bg-white text-slate-800 border-slate-200 focus:border-indigo-500/70 placeholder:text-gray-400" 
              : "bg-white/5 focus:bg-white/10 text-white border-white/10 focus:border-indigo-500/40 placeholder:text-gray-500"
          }`}
        />

        <button
          type="submit"
          disabled={!inputText.trim() || isLoading}
          className="p-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-800/40 text-white rounded-2xl shadow-md transition-all shrink-0 cursor-pointer flex items-center justify-center animate-none"
        >
          <Send className="w-4.5 h-4.5" />
        </button>
      </form>
    </div>
  );
}
