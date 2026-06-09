/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  Sparkles, 
  UserCircle2, 
  Award, 
  Leaf, 
  HelpCircle,
  Menu,
  X
} from 'lucide-react';

import DashboardHome from './components/DashboardHome';
import ActivityTracker from './components/ActivityTracker';
import SustainabilityCoach from './components/SustainabilityCoach';
import UserProfileForm from './components/UserProfileForm';
import GamificationCenter from './components/GamificationCenter';

import { 
  UserProfile, 
  ActivityLog, 
  WeeklySustainabilityPlan, 
  EcoScore, 
  ChatMessage, 
  ViewType 
} from './types';

export default function App() {
  const [view, setView] = useState<ViewType>('dashboard');
  
  // Microservice Synchronized State
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [ecoScore, setEcoScore] = useState<EcoScore | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [weeklyPlan, setWeeklyPlan] = useState<WeeklySustainabilityPlan | null>(null);
  
  // Loading & Action feedback states
  const [isLoadingMain, setIsLoadingMain] = useState(true);
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [planGenerationError, setPlanGenerationError] = useState<string | null>(null);
  const [isLoadingChallenge, setIsLoadingChallenge] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Synchronize entire filesystem state database from backend API on startup
  const fetchAllData = async () => {
    try {
      const [profileRes, logsRes, planRes, chatRes] = await Promise.all([
        fetch("/api/user/profile"),
        fetch("/api/activity/logs"),
        fetch("/api/coach/plan"),
        fetch("/api/coach/chat")
      ]);

      if (profileRes.ok && logsRes.ok && planRes.ok && chatRes.ok) {
        const { profile: p, ecoScore: e } = await profileRes.json();
        const l = await logsRes.json();
        const { plan: pl } = await planRes.json();
        const ch = await chatRes.json();

        setProfile(p);
        setEcoScore(e);
        setLogs(l);
        setWeeklyPlan(pl);
        setChatHistory(ch);
      }
    } catch (err) {
      console.error("Critical loading database sync block:", err);
    } finally {
      setIsLoadingMain(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // API Client Callbacks

  // 1. Add log entries
  const handleAddLog = async (logData: {
    category: any;
    value: number;
    subType: string;
    date: string;
    notes: string;
  }) => {
    try {
      const res = await fetch("/api/activity/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(logData)
      });
      if (res.ok) {
        const data = await res.json();
        // Immediately insert and synchronise
        setLogs(prev => [...prev, data.log]);
        setEcoScore(data.ecoScore);
        
        // Re-evaluate challenges and achievements
        fetchAllData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 2. Delete logs
  const handleDeleteLog = async (id: string) => {
    try {
      const res = await fetch(`/api/activity/log/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        setLogs(prev => prev.filter(log => log.id !== id));
        // Refresh scoring parameters
        fetchAllData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 3. Complete ecological challenge
  const handleCompleteChallenge = async (challengeId: string) => {
    setIsLoadingChallenge(challengeId);
    try {
      const res = await fetch("/api/challenges/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challengeId })
      });
      if (res.ok) {
        const data = await res.json();
        setEcoScore(data.ecoScore);
        fetchAllData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingChallenge(null);
    }
  };

  // 4. Save biography settings
  const handleSaveProfile = async (updatedProfile: UserProfile) => {
    try {
      const res = await fetch("/api/user/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedProfile)
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data.profile);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 5. Complete objectives checklist items on weekly plan
  const handleToggleObjective = async (objectiveId: string, completed: boolean) => {
    try {
      const res = await fetch("/api/coach/complete-objective", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ objectiveId, completed })
      });
      if (res.ok) {
        const data = await res.json();
        setWeeklyPlan(data.plan);
        setEcoScore(data.ecoScore);
        fetchAllData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 6. Regenerate customized sustainability plan with Gemini neural models
  const handleGeneratePlan = async () => {
    setIsGeneratingPlan(true);
    setPlanGenerationError(null);
    try {
      const res = await fetch("/api/coach/generate-plan", {
        method: "POST"
      });
      const data = await res.json();
      if (data.error) {
        // Handle Missing API Key gracefully (mock error message display is customized)
        setPlanGenerationError(data.message || "Failed generating plan details.");
        if (data.plan) setWeeklyPlan(data.plan);
      } else if (res.ok) {
        setWeeklyPlan(data.plan);
      }
    } catch (err) {
      setPlanGenerationError("Network timeout. Please check your system endpoints.");
      console.error(err);
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  // 7. Conversational coach interaction messaging
  const handleSendMessage = async (message: string) => {
    setIsSendingChat(true);
    try {
      const res = await fetch("/api/coach/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message })
      });
      if (res.ok) {
        const data = await res.json();
        setChatHistory(data.chatHistory);
        if (data.ecoScore) setEcoScore(data.ecoScore);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSendingChat(false);
    }
  };

  // 8. Sandbox hard diagnostic reset clears variables
  const handleResetDemo = async () => {
    if (!window.confirm("Complete Sandbox Reset? This will revert all parameters, custom levels, streaks, and tracking ledgers back to seeded hackathon default values for demonstration.")) return;
    setIsResetting(true);
    try {
      const res = await fetch("/api/user/reset", { method: "POST" });
      if (res.ok) {
        await fetchAllData();
        setView('dashboard');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsResetting(false);
    }
  };

  if (isLoadingMain || !profile || !ecoScore) {
    return (
      <div className="min-h-screen bg-[#F5F2EB] flex flex-col items-center justify-center space-y-4">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 border-4 border-stone-200 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-stone-800 border-t-transparent rounded-full animate-spin"></div>
        </div>
        <p className="text-xs font-mono font-bold text-stone-550 italic tracking-widest uppercase animate-pulse">
          EcoMind AI • Calibrating database indexes...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-[#2C2A26] flex flex-col font-sans">
      
      {/* HEADER NAV */}
      <header className="sticky top-0 bg-[#F5F2EB]/90 backdrop-blur-md border-b border-[#E9E5DB] z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          
          {/* Logo brand */}
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-stone-900 text-white rounded-xl shadow-xs">
              <Leaf className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-xl font-serif font-bold text-stone-800 tracking-tight leading-none">EcoMind AI</h1>
              <span className="text-[10px] font-mono tracking-widest text-stone-400 uppercase leading-none mt-1 block">Sustainability Suite</span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex gap-1.5 p-1 bg-stone-100 rounded-xl">
            <button
               id="nav-tab-dashboard"
               onClick={() => setView('dashboard')}
               className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
                 view === 'dashboard' 
                   ? 'bg-stone-900 text-white shadow-sm' 
                   : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
               }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </button>

            <button
               id="nav-tab-logging"
               onClick={() => setView('logging')}
               className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
                 view === 'logging' 
                   ? 'bg-stone-900 text-white shadow-sm' 
                   : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
               }`}
            >
              <PlusCircle className="w-4 h-4" />
              <span>Log Activity</span>
            </button>

            <button
               id="nav-tab-coach"
               onClick={() => setView('coach')}
               className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
                 view === 'coach' 
                   ? 'bg-stone-900 text-white shadow-sm' 
                   : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
               }`}
            >
              <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>AI Coaching</span>
            </button>

            <button
               id="nav-tab-awards"
               onClick={() => setView('awards')}
               className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
                 view === 'awards' 
                   ? 'bg-stone-900 text-white shadow-sm' 
                   : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
               }`}
            >
              <Award className="w-4 h-4" />
              <span>Rewards & Medals</span>
            </button>

            <button
               id="nav-tab-profile"
               onClick={() => setView('profile')}
               className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
                 view === 'profile' 
                   ? 'bg-stone-900 text-white shadow-sm' 
                   : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
               }`}
            >
              <UserCircle2 className="w-4 h-4" />
              <span>User Profile</span>
            </button>
          </nav>

          {/* Points indicator badge */}
          <div className="flex items-center gap-1.5">
            <div className="bg-amber-100 border border-amber-200 text-amber-800 rounded-xl px-3 py-1.5 text-xs font-bold font-mono">
              ★ {ecoScore.points} pts
            </div>

            {/* Mobile menu toggle */}
            <button 
              id="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-stone-700 bg-stone-100 border border-[#E9E5DB] rounded-xl hover:bg-stone-200 transition"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>

        {/* Mobile Navigation expand banner */}
        {mobileMenuOpen && (
          <nav className="md:hidden mt-4 pt-4 border-t border-[#E9E5DB] flex flex-col gap-2">
            <button
              id="mobile-nav-dashboard"
              onClick={() => { setView('dashboard'); setMobileMenuOpen(false); }}
              className={`flex items-center gap-2 p-3 rounded-xl text-xs font-bold text-left transition-colors ${
                view === 'dashboard' ? 'bg-stone-900 text-white' : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </button>
            <button
              id="mobile-nav-logging"
              onClick={() => { setView('logging'); setMobileMenuOpen(false); }}
              className={`flex items-center gap-2 p-3 rounded-xl text-xs font-bold text-left transition-colors ${
                view === 'logging' ? 'bg-stone-900 text-white' : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              Log Activity
            </button>
            <button
              id="mobile-nav-coach"
              onClick={() => { setView('coach'); setMobileMenuOpen(false); }}
              className={`flex items-center gap-2 p-3 rounded-xl text-xs font-bold text-left transition-colors ${
                view === 'coach' ? 'bg-stone-900 text-white' : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500" />
              AI Coaching
            </button>
            <button
              id="mobile-nav-awards"
              onClick={() => { setView('awards'); setMobileMenuOpen(false); }}
              className={`flex items-center gap-2 p-3 rounded-xl text-xs font-bold text-left transition-colors ${
                view === 'awards' ? 'bg-stone-900 text-white' : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              <Award className="w-4 h-4" />
              Rewards & Medals
            </button>
            <button
              id="mobile-nav-profile"
              onClick={() => { setView('profile'); setMobileMenuOpen(false); }}
              className={`flex items-center gap-2 p-3 rounded-xl text-xs font-bold text-left transition-colors ${
                view === 'profile' ? 'bg-stone-900 text-white' : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              <UserCircle2 className="w-4 h-4" />
              User Profile
            </button>
          </nav>
        )}
      </header>

      {/* CORE WORKSPACE ENTRY CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        {view === 'dashboard' && (
          <DashboardHome 
            logs={logs}
            profile={profile}
            ecoScore={ecoScore}
            onNavigate={(target) => setView(target)}
            onDeleteLog={handleDeleteLog}
            onResetDemo={handleResetDemo}
            isResetting={isResetting}
          />
        )}

        {view === 'logging' && (
          <ActivityTracker 
            logs={logs}
            onAddLog={handleAddLog}
            onDeleteLog={handleDeleteLog}
          />
        )}

        {view === 'coach' && (
          <SustainabilityCoach 
            chatHistory={chatHistory}
            weeklyPlan={weeklyPlan}
            ecoScore={ecoScore}
            onSendMessage={handleSendMessage}
            onGeneratePlan={handleGeneratePlan}
            onToggleObjective={handleToggleObjective}
            isGeneratingPlan={isGeneratingPlan}
            isSendingChat={isSendingChat}
            planGenerationError={planGenerationError}
          />
        )}

        {view === 'profile' && (
          <UserProfileForm 
            profile={profile}
            onSaveProfile={handleSaveProfile}
          />
        )}

        {view === 'awards' && (
          <GamificationCenter 
            ecoScore={ecoScore}
            onCompleteChallenge={handleCompleteChallenge}
            isLoadingChallenge={isLoadingChallenge}
          />
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-stone-900 text-stone-300 mt-20 border-t border-stone-800 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
          <div>
            <div className="flex items-center justify-center md:justify-start gap-2 text-white">
              <Leaf className="w-5 h-5 text-emerald-400" />
              <span className="font-serif font-bold text-lg">EcoMind AI</span>
            </div>
            <p className="text-xs text-stone-500 mt-1 font-medium select-none">
              Built with precision by Elite Hackathon Engineers & Earth Scientists.
            </p>
          </div>
          
          <div className="flex flex-col md:flex-row items-center gap-6 text-xs font-mono">
            <span>Platform Target Local Time: <strong className="text-white">2026-06-09</strong></span>
            <span>Server Ingress Node: <strong className="text-white">Port 3000 (Cloud Run Box)</strong></span>
          </div>

          <div className="text-[10px] text-stone-500 leading-relaxed max-w-sm">
            EcoMind AI combines EPA carbon models, real-time tracking, and adaptive Gemini generative forecasting to deliver action plans. Save resources, build habits, and unlock environmental status.
          </div>
        </div>
      </footer>

    </div>
  );
}
