import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Play, Pause, RotateCcw, Plus, Award, Target, 
  Sparkles, CheckCircle, Calculator, Atom, FlaskConical, Code, BookOpen
} from "lucide-react";
import { Subject, StudyLog, AppSettings } from "../types";
import { playZenChime } from "../utils/helpers";

interface ViewTimerProps {
  subjects: Subject[];
  onAddSubject: (subject: Subject) => void;
  logs: StudyLog[];
  onAddLog: (log: StudyLog) => void;
  settings: AppSettings;
  activeSubjectId: string;
  setActiveSubjectId: (id: string) => void;
  activeGoal: string;
  setActiveGoal: (g: string) => void;
  notes: string;
  setNotes: (n: string) => void;
}

export default function ViewTimer({
  subjects,
  onAddSubject,
  logs,
  onAddLog,
  settings,
  activeSubjectId,
  setActiveSubjectId,
  activeGoal,
  setActiveGoal,
  notes,
  setNotes
}: ViewTimerProps) {
  // Timer states
  const [sessionInMinutes, setSessionInMinutes] = useState(settings.defaultFocusDuration);
  const [secondsRemaining, setSecondsRemaining] = useState(settings.defaultFocusDuration * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false); // Focus session or recreational break
  const [creationModalOpen, setCreationModalOpen] = useState(false);
  
  // Custom subject form state
  const [newSubjName, setNewSubjName] = useState("");
  const [newSubjColor, setNewSubjColor] = useState("bg-rose-500/10");
  const [newSubjText, setNewSubjText] = useState("text-rose-400");
  const [newSubjBorder, setNewSubjBorder] = useState("border-rose-500/30");

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<Date | null>(null);

  // Sync with default settings if changed and timer is not currently running
  useEffect(() => {
    if (!isRunning && !isBreak) {
      setSessionInMinutes(settings.defaultFocusDuration);
      setSecondsRemaining(settings.defaultFocusDuration * 60);
    }
  }, [settings.defaultFocusDuration]);

  // Handle countdown interval tick safely
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            handleTimerCompleted();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, isBreak]);

  // Handle session completions
  const handleTimerCompleted = () => {
    setIsRunning(false);
    if (timerRef.current) clearInterval(timerRef.current);

    // Play chimes
    if (settings.soundEnabled) {
      playZenChime();
    }

    const currentSubj = subjects.find(s => s.id === activeSubjectId) || subjects[0];
    const nowStr = new Date();
    const endStr = new Date();
    
    const minutesFocused = isBreak ? 0 : sessionInMinutes;

    if (!isBreak) {
      // Create completed study log
      const logEndTimeStr = nowStr.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
      startTimeRef.current?.setMinutes(startTimeRef.current.getMinutes() + sessionInMinutes);
      const logStartTimeStr = startTimeRef.current 
        ? startTimeRef.current.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
        : nowStr.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

      const newLog: StudyLog = {
        id: `log-${Date.now()}`,
        subject: currentSubj.name,
        duration: minutesFocused,
        date: new Date().toISOString().split('T')[0],
        startTime: logStartTimeStr,
        endTime: logEndTimeStr,
        goal: activeGoal || "自主溫習目標",
        notes: notes || "無添加特定筆記。",
        completed: true
      };

      onAddLog(newLog);

      // Trigger automatic AI Review if turned on
      if (settings.aiReviewEnabled) {
        fetchAiCritiqueForNewLog(newLog);
      }
    }

    // Toggle Round types
    if (settings.autoNextRound) {
      if (!isBreak) {
        setIsBreak(true);
        const breakLen = settings.defaultBreakDuration;
        setSessionInMinutes(breakLen);
        setSecondsRemaining(breakLen * 60);
        setIsRunning(true);
      } else {
        setIsBreak(false);
        const focusLen = settings.defaultFocusDuration;
        setSessionInMinutes(focusLen);
        setSecondsRemaining(focusLen * 60);
        setIsRunning(true);
      }
    } else {
      if (!isBreak) {
        // Just finished focus, offer a break
        alert(`恭喜完成一次完美的「${currentSubj.name}」專注時段！開始充個電吧！`);
        setIsBreak(true);
        const breakLen = settings.defaultBreakDuration;
        setSessionInMinutes(breakLen);
        setSecondsRemaining(breakLen * 60);
      } else {
        alert("充電休息結束！準備開始新的專注回合囉！");
        setIsBreak(false);
        const focusLen = settings.defaultFocusDuration;
        setSessionInMinutes(focusLen);
        setSecondsRemaining(focusLen * 60);
      }
    }
  };

  // Perform AI critique extraction right after session ends
  const fetchAiCritiqueForNewLog = async (log: StudyLog) => {
    try {
      const res = await fetch("/api/ai/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actionType: "session-review",
          subject: log.subject,
          currentGoal: log.goal,
          notes: log.notes
        })
      });
      if (res.ok) {
        const data = await res.json();
        // Update critique
        onAddLog({
          ...log,
          aiCritique: data.text
        });
      }
    } catch (e) {
      console.warn("AI critique request failed:", e);
    }
  };

  const startTimer = () => {
    if (!isRunning) {
      startTimeRef.current = new Date();
    }
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    if (timerRef.current) clearInterval(timerRef.current);
    // Ask if they want to count it as interrupted/incomplete
    const currentSubj = subjects.find(s => s.id === activeSubjectId) || subjects[0];
    if (!isBreak && secondsRemaining < (sessionInMinutes * 60) - 10) {
      const confirmLog = confirm("您已經專注了一小段時間，是否要將此次「中斷」記錄列入學習日誌？");
      if (confirmLog) {
        const nowStr = new Date();
        const startSec = startTimeRef.current || new Date();
        const minsComplete = Math.max(1, Math.round(((sessionInMinutes * 60) - secondsRemaining) / 60));
        
        const newLog: StudyLog = {
          id: `log-${Date.now()}`,
          subject: currentSubj.name,
          duration: minsComplete,
          date: new Date().toISOString().split('T')[0],
          startTime: startSec.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
          endTime: nowStr.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
          goal: activeGoal || "因故提前結束",
          notes: `${notes || ""} (手動重設中斷，實際累積專注 ${minsComplete} 分鐘)`,
          completed: false
        };
        onAddLog(newLog);
      }
    }

    setSecondsRemaining(sessionInMinutes * 60);
  };

  // Slider controls adjustments
  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isRunning) return; // Prevent adjustment while running
    const value = parseInt(e.target.value);
    setSessionInMinutes(value);
    setSecondsRemaining(value * 60);
  };

  // Add customized subjects handler
  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjName.trim()) return;

    const newSubj: Subject = {
      id: `custom-${Date.now()}`,
      name: newSubjName,
      color: newSubjColor,
      textColor: newSubjText,
      borderColor: newSubjBorder,
      icon: "BookOpen",
      isCustom: true
    };

    onAddSubject(newSubj);
    setActiveSubjectId(newSubj.id);
    setNewSubjName("");
    setCreationModalOpen(false);
  };

  // Calculate Ring animations values
  const totalSeconds = sessionInMinutes * 60;
  const percentage = totalSeconds > 0 ? (secondsRemaining / totalSeconds) : 0;
  const radius = 100;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - percentage);

  // Time Formatter
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Stats aggregate for accomplishments
  const todayStr = new Date().toISOString().split('T')[0];
  const todayLogs = logs.filter(l => l.date === todayStr);
  const todayMinutes = todayLogs.reduce((acc, curr) => acc + (curr.completed ? curr.duration : 0), 0);
  const todayCompletedCount = todayLogs.filter(l => l.completed).length;

  const targetMinutes = 75; // Default goal target
  const accomplishmentPercentage = Math.min(100, Math.round((todayMinutes / targetMinutes) * 100));

  // Determine Icon component
  const renderSubjectIcon = (iconName: string) => {
    switch (iconName) {
      case "Calculator": return <Calculator className="w-5 h-5" />;
      case "Atom": return <Atom className="w-5 h-5" />;
      case "FlaskConical": return <FlaskConical className="w-5 h-5" />;
      case "Code": return <Code className="w-5 h-5" />;
      default: return <BookOpen className="w-5 h-5" />;
    }
  };

  const activeSubject = subjects.find(s => s.id === activeSubjectId) || subjects[0];
  const isLight = settings.theme === "light";
  const isAurora = settings.theme === "aurora";

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Category Selection Carousel */}
      <section className="space-y-3">
        <div className="flex justify-between items-center">
          <label className={`text-xs font-bold uppercase tracking-widest flex items-center gap-2 ${
            isLight ? "text-slate-400" : "text-slate-400 dark:text-slate-500"
          }`}>
            <Target className="w-4 h-4 text-indigo-500" />
            選擇當前專注科目 (Subject)
          </label>
          <button 
            onClick={() => setCreationModalOpen(true)}
            className={`text-xs flex items-center gap-1 py-1.5 px-3 rounded-full hover:scale-102 transition-all cursor-pointer font-semibold ${
              isLight 
                ? "bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border border-indigo-200 shadow-sm" 
                : "bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 border border-indigo-500/20"
            }`}
          >
            <Plus className="w-3 h-3" /> 新增科目
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {subjects.map((sub) => {
            const isSelected = activeSubjectId === sub.id;
            let btnClass = "";
            let textClass = "";

            if (isSelected) {
              btnClass = isLight 
                ? "border-2 border-indigo-600 bg-indigo-50/80 text-indigo-800 shadow-lg shadow-indigo-100/40 translate-y-[-1px]"
                : isAurora
                  ? "border-2 border-emerald-500 bg-emerald-950/40 text-emerald-300"
                  : "border-2 border-indigo-500 bg-indigo-500/15 text-indigo-300";
              textClass = "font-bold text-slate-900";
            } else {
              btnClass = isLight
                ? "border border-slate-200 bg-white hover:border-slate-300 text-slate-700 shadow-sm hover:translate-y-[-1px]"
                : `${sub.borderColor} ${sub.color} hover:opacity-90`;
              textClass = isLight ? "text-slate-700" : "text-white";
            }

            return (
              <button
                key={sub.id}
                onClick={() => !isRunning && setActiveSubjectId(sub.id)}
                disabled={isRunning}
                className={`p-3.5 rounded-2xl border text-left transition-all duration-200 relative flex flex-col gap-2 ${btnClass} ${
                  isRunning ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
                }`}
              >
                <div className={`p-1.5 w-fit rounded-lg ${sub.textColor} ${isLight ? "bg-slate-100/80" : "bg-white/5"}`}>
                  {renderSubjectIcon(sub.icon)}
                </div>
                <div>
                  <h4 className={`text-xs font-bold truncate ${textClass}`}>{sub.name}</h4>
                  <p className="text-[9px] font-medium tracking-wide uppercase opacity-50 mt-0.5">
                    {isSelected ? "✦ 當前載入" : "可切換"}
                  </p>
                </div>
                {isSelected && (
                  <span className="absolute top-2.5 right-2.5 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Clock Arena */}
      <div className={`grid grid-cols-1 md:grid-cols-12 gap-8 items-center p-6 md:p-8 rounded-3xl border transition-all duration-300 relative overflow-hidden ${
        isLight 
          ? "bg-white border-slate-200 shadow-xl shadow-indigo-100/30" 
          : isAurora
            ? "bg-[#042016]/40 border-emerald-500/20 backdrop-blur-md"
            : "bg-slate-900/40 border-white/10 backdrop-blur-md"
      }`}>
        {/* SVG background grid glow */}
        {!isLight && (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(99,102,241,0.08),transparent_50%)] pointer-events-none"></div>
        )}

        {/* Center Timer Ring */}
        <div className="md:col-span-5 flex flex-col items-center justify-center py-4">
          <div className="relative w-64 h-64 flex items-center justify-center">
            {/* Countdown circular ring */}
            <svg className="w-full h-full transform -rotate-90">
              {/* Secondary Track */}
              <circle
                cx="128"
                cy="128"
                r={radius}
                className={isLight ? "stroke-slate-100" : "stroke-white/5"}
                strokeWidth={strokeWidth}
                fill="transparent"
              />
              {/* Master fill ring */}
              <motion.circle
                cx="128"
                cy="128"
                r={radius}
                className={
                  isBreak 
                    ? (isLight ? "stroke-emerald-500" : "stroke-emerald-400")
                    : (isLight ? "stroke-indigo-600" : "stroke-indigo-500")
                }
                strokeWidth={strokeWidth}
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                animate={{ strokeDashoffset }}
                transition={{ duration: 0.3, ease: "linear" }}
              />
            </svg>

            {/* Central Clock Values */}
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className={`text-[10px] font-bold uppercase tracking-widest font-mono ${isLight ? "text-slate-400" : "opacity-60"}`}>
                {isBreak ? "🍃 休憩充電中" : `🎯 專注 ${activeSubject.name}`}
              </span>
              <span className={`text-6xl font-black tracking-tighter select-none font-mono tabular-nums ${isLight ? "text-slate-900" : "text-white"}`}>
                {formatTime(secondsRemaining)}
              </span>
              <span className={`text-[9px] font-extrabold uppercase mt-1.5 tracking-wider font-sans ${isLight ? "text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full" : "opacity-60"}`}>
                {sessionInMinutes} MINS
              </span>
            </div>
          </div>
        </div>

        {/* Adjustments Panel & Target logs */}
        <div className="md:col-span-7 space-y-6">
          {/* Minutes slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm font-medium">
              <span className={`text-xs font-semibold ${isLight ? "text-slate-600" : "opacity-85"}`}>快速微調專注時長 (Minutes)</span>
              <span className={`px-2.5 py-1 text-xs font-mono font-bold rounded-lg ${
                isLight ? "bg-slate-100 text-indigo-700" : "bg-white/10 text-primary"
              }`}>
                {sessionInMinutes} 分鐘
              </span>
            </div>
            <input
              type="range"
              min="5"
              max="120"
              step="5"
              value={sessionInMinutes}
              onChange={handleSliderChange}
              disabled={isRunning}
              className={`w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-indigo-600 ${
                isLight ? "bg-slate-200" : "bg-white/10"
              } ${isRunning ? "opacity-40 cursor-not-allowed" : ""}`}
            />
            <div className="flex justify-between text-[10px] opacity-50 font-mono">
              <span>5 分鐘</span>
              <span>25m (標準)</span>
              <span>50m (長回合)</span>
              <span>120 分鐘</span>
            </div>
          </div>

          {/* Goal Scratchpads */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className={`text-xs font-bold uppercase tracking-wide ${isLight ? "text-slate-400" : "opacity-80"}`}>
                本次回合目標 (Objective)
              </label>
              <input
                type="text"
                placeholder="例如：完成第三章後對解答"
                value={activeGoal}
                onChange={(e) => setActiveGoal(e.target.value)}
                disabled={isRunning}
                className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none transition-all ${
                  isLight 
                    ? "bg-slate-50 border-slate-200 text-slate-800 placeholder:text-slate-400 focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/5 focus:bg-white" 
                    : "bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-indigo-500/50"
                }`}
              />
            </div>

            <div className="space-y-1.5">
              <label className={`text-xs font-bold uppercase tracking-wide ${isLight ? "text-slate-400" : "opacity-80"}`}>
                個人隨手筆記 (Scratchpad)
              </label>
              <input
                type="text"
                placeholder="隨手記錄臨時心得、難點或速記"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none transition-all ${
                  isLight 
                    ? "bg-slate-50 border-slate-200 text-slate-800 placeholder:text-slate-400 focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/5 focus:bg-white" 
                    : "bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-indigo-500/50"
                }`}
              />
            </div>
          </div>

          {/* Controllers */}
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={startTimer}
              className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-bold transition-all hover:translate-y-[-1px] active:translate-y-0 cursor-pointer shadow-lg ${
                isRunning 
                  ? "bg-slate-900 hover:bg-slate-800 text-white shadow-slate-200" 
                  : isBreak 
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-100"
                    : isLight
                      ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200"
                      : "bg-indigo-500 hover:bg-indigo-600 text-white shadow-indigo-950/30"
              }`}
            >
              {isRunning ? (
                <>
                  <Pause className="w-5 h-5 fill-current" />
                  <span>暫停專注</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-current" />
                  <span>{isBreak ? "開始充電放鬆" : "開始專注 Study"}</span>
                </>
              )}
            </button>

            <button
              onClick={resetTimer}
              className={`p-3 rounded-xl border transition-all duration-200 cursor-pointer shadow-sm ${
                isLight 
                  ? "border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-red-500 hover:border-red-200" 
                  : "border-white/10 bg-white/5 text-white hover:bg-white/10 hover:text-red-400"
              }`}
              title="重設目前時間"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Target Achievement Section */}
      <section className={`p-5 rounded-3xl border transition-all duration-300 ${
        isLight 
          ? "bg-white border-slate-200 shadow-sm" 
          : "bg-white/5 border-white/10"
      }`}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
          <div>
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              今日累積專注成就
            </h3>
            <p className={`text-xs mt-0.5 ${isLight ? "text-slate-500" : "opacity-60"}`}>
              本日已累計完成專注時間：<strong className={isLight ? "text-slate-900" : "text-white"}>{todayMinutes}</strong> 分鐘 ｜ 順利完成：<strong className={isLight ? "text-slate-900" : "text-white"}>{todayCompletedCount}</strong> 次
            </p>
          </div>
          <span className={`text-xs font-mono font-bold py-1 px-3 rounded-full border ${
            isLight 
              ? "bg-amber-50 text-amber-600 border-amber-200" 
              : "bg-amber-500/10 text-amber-500 border-amber-500/20"
          }`}>
            日標達成度: {accomplishmentPercentage}%
          </span>
        </div>

        {/* Progress bar */}
        <div className="space-y-1.5">
          <div className={`w-full rounded-full h-3 border p-[2px] ${
            isLight ? "bg-slate-100 border-slate-200/80" : "bg-white/10 border-white/5"
          }`}>
            <motion.div 
              className="bg-indigo-600 h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${accomplishmentPercentage}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
          <div className="flex justify-between text-[10px] opacity-45 font-mono">
            <span>0m</span>
            <span>25m</span>
            <span>50m (高效)</span>
            <span>75m (今日日標!)</span>
            <span>120m+</span>
          </div>
        </div>
      </section>

      {/* New Subject Creator Modal Dialog */}
      <AnimatePresence>
        {creationModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCreationModalOpen(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`border rounded-3xl p-6 w-full max-w-sm relative z-10 shadow-2xl space-y-4 ${
                isLight ? "bg-white border-slate-200 text-slate-800" : "bg-slate-900 border-white/10 text-white"
              }`}
            >
              <h3 className={`font-bold text-lg ${isLight ? "text-slate-900 font-sans" : "text-white"}`}>自訂全新學習科目</h3>
              <form onSubmit={handleCreateSubject} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold opacity-75">科目名稱</label>
                  <input
                    type="text"
                    required
                    placeholder="例如：外語、生物、歷史"
                    value={newSubjName}
                    onChange={(e) => setNewSubjName(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl text-sm outline-none transition-all ${
                      isLight 
                        ? "bg-slate-50 border-slate-200 text-slate-800 focus:border-indigo-500" 
                        : "bg-white/5 border-white/10 text-white focus:border-indigo-500/50"
                    }`}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold opacity-75">色彩主題配搭</label>
                  <div className="grid grid-cols-4 gap-2">
                    {/* Theme choice 1 (Pink) */}
                    <button
                      type="button"
                      onClick={() => {
                        setNewSubjColor("bg-rose-500/10");
                        setNewSubjText("text-rose-400");
                        setNewSubjBorder("border-rose-500/30");
                      }}
                      className={`p-2 text-center rounded-xl border text-xs text-rose-400 bg-rose-500/5 cursor-pointer hover:bg-rose-500/10 ${
                        newSubjColor === "bg-rose-500/10" ? "border-rose-500 ring-2 ring-rose-500/20" : "border-white/5"
                      }`}
                    >
                      玫瑰粉
                    </button>
                    {/* Theme choice 2 (Teal) */}
                    <button
                      type="button"
                      onClick={() => {
                        setNewSubjColor("bg-teal-500/10");
                        setNewSubjText("text-teal-400");
                        setNewSubjBorder("border-teal-500/30");
                      }}
                      className={`p-2 text-center rounded-xl border text-xs text-teal-400 bg-teal-500/5 cursor-pointer hover:bg-teal-500/10 ${
                        newSubjColor === "bg-teal-500/10" ? "border-teal-500 ring-2 ring-teal-500/20" : "border-white/5"
                      }`}
                    >
                      極光青
                    </button>
                    {/* Theme choice 3 (Fuchsia) */}
                    <button
                      type="button"
                      onClick={() => {
                        setNewSubjColor("bg-fuchsia-500/10");
                        setNewSubjText("text-fuchsia-400");
                        setNewSubjBorder("border-fuchsia-500/30");
                      }}
                      className={`p-2 text-center rounded-xl border text-xs text-fuchsia-400 bg-fuchsia-400/5 cursor-pointer hover:bg-fuchsia-500/10 ${
                        newSubjColor === "bg-fuchsia-500/10" ? "border-fuchsia-500 ring-2 ring-fuchsia-500/20" : "border-white/5"
                      }`}
                    >
                      星空紫
                    </button>
                    {/* Theme choice 4 (Sky) */}
                    <button
                      type="button"
                      onClick={() => {
                        setNewSubjColor("bg-sky-500/10");
                        setNewSubjText("text-sky-400");
                        setNewSubjBorder("border-sky-500/30");
                      }}
                      className={`p-2 text-center rounded-xl border text-xs text-sky-400 bg-sky-500/5 cursor-pointer hover:bg-sky-500/10 ${
                        newSubjColor === "bg-sky-500/10" ? "border-sky-500 ring-2 ring-sky-500/20" : "border-white/5"
                      }`}
                    >
                      澄澈藍
                    </button>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setCreationModalOpen(false)}
                    className={`flex-1 py-2 px-3 border rounded-xl text-xs font-medium cursor-pointer ${
                      isLight 
                        ? "border-slate-200 hover:bg-slate-50 text-slate-600" 
                        : "border-white/10 hover:bg-white/5 text-white"
                    }`}
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer"
                  >
                    確認新增
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
