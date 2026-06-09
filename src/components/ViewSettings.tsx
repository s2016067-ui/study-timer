import React from "react";
import { 
  User, Mail, Calendar, Sliders, ToggleLeft, ToggleRight, 
  Volume2, VolumeX, Sparkles, Paintbrush, Flame, Trash2, 
  Plus, Minus, ShieldAlert
} from "lucide-react";
import { AppSettings, AppTheme } from "../types";

interface ViewSettingsProps {
  settings: AppSettings;
  onChangeSettings: (settings: AppSettings) => void;
  onClearLogs: () => void;
}

export default function ViewSettings({
  settings,
  onChangeSettings,
  onClearLogs
}: ViewSettingsProps) {

  // Handle textual changes
  const handleUpdateSetting = (key: keyof AppSettings, value: any) => {
    onChangeSettings({
      ...settings,
      [key]: value
    });
  };

  // Precise Increment / Decrement helper
  const adjustDuration = (key: "defaultFocusDuration" | "defaultBreakDuration", isInc: boolean) => {
    const minVal = key === "defaultFocusDuration" ? 5 : 1;
    const maxVal = key === "defaultFocusDuration" ? 120 : 60;
    const current = settings[key];
    const step = key === "defaultFocusDuration" ? 5 : 1;

    let newVal = isInc ? current + step : current - step;
    if (newVal < minVal) newVal = minVal;
    if (newVal > maxVal) newVal = maxVal;

    handleUpdateSetting(key, newVal);
  };

  const handleEraseData = () => {
    const isConfirmed = confirm("⚠️ 警告：這將會永久清除您本地端儲存的所有專注次數、AI 深入點評與歷史日誌紀錄！此操作無法復原。確認執行？");
    if (isConfirmed) {
      const doubleConfirm = confirm("您真的確定嗎？清除後圖表將會歸零。");
      if (doubleConfirm) {
        onClearLogs();
        alert("專注學習資料庫已全面歸零重置。");
      }
    }
  };

  const isLight = settings.theme === "light";
  const isAurora = settings.theme === "aurora";

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* 1. Personal Profile Card */}
      <section className={`p-6 rounded-3xl border relative overflow-hidden transition-all duration-300 ${
        isLight 
          ? "bg-white border-slate-200 shadow-sm text-slate-800" 
          : "bg-white/5 border-white/10 text-white"
      }`}>
        {/* Glow styling */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full filter blur-xl pointer-events-none"></div>

        <div className="flex flex-col sm:flex-row items-center gap-5">
          {/* Avatar frame */}
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-500 to-indigo-750 flex items-center justify-center text-white text-3xl font-black font-mono shadow-md relative group shrink-0">
            {settings.profileName.slice(0, 2).toUpperCase()}
            <span className="absolute -bottom-1.5 -right-1.5 bg-indigo-600 text-white border-2 border-slate-550 text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full tracking-wider shadow-sm">
              PRO
            </span>
          </div>

          <div className="text-center sm:text-left space-y-2 w-full">
            <div>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h3 className={`text-base font-bold ${isLight ? "text-slate-800" : "text-white"}`}>個人基礎設定</h3>
                <span className="text-[10px] font-mono font-bold bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 py-0.5 px-2.5 rounded-full border border-indigo-500/10 uppercase tracking-widest">
                  {settings.profileTier}
                </span>
              </div>
              <p className={`text-xs mt-0.5 ${isLight ? "text-slate-500" : "opacity-65"}`}>
                自訂您的學習偏好設定與專屬助理型態
              </p>
            </div>

            {/* Editing inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 w-full">
              <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs ${
                isLight 
                  ? "bg-slate-50 border-slate-200 text-slate-800" 
                  : "bg-white/5 border-white/5 text-slate-300"
              }`}>
                <User className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span className={`text-[10px] opacity-70 select-none ${isLight ? "text-slate-500" : "text-gray-400"}`}>學員姓名:</span>
                <input
                  type="text"
                  value={settings.profileName}
                  onChange={(e) => handleUpdateSetting("profileName", e.target.value)}
                  className={`bg-transparent outline-none font-bold w-full ${isLight ? "text-slate-800" : "text-white"}`}
                />
              </div>

              <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs ${
                isLight 
                  ? "bg-slate-50 border-slate-200 text-slate-800" 
                  : "bg-white/5 border-white/5 text-slate-300"
              }`}>
                <Mail className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span className={`text-[10px] opacity-70 select-none ${isLight ? "text-slate-500" : "text-gray-400"}`}>聯絡信箱:</span>
                <input
                  type="email"
                  value={settings.profileEmail}
                  onChange={(e) => handleUpdateSetting("profileEmail", e.target.value)}
                  className={`bg-transparent outline-none font-bold w-full ${isLight ? "text-slate-800" : "text-white"}`}
                />
              </div>

              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] opacity-70 ${isLight ? "text-slate-500" : "text-gray-400"}`}>
                <Calendar className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span>註冊日期：{settings.registeredDate}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Timer Duration Regulators */}
      <section className={`p-6 rounded-3xl border transition-all duration-300 space-y-5 ${
        isLight 
          ? "bg-white border-slate-200 shadow-sm text-slate-800" 
          : "bg-white/5 border-white/10 text-white"
      }`}>
        <div className={`flex items-center gap-2 border-b pb-3 ${isLight ? "border-slate-100" : "border-white/5"}`}>
          <Sliders className={`w-4 h-4 ${isLight ? "text-indigo-650" : "text-indigo-400"}`} />
          <h4 className={`text-xs font-bold uppercase tracking-widest ${isLight ? "text-indigo-600" : "text-indigo-300"}`}>學習與休息時長自訂</h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Regulator Focus duration */}
          <div className={`space-y-3 p-4 rounded-2xl border ${
            isLight ? "bg-slate-50/70 border-slate-100" : "bg-white/5 border-white/5"
          }`}>
            <div className="flex justify-between items-center">
              <div>
                <span className={`text-xs font-bold block ${isLight ? "text-slate-800" : "text-white"}`}>預設專注學習時長</span>
                <span className={`text-[10px] block ${isLight ? "text-slate-550" : "opacity-50"}`}>每次自動代入的專注時間 (5-120分鐘)</span>
              </div>
              <span className={`text-lg font-mono font-black ${isLight ? "text-indigo-600" : "text-indigo-400"}`}>
                {settings.defaultFocusDuration}m
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => adjustDuration("defaultFocusDuration", false)}
                className={`p-2 rounded-xl border cursor-pointer shadow-sm ${
                  isLight 
                    ? "bg-white hover:bg-slate-100 border-slate-200 text-slate-700" 
                    : "bg-white/5 hover:bg-white/10 border-white/10 text-white"
                }`}
              >
                <Minus className="w-4 h-4" />
              </button>
              
              <input
                type="range"
                min="5"
                max="120"
                step="5"
                value={settings.defaultFocusDuration}
                onChange={(e) => handleUpdateSetting("defaultFocusDuration", parseInt(e.target.value))}
                className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-indigo-600 bg-indigo-100 dark:bg-white/10"
              />

              <button
                onClick={() => adjustDuration("defaultFocusDuration", true)}
                className={`p-2 rounded-xl border cursor-pointer shadow-sm ${
                  isLight 
                    ? "bg-white hover:bg-slate-100 border-slate-200 text-slate-700" 
                    : "bg-white/5 hover:bg-white/10 border-white/10 text-white"
                }`}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Regulator break duration */}
          <div className={`space-y-3 p-4 rounded-2xl border ${
            isLight ? "bg-slate-50/70 border-slate-100" : "bg-white/5 border-white/5"
          }`}>
            <div className="flex justify-between items-center">
              <div>
                <span className={`text-xs font-bold block ${isLight ? "text-slate-800" : "text-white"}`}>預設休閒休息時長</span>
                <span className={`text-[10px] block ${isLight ? "text-slate-550" : "opacity-50"}`}>預設放鬆歇腳時段 (1-60分鐘)</span>
              </div>
              <span className={`text-lg font-mono font-black ${isLight ? "text-emerald-600" : "text-emerald-400"}`}>
                {settings.defaultBreakDuration}m
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => adjustDuration("defaultBreakDuration", false)}
                className={`p-2 rounded-xl border cursor-pointer shadow-sm ${
                  isLight 
                    ? "bg-white hover:bg-slate-100 border-slate-200 text-slate-700" 
                    : "bg-white/5 hover:bg-white/10 border-white/10 text-white"
                }`}
              >
                <Minus className="w-4 h-4" />
              </button>

              <input
                type="range"
                min="1"
                max="60"
                step="1"
                value={settings.defaultBreakDuration}
                onChange={(e) => handleUpdateSetting("defaultBreakDuration", parseInt(e.target.value))}
                className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-emerald-500 bg-emerald-100 dark:bg-white/10"
              />

              <button
                onClick={() => adjustDuration("defaultBreakDuration", true)}
                className={`p-2 rounded-xl border cursor-pointer shadow-sm ${
                  isLight 
                    ? "bg-white hover:bg-slate-100 border-slate-200 text-slate-700" 
                    : "bg-white/5 hover:bg-white/10 border-white/10 text-white"
                }`}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Automation Modules Switches */}
      <section className={`p-6 rounded-3xl border transition-all duration-300 space-y-4 ${
        isLight 
          ? "bg-white border-slate-200 shadow-sm text-slate-800" 
          : "bg-white/5 border-white/10 text-white"
      }`}>
        <div className={`flex items-center gap-2 border-b pb-3 ${isLight ? "border-slate-100" : "border-white/5"}`}>
          <Paintbrush className={`w-4 h-4 ${isLight ? "text-indigo-650" : "text-indigo-400"}`} />
          <h4 className={`text-xs font-bold uppercase tracking-widest ${isLight ? "text-indigo-600" : "text-indigo-300"}`}>智慧自動化與音效機制</h4>
        </div>

        <div className={`divide-y space-y-4 ${isLight ? "divide-slate-100" : "divide-white/5"}`}>
          
          {/* Switch 1: Auto Next Round */}
          <div className="flex justify-between items-center pt-2">
            <div>
              <span className={`text-xs font-bold block ${isLight ? "text-slate-800" : "text-white"}`}>自動接續放鬆回合 (Auto Next Round)</span>
              <span className={`text-[10px] block ${isLight ? "text-slate-500" : "opacity-55"}`}>當專注計時倒數結束後，立即轉換並開啟下一休息時段</span>
            </div>
            <button
              onClick={() => handleUpdateSetting("autoNextRound", !settings.autoNextRound)}
              className="text-indigo-500 hover:text-indigo-600 transition-all cursor-pointer"
            >
              {settings.autoNextRound ? (
                <ToggleRight className="w-10 h-10" />
              ) : (
                <ToggleLeft className={`w-10 h-10 opacity-40 ${isLight ? "text-slate-350" : "text-gray-500"}`} />
              )}
            </button>
          </div>

          {/* Switch 2: Sound notifications */}
          <div className="flex justify-between items-center pt-4">
            <div>
              <span className={`text-xs font-bold block ${isLight ? "text-slate-800" : "text-white"}`}>倒數結束音效鐘聲 (Zen sound chime)</span>
              <span className={`text-[10px] block ${isLight ? "text-slate-500" : "opacity-55"}`}>歸零時釋放禪意和弦音階提示音效</span>
            </div>
            <button
              onClick={() => handleUpdateSetting("soundEnabled", !settings.soundEnabled)}
              className="text-indigo-500 hover:text-indigo-600 transition-all cursor-pointer"
            >
              {settings.soundEnabled ? (
                <Volume2 className="w-10 h-10 text-indigo-500" />
              ) : (
                <VolumeX className={`w-10 h-10 opacity-40 ${isLight ? "text-slate-350" : "text-gray-500"}`} />
              )}
            </button>
          </div>

          {/* Switch 3: AI instantaneous reviews */}
          <div className="flex justify-between items-center pt-4">
            <div>
              <span className={`text-xs font-bold block ${isLight ? "text-slate-800" : "text-white"}`}>AI 指導師自动生成點評 (Auto AI Review)</span>
              <span className={`text-[10px] block ${isLight ? "text-slate-500" : "opacity-55"}`}>開啟後每次完成回合，自動由 AI 在學習數據頁撰寫深度點評分析</span>
            </div>
            <button
              onClick={() => handleUpdateSetting("aiReviewEnabled", !settings.aiReviewEnabled)}
              className="text-indigo-500 hover:text-indigo-600 transition-all cursor-pointer"
            >
              {settings.aiReviewEnabled ? (
                <ToggleRight className="w-10 h-10 text-indigo-500" />
              ) : (
                <ToggleLeft className={`w-10 h-10 opacity-40 ${isLight ? "text-slate-350" : "text-gray-500"}`} />
              )}
            </button>
          </div>

        </div>
      </section>

      {/* 4. Ambient Visual skins selection */}
      <section className={`p-6 rounded-3xl border transition-all duration-300 space-y-4 ${
        isLight 
          ? "bg-white border-slate-200 shadow-sm text-slate-800" 
          : "bg-white/5 border-white/10 text-white"
      }`}>
        <div className={`flex items-center gap-2 border-b pb-3 ${isLight ? "border-slate-100" : "border-white/5"}`}>
          <Paintbrush className={`w-4 h-4 ${isLight ? "text-indigo-650" : "text-indigo-400"}`} />
          <h4 className={`text-xs font-bold uppercase tracking-widest ${isLight ? "text-indigo-600" : "text-indigo-300"}`}>專心環境學習氛圍切換</h4>
        </div>

        <p className={`text-[10px] leading-relaxed ${isLight ? "text-slate-500" : "opacity-65"}`}>
          一鍵切換精緻配置，沉浸式享受專注時間：
        </p>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Skin 1: Deep night sky (dark default) */}
          <button
            onClick={() => handleUpdateSetting("theme", "dark" as AppTheme)}
            className={`p-4 rounded-2xl text-left border relative transition-all cursor-pointer ${
              settings.theme === "dark"
                ? "bg-slate-950 border-indigo-600 shadow-sm text-white ring-2 ring-indigo-500/20"
                : isLight 
                  ? "bg-slate-100/70 hover:bg-slate-200/50 border-slate-200 text-slate-700" 
                  : "bg-slate-900/40 border-white/5 hover:border-white/15 text-slate-300"
            }`}
          >
            <div className={`font-bold text-xs ${settings.theme === "dark" || !isLight ? "text-white" : "text-slate-800"}`}>🌌 深邃星空 (Midnight)</div>
            <span className="text-[9px] opacity-60 block mt-1">浩瀚夜空背景、靛藍呼吸控制環，沈穩專注。</span>
            {settings.theme === "dark" && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-indigo-500"></span>
            )}
          </button>

          {/* Skin 2: Clean daylight (light option) */}
          <button
            onClick={() => handleUpdateSetting("theme", "light" as AppTheme)}
            className={`p-4 rounded-2xl text-left border relative transition-all cursor-pointer ${
              settings.theme === "light"
                ? "bg-white border-indigo-600 shadow-md text-slate-900 ring-2 ring-indigo-500/10"
                : "bg-slate-800/10 border-white/5 hover:border-white/15 text-slate-300"
            }`}
          >
            <div className={`font-bold text-xs ${settings.theme === "light" ? "text-indigo-650" : "text-slate-300"}`}>☀️ 簡約白晝 (Paper)</div>
            <span className="text-[9px] opacity-60 block mt-1">極簡雅緻 off-white 卡片配上深色高對比字體，優雅明晰。</span>
            {settings.theme === "light" && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-indigo-500"></span>
            )}
          </button>

          {/* Skin 3: Aurora Green (forest option) */}
          <button
            onClick={() => handleUpdateSetting("theme", "aurora" as AppTheme)}
            className={`p-4 rounded-2xl text-left border relative transition-all cursor-pointer ${
              settings.theme === "aurora"
                ? "bg-[#042016] border-emerald-500 shadow-sm text-emerald-100 ring-2 ring-emerald-500/20"
                : isLight 
                  ? "bg-slate-100/70 hover:bg-slate-200/50 border-slate-200 text-slate-700" 
                  : "bg-slate-900/40 border-white/5 hover:border-white/15 text-slate-300"
            }`}
          >
            <div className={`font-bold text-xs ${settings.theme === "aurora" || !isLight ? "text-emerald-100" : "text-slate-800"}`}>🌲 森林極光 (Boreal)</div>
            <span className="text-[9px] opacity-60 block mt-1">北歐翠綠針葉林大自然、薄荷極光倒數環，提神解壓。</span>
            {settings.theme === "aurora" && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-emerald-500"></span>
            )}
          </button>
        </div>
      </section>

      {/* 5. Danger Purge zone */}
      <section className={`p-6 rounded-3xl border transition-all duration-300 space-y-4 ${
        isLight 
          ? "bg-rose-50/50 border-rose-100 shadow-sm text-slate-800" 
          : "bg-red-950/10 border-red-500/20 text-white"
      }`}>
        <div className="flex items-center gap-2 pb-1">
          <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-red-500" />
          <h4 className={`text-xs font-extrabold uppercase tracking-widest ${isLight ? "text-rose-700" : "text-red-400"}`}>資料管理危險區</h4>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className={`text-xs font-bold block ${isLight ? "text-slate-800 font-bold" : "text-white"}`}>抹除所有歷史專注數據</span>
            <span className={`text-[10px] block mt-0.5 ${isLight ? "text-slate-600" : "opacity-50"}`}>清除本地庫內所有的主觀學習日誌紀錄、AI 點評，此操作不可還原。</span>
          </div>

          <button
            onClick={handleEraseData}
            className="py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white border border-rose-500/30 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm"
          >
            <Trash2 className="w-4 h-4 inline-block mr-1.5 align-text-bottom" />
            抹除資料並歸零
          </button>
        </div>
      </section>
    </div>
  );
}
