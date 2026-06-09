import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Timer, BarChart3, MessageSquare, Settings as SettingsIcon, 
  Sparkles, Award, GraduationCap, CheckCircle
} from "lucide-react";

import { Subject, StudyLog, AppSettings } from "./types";
import { 
  DEFAULT_SUBJECTS, getInitialHistoryLogs, DEFAULT_SETTINGS 
} from "./utils/helpers";

import ViewTimer from "./components/ViewTimer";
import ViewDashboard from "./components/ViewDashboard";
import ViewChatbot from "./components/ViewChatbot";
import ViewSettings from "./components/ViewSettings";

export default function App() {
  const [activeTab, setActiveTab] = useState<"timer" | "dashboard" | "chat" | "settings">("timer");
  
  // Persistent State Initializations
  const [subjects, setSubjects] = useState<Subject[]>(() => {
    const cached = localStorage.getItem("studytime_subjects");
    return cached ? JSON.parse(cached) : DEFAULT_SUBJECTS;
  });

  const [logs, setLogs] = useState<StudyLog[]>(() => {
    const cached = localStorage.getItem("studytime_logs");
    return cached ? JSON.parse(cached) : getInitialHistoryLogs();
  });

  // On mount try to fetch persisted logs from backend (Supabase). Merge if available.
  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await fetch("/api/logs");
        if (res.ok) {
          const serverLogs: StudyLog[] = await res.json();
          if (Array.isArray(serverLogs) && serverLogs.length > 0) {
            // Merge server logs with local (server authoritative)
            setLogs(serverLogs);
            localStorage.setItem("studytime_logs", JSON.stringify(serverLogs));
          }
        }
      } catch (e) {
        // Ignore: offline or backend not configured. Keep local storage logs.
      }
    };
    fetchLogs();
  }, []);

  const [settings, setSettings] = useState<AppSettings>(() => {
    const cached = localStorage.getItem("studytime_settings");
    return cached ? JSON.parse(cached) : DEFAULT_SETTINGS;
  });

  // Timer Session Scratchpads (Preserve when navigating between views)
  const [activeSubjectId, setActiveSubjectId] = useState<string>(DEFAULT_SUBJECTS[0].id);
  const [activeGoal, setActiveGoal] = useState<string>("");
  const [notes, setNotes] = useState<string>("");

  // Sync to Storage on Mutations
  useEffect(() => {
    localStorage.setItem("studytime_subjects", JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem("studytime_logs", JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem("studytime_settings", JSON.stringify(settings));
  }, [settings]);

  // Handle data purges from settings panel
  const handleClearAllLogs = () => {
    setLogs([]);
    localStorage.removeItem("studytime_logs");
  };

  const handleAddSubject = (newSub: Subject) => {
    setSubjects((prev) => [...prev, newSub]);
  };

  const handleAddLog = (newLog: StudyLog) => {
    setLogs((prev) => {
      // Avoid duplicate logs if they get appended twice in rapid succession
      const filtered = prev.filter(l => l.id !== newLog.id);
      return [newLog, ...filtered];
    });

    // Persist change to backend asynchronously
    (async () => {
      try {
        await fetch("/api/logs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newLog)
        });
      } catch (e) {
        // If it fails, keep working offline — sync can be implemented later.
        console.warn("Persisting log to server failed:", e);
      }
    })();
  };

  // Determine global visual background based on chosen theme settings
  const getThemeClass = () => {
    switch (settings.theme) {
      case "light":
        return "bg-slate-50 text-slate-800";
      case "aurora":
        return "bg-gradient-to-br from-[#021810] via-[#010906] to-[#021810] text-emerald-100";
      default: // dark mode
        return "bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100";
    }
  };

  // Card theme wrapper helper class
  const getCardThemeClass = () => {
    if (settings.theme === "light") {
      return "bg-white border-slate-200 shadow-sm text-slate-800";
    }
    if (settings.theme === "aurora") {
      return "bg-[#042016]/40 border-emerald-500/20 text-emerald-100";
    }
    return "bg-slate-900/60 border-white/10 text-slate-100";
  };

  const isLight = settings.theme === "light";

  return (
    <div className={`min-h-screen transition-all duration-300 pb-16 ${getThemeClass()}`}>
      
      {/* Header Bar Navigation */}
      <header className={`sticky top-0 z-40 backdrop-blur-md border-b transition-colors duration-300 ${
        isLight ? "bg-white/90 border-slate-200 shadow-sm/5" : "bg-black/20 border-white/5"
      }`}>
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-black text-lg select-none shadow-sm ${
              isLight ? "bg-indigo-600 text-white" : "bg-indigo-600 text-white"
            }`}>
              S
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-wide flex items-center gap-1.5 leading-none">
                StudyTime
                <span className="text-[9px] uppercase font-mono tracking-widest font-extrabold px-1.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/10 animate-pulse">
                  AI Active
                </span>
              </h1>
              <p className="text-[10px] opacity-60 mt-1">智慧深度專注與溫習助理</p>
            </div>
          </div>

          {/* Quick Stats overview */}
          <div className="hidden sm:flex items-center gap-4 bg-white/5 py-1.5 px-3.5 rounded-full border border-white/5 text-xs font-mono">
            <div className="flex items-center gap-1 opacity-80">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
              <span className={isLight ? "text-slate-600" : "text-slate-300"}>完成日誌: <strong className={isLight ? "text-slate-900" : "text-white"}>{logs.filter(l=>l.completed).length}</strong></span>
            </div>
            <div className="h-3 w-[1px] bg-white/10" />
            <div className="flex items-center gap-1 opacity-80">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-400"></span>
              <span className={isLight ? "text-slate-600" : "text-slate-300"}>總專注: <strong className={isLight ? "text-slate-900" : "text-white"}>{logs.reduce((acc, c)=> acc + (c.completed ? c.duration : 0), 0)}m</strong></span>
            </div>
          </div>
        </div>
      </header>

      {/* Primary Tab View Navigation Panel */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {activeTab === "timer" && (
              <ViewTimer
                subjects={subjects}
                onAddSubject={handleAddSubject}
                logs={logs}
                onAddLog={handleAddLog}
                settings={settings}
                activeSubjectId={activeSubjectId}
                setActiveSubjectId={setActiveSubjectId}
                activeGoal={activeGoal}
                setActiveGoal={setActiveGoal}
                notes={notes}
                setNotes={setNotes}
              />
            )}

            {activeTab === "dashboard" && (
              <ViewDashboard
                logs={logs}
                subjects={subjects}
                settings={settings}
              />
            )}

            {activeTab === "chat" && (
              <ViewChatbot
                subjects={subjects}
                activeSubjectId={activeSubjectId}
                logs={logs}
                activeGoal={activeGoal}
                settings={settings}
              />
            )}

            {activeTab === "settings" && (
              <ViewSettings
                settings={settings}
                onChangeSettings={setSettings}
                onClearLogs={handleClearAllLogs}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Bottom Navigation (Aesthetic & Glassmorphic) */}
      <nav className={`fixed bottom-4 left-1/2 transform -translate-x-1/2 px-5 py-2.5 rounded-2xl border backdrop-blur-lg flex items-center gap-8 shadow-2xl z-50 transition-all ${
        isLight 
          ? "bg-white/95 border-slate-200 shadow-xl shadow-indigo-100/10" 
          : "bg-slate-900/90 border-white/10 shadow-black/45"
      }`}>
        {/* Tab 1: Timer */}
        <button
          onClick={() => setActiveTab("timer")}
          className={`flex flex-col items-center gap-1 transition-all cursor-pointer relative ${
            activeTab === "timer" 
              ? isLight ? "text-indigo-600 scale-102 font-bold" : "text-indigo-400 scale-105" 
              : "text-slate-400 hover:text-slate-600"
          }`}
        >
          <Timer className="w-5 h-5" />
          <span className="text-[10px] font-medium tracking-wide">專注計時</span>
          {activeTab === "timer" && (
            <motion.span 
              layoutId="navDot" 
              className={`absolute -bottom-1.5 h-1 w-4 rounded-full ${isLight ? "bg-indigo-600" : "bg-indigo-400"}`}
            />
          )}
        </button>

        {/* Tab 2: Dashboard */}
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`flex flex-col items-center gap-1 transition-all cursor-pointer relative ${
            activeTab === "dashboard" 
              ? isLight ? "text-indigo-600 scale-102 font-bold" : "text-indigo-400 scale-105" 
              : "text-slate-400 hover:text-slate-600"
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          <span className="text-[10px] font-medium tracking-wide">學習數據</span>
          {activeTab === "dashboard" && (
            <motion.span 
              layoutId="navDot" 
              className={`absolute -bottom-1.5 h-1 w-4 rounded-full ${isLight ? "bg-indigo-600" : "bg-indigo-400"}`}
            />
          )}
        </button>

        {/* Tab 3: Chat */}
        <button
          onClick={() => setActiveTab("chat")}
          className={`flex flex-col items-center gap-1 transition-all cursor-pointer relative ${
            activeTab === "chat" 
              ? isLight ? "text-indigo-600 scale-102 font-bold" : "text-indigo-400 scale-105" 
              : "text-slate-400 hover:text-slate-600"
          }`}
        >
          <MessageSquare className="w-5 h-5" />
          <span className="text-[10px] font-medium tracking-wide">學術助理</span>
          {activeTab === "chat" && (
            <motion.span 
              layoutId="navDot" 
              className={`absolute -bottom-1.5 h-1 w-4 rounded-full ${isLight ? "bg-indigo-600" : "bg-indigo-400"}`}
            />
          )}
        </button>

        {/* Tab 4: Settings */}
        <button
          onClick={() => setActiveTab("settings")}
          className={`flex flex-col items-center gap-1 transition-all cursor-pointer relative ${
            activeTab === "settings" 
              ? isLight ? "text-indigo-600 scale-102 font-bold" : "text-indigo-400 scale-105" 
              : "text-slate-400 hover:text-slate-600"
          }`}
        >
          <SettingsIcon className="w-5 h-5" />
          <span className="text-[10px] font-medium tracking-wide">系統偏好</span>
          {activeTab === "settings" && (
            <motion.span 
              layoutId="navDot" 
              className={`absolute -bottom-1.5 h-1 w-4 rounded-full ${isLight ? "bg-indigo-600" : "bg-indigo-400"}`}
            />
          )}
        </button>
      </nav>
    </div>
  );
}
