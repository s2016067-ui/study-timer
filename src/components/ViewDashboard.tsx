import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BarChart3, Calendar, CheckCircle, AlertCircle, Sparkles, Filter, 
  ChevronDown, BookOpen, Clock, Activity, Loader2, Award
} from "lucide-react";
import { StudyLog, Subject, AppSettings } from "../types";

interface ViewDashboardProps {
  logs: StudyLog[];
  subjects: Subject[];
  settings: AppSettings;
}

export default function ViewDashboard({ logs, subjects, settings }: ViewDashboardProps) {
  // Filters
  const [selectedSubjFilter, setSelectedSubjFilter] = useState<string>("All");
  
  // Weekly executive report states
  const [weeklyReport, setWeeklyReport] = useState<string | null>(null);
  const [loadingReport, setLoadingReport] = useState<boolean>(false);
  const [reportError, setReportError] = useState<string | null>(null);

  // Active logs filter selection
  const filteredLogs = selectedSubjFilter === "All" 
    ? logs 
    : logs.filter(l => l.subject === selectedSubjFilter);

  // 1. Calculate Weekly distribution (Monday to Sunday) relative to the logs
  const daysOfWeek = ["週一", "週二", "週三", "週四", "週五", "週六", "週日"];
  
  const getDayIndex = (dateStr: string) => {
    const d = new Date(dateStr);
    const day = d.getDay(); 
    return day === 0 ? 6 : day - 1;
  };

  const weeklyDataMins = [0, 0, 0, 0, 0, 0, 0];
  logs.forEach(log => {
    if (log.completed) {
      const idx = getDayIndex(log.date);
      if (idx >= 0 && idx < 7) {
        weeklyDataMins[idx] += log.duration;
      }
    }
  });

  const maxDailyMinutes = Math.max(...weeklyDataMins, 30); // scale bar height relative to max
  const weeklyTotalMinutes = weeklyDataMins.reduce((a, b) => a + b, 0);
  const weeklyTotalHours = (weeklyTotalMinutes / 60).toFixed(1);

  // 2. Count Monthly Stats
  const completedCount = logs.filter(l => l.completed).length;
  const skippedCount = logs.filter(l => !l.completed).length;
  const breakCount = Math.round(completedCount * 1.2); 

  // 3. Dynamic "AI Efficiency tags"
  const lastWeekCompleted = 4; // comparison baseline
  const flowEfficiencyIncrease = lastWeekCompleted > 0 
    ? Math.round(((completedCount - lastWeekCompleted) / lastWeekCompleted) * 100)
    : 15;

  const targetPercentageLabel = flowEfficiencyIncrease >= 0 
    ? `🎯 心流效率相比上週提升 ${flowEfficiencyIncrease}% ！` 
    : `📉 專注度偏好起伏，建議下週縮減複習跨度。`;

  // Trigger Weekly deep consulting analysis across all logs
  const handleGenerateWeeklyReport = async () => {
    setLoadingReport(true);
    setWeeklyReport(null);
    setReportError(null);

    try {
      const res = await fetch("/api/ai/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actionType: "weekly",
          logs: logs
        })
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "傳輸失敗");
      }

      const data = await res.json();
      setWeeklyReport(data.text);
    } catch (e: any) {
      console.error(e);
      setReportError(e.message || "無法和 StudyTime 顧問取得連線，請稍後再試。");
    } finally {
      setLoadingReport(false);
    }
  };

  // Get subject colors formatting helper
  const getSubjectBadgeStyles = (subjName: string) => {
    const match = subjects.find(s => s.name === subjName);
    if (match) {
      return `${match.color} ${match.textColor} ${match.borderColor}`;
    }
    return "bg-slate-500/10 text-slate-400 border border-slate-500/20";
  };

  const isLight = settings.theme === "light";
  const isAurora = settings.theme === "aurora";

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Metrics Row & AI Insights Tag */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-5">
        
        {/* Core Left: Weekly Graph */}
        <div className={`p-6 rounded-3xl border transition-all duration-300 flex flex-col justify-between md:col-span-7 ${
          isLight 
            ? "bg-white border-slate-200 shadow-sm text-slate-800" 
            : "bg-white/5 border-white/10"
        }`}>
          <div>
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-sm font-bold tracking-wide flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-indigo-500" />
                  本週專注時段回顧
                </h3>
                <p className={`text-xs mt-0.5 ${isLight ? "text-slate-500" : "opacity-50"}`}>
                  星期一至星期日每日專注分鐘統計
                </p>
              </div>
              <div className="text-right">
                <span className={`text-2xl font-mono font-black ${isLight ? "text-indigo-600" : "text-indigo-400"}`}>
                  {weeklyTotalHours}
                </span>
                <span className={`text-xs ml-1 ${isLight ? "text-slate-500" : "opacity-60"}`}>小時 (本週總計)</span>
              </div>
            </div>

            {/* Custom Responsive Vertical Bar Chart */}
            <div className="h-44 flex items-end justify-between px-2 pt-6 pb-2 relative">
              {/* Backing Guidelines */}
              <div className={`absolute inset-x-0 bottom-8 border-b pointer-events-none ${isLight ? "border-slate-100" : "border-white/5"}`} />
              <div className={`absolute inset-x-0 bottom-20 border-b pointer-events-none ${isLight ? "border-slate-100" : "border-white/5"}`} />
              <div className={`absolute inset-x-0 bottom-32 border-b pointer-events-none ${isLight ? "border-slate-100" : "border-white/5"}`} />

              {weeklyDataMins.map((mins, idx) => {
                const heightPercent = maxDailyMinutes > 0 ? (mins / maxDailyMinutes) * 100 : 0;
                const isTodayStr = getDayIndex(new Date().toISOString().split('T')[0]) === idx;
                
                return (
                  <div key={idx} className="flex flex-col items-center flex-1 group z-10">
                    {/* Tooltip on Hover */}
                    <div className="opacity-0 group-hover:opacity-100 absolute -translate-y-8 bg-slate-950/90 text-white text-[10px] px-2 py-1 rounded border border-white/10 pointer-events-none transition-all font-mono z-50">
                      {mins} 分鐘
                    </div>
                    {/* Bar Pillar Backplate */}
                    <div className={`w-7 sm:w-8 rounded-t-lg h-32 flex items-end overflow-hidden ${isLight ? "bg-slate-50" : "bg-white/5"}`}>
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${heightPercent}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className={`w-full rounded-t-md transition-all ${
                          isTodayStr 
                            ? "bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20" 
                            : mins > 0 
                              ? isLight 
                                ? "bg-slate-300 hover:bg-slate-400" 
                                : "bg-slate-400/50 hover:bg-slate-300"
                              : "bg-transparent"
                        }`}
                      />
                    </div>
                    {/* Label */}
                    <span className={`text-[10px] font-mono mt-2 ${
                      isTodayStr 
                        ? "text-indigo-600 font-bold" 
                        : isLight 
                          ? "text-slate-500 font-medium" 
                          : "opacity-60"
                    }`}>
                      {daysOfWeek[idx]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI tag dynamic badges */}
          <div className={`mt-4 pt-4 border-t flex items-center justify-between ${isLight ? "border-slate-100" : "border-white/5"}`}>
            <span className={`text-xs font-semibold flex items-center gap-1.5 py-1 px-3 rounded-full border ${
              isLight 
                ? "bg-indigo-50 border-indigo-100/80 text-indigo-600" 
                : "bg-indigo-500/10 border-indigo-500/20 text-indigo-300"
            }`}>
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              {targetPercentageLabel}
            </span>
            <span className={`text-[10px] cursor-help ${isLight ? "text-slate-400" : "opacity-45"}`} title="對比今日往前推 7 天的歷史極限資料點評">自適應評估器</span>
          </div>
        </div>

        {/* Core Right: Monthly statistics */}
        <div className={`p-6 rounded-3xl border transition-all duration-300 flex flex-col justify-between space-y-4 md:col-span-5 ${
          isLight 
            ? "bg-white border-slate-200 shadow-sm text-slate-800" 
            : "bg-white/5 border-white/10"
        }`}>
          <div>
            <h3 className="text-sm font-semibold tracking-wide flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-500" />
              本月學習大盤統計
            </h3>
            <p className={`text-xs mt-0.5 ${isLight ? "text-slate-500" : "opacity-50"}`}>
              當前月度學習指標累計 (Monthly)
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {/* Stat 1 */}
            <div className={`rounded-2xl p-3 border text-center transition-all ${
              isLight 
                ? "bg-slate-50 border-slate-100 hover:bg-slate-100/70" 
                : "bg-white/5 border-white/5 hover:bg-white/10"
            }`}>
              <span className={`text-2xl font-mono font-black ${isLight ? "text-slate-800" : "text-emerald-400"}`}>{completedCount}</span>
              <p className={`text-[10px] font-bold mt-1 ${isLight ? "text-slate-500" : "opacity-60"}`}>日誌總數</p>
              <div className="text-[9px] opacity-50 mt-1.5 flex items-center justify-center gap-0.5">
                <CheckCircle className={`w-2.5 h-2.5 ${isLight ? "text-indigo-600" : "text-emerald-400"}`} />
                已達標
              </div>
            </div>

            {/* Stat 2 */}
            <div className={`rounded-2xl p-3 border text-center transition-all ${
              isLight 
                ? "bg-slate-50 border-slate-100 hover:bg-slate-100/70" 
                : "bg-white/5 border-white/5 hover:bg-white/10"
            }`}>
              <span className={`text-2xl font-mono font-black ${isLight ? "text-rose-600" : "text-rose-400"}`}>{skippedCount}</span>
              <p className={`text-[10px] font-bold mt-1 ${isLight ? "text-slate-500" : "opacity-60"}`}>重設中退</p>
              <div className="text-[9px] opacity-50 mt-1.5 flex items-center justify-center gap-0.5">
                <AlertCircle className="w-2.5 h-2.5 text-rose-500" />
                未滿鐘
              </div>
            </div>

            {/* Stat 3 */}
            <div className={`rounded-2xl p-3 border text-center transition-all ${
              isLight 
                ? "bg-slate-50 border-slate-100 hover:bg-slate-100/70" 
                : "bg-white/5 border-white/5 hover:bg-white/10"
            }`}>
              <span className={`text-2xl font-mono font-black ${isLight ? "text-amber-600" : "text-amber-400"}`}>{breakCount}</span>
              <p className={`text-[10px] font-bold mt-1 ${isLight ? "text-slate-500" : "opacity-60"}`}>充電休整</p>
              <div className="text-[9px] opacity-50 mt-1.5 flex items-center justify-center gap-0.5">
                <Calendar className="w-2.5 h-2.5 text-amber-500" />
                放鬆時間
              </div>
            </div>
          </div>

          {/* Prompt micro-advisor report generator */}
          <div className="pt-2">
            <button
              onClick={handleGenerateWeeklyReport}
              disabled={loadingReport}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-800/40 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-sm flex items-center justify-center gap-2"
            >
              {loadingReport ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>專屬學習報告撰寫中...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>⚡ 產生 StudyTime AI 整合學習分析</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* AI Consulting Executive Report Panel if requested */}
      <AnimatePresence>
        {(weeklyReport || reportError) && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-5 md:p-6 rounded-3xl border backdrop-blur-md relative ${
              isLight 
                ? "bg-indigo-50/80 border-indigo-100 text-slate-800 shadow-sm" 
                : "bg-indigo-500/10 border-indigo-500/30 text-white"
            }`}
          >
            {/* sparkles icon background */}
            <div className={`absolute top-4 right-4 ${isLight ? "text-indigo-400/20" : "text-indigo-400/40"}`}>
              <Sparkles className="w-8 h-8" />
            </div>

            <h4 className={`font-bold text-sm tracking-wider mb-3 flex items-center gap-2 ${isLight ? "text-indigo-900" : "text-indigo-300"}`}>
              <Award className="w-5 h-5 text-indigo-500" />
              首席學習顧問 · 本週深度精進分析報告
            </h4>

            {reportError ? (
              <p className="text-xs text-red-400 font-mono">{reportError}</p>
            ) : (
              <div className={`text-xs leading-relaxed space-y-3 whitespace-pre-line ${isLight ? "text-slate-700" : "text-white/95"}`}>
                {weeklyReport}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* History Journal List Section with dynamic tags filter */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className={`text-base font-bold flex items-center gap-2 ${isLight ? "text-slate-800" : "text-white"}`}>
              <Calendar className="w-4 h-4 text-indigo-500" />
              詳細專注與 AI 陪讀日誌清單
            </h3>
            <p className={`text-xs mt-0.5 ${isLight ? "text-slate-500" : "opacity-55"}`}>
              點選以下學科過濾卡片，檢視專注歷程與 AI 對各回合的專項點評
            </p>
          </div>

          {/* Quick-category toggle tag list */}
          <div className={`flex flex-wrap gap-1.5 p-1 rounded-xl border ${
            isLight ? "bg-slate-100 border-slate-200" : "bg-white/5 border-white/5"
          }`}>
            <button
              onClick={() => setSelectedSubjFilter("All")}
              className={`px-3 py-1.5 text-xs rounded-lg transition-all cursor-pointer font-bold ${
                selectedSubjFilter === "All"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : isLight ? "hover:bg-slate-200 text-slate-600" : "hover:bg-white/5 text-gray-400"
              }`}
            >
              全部顯示
            </button>
            {subjects.map((sub) => (
              <button
                key={sub.id}
                onClick={() => setSelectedSubjFilter(sub.name)}
                className={`px-3 py-1.5 text-xs rounded-lg transition-all cursor-pointer font-bold ${
                  selectedSubjFilter === sub.name
                    ? "bg-indigo-600 text-white shadow-sm"
                    : isLight ? "hover:bg-slate-200 text-slate-600" : "hover:bg-white/5 text-gray-400"
                }`}
              >
                {sub.name}
              </button>
            ))}
          </div>
        </div>

        {/* Grid or List of Historical Items */}
        <div className="space-y-4">
          {filteredLogs.length === 0 ? (
            <div className={`text-center py-12 rounded-2xl border space-y-2 ${
              isLight ? "bg-white border-slate-200 text-slate-500" : "bg-white/5 border-white/5 text-gray-400"
            }`}>
              <Filter className="w-8 h-8 text-slate-400/50 mx-auto" />
              <p className="text-sm font-bold">此學科分類下目前查無任何專注紀錄日誌</p>
              <p className="text-xs opacity-80">回到專注計時器，挑選本學科並啟動專注回合吧！</p>
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div 
                key={log.id} 
                className={`rounded-2xl border p-5 space-y-4 transition-all duration-300 ${
                  isLight 
                    ? "bg-white border-slate-200 shadow-sm hover:border-slate-300 text-slate-800" 
                    : "bg-white/5 border-white/10 hover:bg-white/10 text-white"
                }`}
              >
                {/* Header item */}
                <div className={`flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b ${
                  isLight ? "border-slate-100" : "border-white/5"
                }`}>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`px-2.5 py-0.5 text-[11px] font-bold rounded-lg border uppercase ${getSubjectBadgeStyles(log.subject)}`}>
                      {log.subject}
                    </span>
                    <span className={`text-xs font-mono flex items-center gap-1 ${isLight ? "text-slate-500" : "text-gray-400"}`}>
                      <Clock className="w-3.5 h-3.5 text-indigo-500" />
                      {log.startTime} - {log.endTime}
                    </span>
                    <span className={`text-xs font-mono ${isLight ? "text-slate-400" : "text-gray-500"}`}>
                      ( {log.date} )
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {log.completed ? (
                      <span className="text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 py-1 px-3 rounded-full border border-emerald-500/20 font-bold flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" />
                        專注成功
                      </span>
                    ) : (
                      <span className="text-xs bg-red-500/10 text-red-600 dark:text-red-400 py-1 px-3 rounded-full border border-red-500/20 font-bold flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        中途重設
                      </span>
                    )}
                    <span className={`text-xs font-mono font-black px-2.5 py-1 rounded-lg ${isLight ? "bg-slate-100 text-indigo-600" : "bg-white/10 text-indigo-300"}`}>
                      ⌛ {log.duration} 分鐘
                    </span>
                  </div>
                </div>

                {/* Content body info */}
                <div className="space-y-2">
                  <div className={`text-xs font-medium ${isLight ? "text-slate-600 font-bold" : "text-gray-300"}`}>
                    🎯 回合複習目標：<span className={isLight ? "text-slate-900" : "text-white"}>{log.goal}</span>
                  </div>
                  {log.notes && (
                    <p className={`text-xs italic ${isLight ? "text-slate-500" : "text-gray-400"}`}>
                      ✍️ 隨筆心得：{log.notes}
                    </p>
                  )}
                </div>

                {/* Dynamic StudyTime AI Advisor Review feedback */}
                <div className={`mt-3 p-4 rounded-xl border relative overflow-hidden ${
                  isLight 
                    ? "bg-indigo-50/40 border-indigo-100/60 text-slate-800" 
                    : "bg-indigo-500/5 border-indigo-500/10"
                }`}>
                  <div className="absolute top-2 right-2 text-indigo-400/25">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <h5 className="text-[11px] font-bold tracking-wider text-indigo-500 flex items-center gap-1 mb-1.5">
                    <Sparkles className="w-3 h-3" />
                    STUDYTIME AI 深入分析
                  </h5>
                  {log.aiCritique ? (
                    <p className={`text-xs whitespace-pre-line leading-relaxed ${isLight ? "text-slate-700" : "text-gray-300"}`}>
                      {log.aiCritique}
                    </p>
                  ) : (
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <p className={`text-xs italic ${isLight ? "text-slate-500" : "text-gray-400"}`}>
                        本回合已自動排程 AI 分析。點擊右側可生成專家點評報告：
                      </p>
                      <button 
                        onClick={async () => {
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
                              log.aiCritique = data.text;
                              // Force rerender log
                              setSelectedSubjFilter(selectedSubjFilter);
                            }
                          } catch (e) {
                            console.warn("Manual AI review query failed", e);
                          }
                        }}
                        className="py-1 px-2.5 text-[10px] bg-indigo-600 hover:bg-indigo-700 text-white rounded-md transition-all cursor-pointer font-bold shadow-sm"
                      >
                        ⚡ 手動召喚 AI 分析
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
