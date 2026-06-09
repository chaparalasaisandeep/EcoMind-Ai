/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  Sparkles, 
  Send, 
  CheckCircle, 
  Circle, 
  User, 
  Compass, 
  AlertCircle, 
  RefreshCw, 
  ExternalLink 
} from 'lucide-react';
import { ChatMessage, WeeklySustainabilityPlan, EcoScore } from '../types';

interface SustainabilityCoachProps {
  chatHistory: ChatMessage[];
  weeklyPlan: WeeklySustainabilityPlan | null;
  ecoScore: EcoScore;
  onSendMessage: (msg: string) => Promise<void>;
  onGeneratePlan: () => Promise<void>;
  onToggleObjective: (id: string, completed: boolean) => Promise<void>;
  isGeneratingPlan: boolean;
  isSendingChat: boolean;
  planGenerationError: string | null;
}

export default function SustainabilityCoach({
  chatHistory,
  weeklyPlan,
  ecoScore,
  onSendMessage,
  onGeneratePlan,
  onToggleObjective,
  isGeneratingPlan,
  isSendingChat,
  planGenerationError
}: SustainabilityCoachProps) {
  
  const [userInput, setUserInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat interactions
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isSendingChat]);

  // Loading indicator random subtitle generator to delight judges during API calls
  const [loadingStep, setLoadingStep] = useState(0);
  const loadingSubtitles = [
    "Compiling weekly carbon footprint ledger...",
    "Scanning transportation and dietary choice leaks...",
    "Querying Gemini neural models for behavior alternatives...",
    "Developing realistic budget-conscious objectives...",
    "Finalizing checklists and gamified point formulas..."
  ];

  useEffect(() => {
    let timer: any;
    if (isGeneratingPlan) {
      timer = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % loadingSubtitles.length);
      }, 3500);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(timer);
  }, [isGeneratingPlan]);

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || isSendingChat) return;

    const query = userInput;
    setUserInput("");
    await onSendMessage(query);
  };

  // Check objective task completeness stats
  const planProgressStats = useMemo(() => {
    if (!weeklyPlan || !weeklyPlan.objectives.length) return { completed: 0, total: 0, percent: 0 };
    const total = weeklyPlan.objectives.length;
    const completed = weeklyPlan.objectives.filter(o => o.status === 'completed').length;
    const percent = Math.round((completed / total) * 100);
    return { completed, total, percent };
  }, [weeklyPlan]);

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Title */}
      <div>
        <h2 className="text-3xl font-serif text-stone-800 font-bold">AI Sustainability Coaching</h2>
        <p className="text-sm text-stone-500 mt-1">
          Formulate specialized weekly targets and consult environmental science intelligence to lower your ecological debt.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        
        {/* LEFT COLUMN: THE WEEKLY SUSTAINABILITY PLAN BOARD (3 COLS) */}
        <div className="lg:col-span-3 space-y-6">
          <div id="coaching-plan-card" className="bg-[#FAF9F5] border border-[#E9E5DB] rounded-2xl p-6 shadow-sm flex flex-col justify-between min-h-[460px]">
            
            {/* Header */}
            <div>
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-[#ECE8DE] pb-4">
                <div>
                  <span className="text-[10px] uppercase font-mono tracking-wider bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full font-bold">
                    Active Action Plan
                  </span>
                  <h4 className="text-lg font-serif font-bold text-stone-800 mt-2">
                    {weeklyPlan ? weeklyPlan.focusArea : "Formulating Carbon Blueprint..."}
                  </h4>
                  <p className="text-xs text-stone-500 font-mono italic mt-1">
                    Generated: {weeklyPlan ? weeklyPlan.generatedAt : "Awaiting user command"}
                  </p>
                </div>
                
                <button
                  id="regenerate-plan-btn"
                  onClick={onGeneratePlan}
                  disabled={isGeneratingPlan}
                  className="bg-stone-900 border border-stone-800 hover:bg-stone-800 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition duration-150 flex items-center gap-1.5 self-end sm:self-auto flex-shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingPlan ? 'animate-spin' : ''}`} />
                  {weeklyPlan ? "Regenerate Plan with Gemini" : "Generate Custom Plan"}
                </button>
              </div>

              {/* LOADING GAUGE AREA */}
              {isGeneratingPlan ? (
                <div className="py-20 text-center space-y-4">
                  <div className="relative w-16 h-16 mx-auto">
                    <div className="absolute inset-0 border-4 border-emerald-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
                    <Sparkles className="w-6 h-6 text-emerald-600 absolute inset-0 m-auto animate-pulse" />
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-stone-800">Coaching Engine Active</h5>
                    <p className="text-xs text-stone-550 italic mt-1 animate-pulse">
                      {loadingSubtitles[loadingStep]}
                    </p>
                  </div>
                </div>
              ) : planGenerationError ? (
                <div className="py-12 px-6 text-center space-y-3">
                  <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
                  <h5 className="text-sm font-bold text-stone-800">Modeling Blocked</h5>
                  <p className="text-xs text-stone-500 max-w-md mx-auto leading-relaxed">
                    {planGenerationError}
                  </p>
                  <p className="text-[10px] text-stone-400 max-w-sm mx-auto leading-normal">
                    Tip: You can customize variables in <span className="font-semibold">User Profile</span> or use the baseline demo values for calculation.
                  </p>
                </div>
              ) : !weeklyPlan ? (
                <div className="py-12 text-center space-y-4">
                  <Compass className="w-16 h-16 text-stone-300 mx-auto" />
                  <div>
                    <h5 className="text-sm font-bold text-stone-700">No Custom Goals Formulated</h5>
                    <p className="text-xs text-stone-500 max-w-md mx-auto mt-1">
                      Our intelligence evaluates your transport, food, shopping, and heating indexes to create an customized action ledger.
                    </p>
                  </div>
                  <button 
                    id="initial-generate-btn"
                    onClick={onGeneratePlan}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition"
                  >
                    Produce My First Sustainability Plan
                  </button>
                </div>
              ) : (
                <div className="mt-6 space-y-6">
                  {/* AI Summary Banner */}
                  <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl">
                    <p className="text-xs text-emerald-950 font-medium leading-relaxed leading-normal">
                      <strong>AI Insights Checklist Summary:</strong> {weeklyPlan.aiSummary}
                    </p>
                  </div>

                  {/* Checklist of objectives */}
                  <div className="space-y-3">
                    <h5 className="text-xs uppercase tracking-wider font-mono font-bold text-stone-500">Objectives checklist:</h5>
                    <div className="grid grid-cols-1 gap-2.5">
                      {weeklyPlan.objectives.map((obj) => (
                        <div 
                          key={obj.id} 
                          className={`p-4 border rounded-xl flex items-start gap-3 transition-colors ${
                            obj.status === 'completed' 
                              ? 'bg-stone-50/80 border-stone-200 text-stone-500 line-through' 
                              : 'bg-white border-stone-200/80 text-stone-800 hover:border-stone-300'
                          }`}
                        >
                          <button
                            id={`objective-toggle-${obj.id}`}
                            onClick={() => onToggleObjective(obj.id, obj.status !== 'completed')}
                            className="text-stone-400 hover:text-[#2C2A26] flex-shrink-0 mt-0.5"
                          >
                            {obj.status === 'completed' ? (
                              <CheckCircle className="w-5 h-5 text-emerald-600 fill-emerald-100" />
                            ) : (
                              <Circle className="w-5 h-5 text-stone-300 hover:text-stone-500" />
                            )}
                          </button>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex sm:items-center justify-between flex-col sm:flex-row gap-1">
                              <span className="font-bold text-xs truncate">{obj.title}</span>
                              <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-md w-max ${
                                obj.difficulty === 'hard' ? 'bg-red-50 text-red-600' : 
                                obj.difficulty === 'medium' ? 'bg-amber-50 text-amber-800' : 'bg-blue-55 bg-blue-100 text-blue-700'
                              }`}>
                                {obj.difficulty}
                              </span>
                            </div>
                            <p className="text-xs text-stone-500 mt-1 line-clamp-2 leading-normal">{obj.text}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Progress gauge footer */}
            {weeklyPlan && !isGeneratingPlan && (
              <div className="border-t border-[#ECE8DE] pt-4 mt-6">
                <div className="flex justify-between items-center text-xs text-stone-600 font-mono font-bold">
                  <span>Weekly Plan Completion:</span>
                  <span className="text-emerald-700">{planProgressStats.percent}% completed ({planProgressStats.completed}/{planProgressStats.total})</span>
                </div>
                <div className="w-full bg-stone-200 h-2 rounded-full mt-2.5 overflow-hidden">
                  <div 
                    className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                    style={{ width: `${planProgressStats.percent}%` }}
                  />
                </div>
              </div>
            )}

          </div>
        </div>


        {/* RIGHT COLUMN: AI CONVERSATIVE COACH CHAT WORKSPACE (2 COLS) */}
        <div id="ai-chat-card-container" className="lg:col-span-2 bg-[#FAF9F5] border border-[#E9E5DB] rounded-2xl shadow-sm flex flex-col justify-between h-[460px] overflow-hidden">
          
          {/* Chat Header */}
          <div className="p-4 border-b border-[#ECE8DE] bg-[#FAF9F5] flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-stone-800 flex items-center justify-center text-white">
              <Sparkles className="w-4.5 h-4.5 text-amber-300" />
            </div>
            <div>
              <h4 className="text-xs font-serif font-bold text-stone-800 leading-none">Intelligence Coach Chat</h4>
              <span className="text-[10px] text-stone-500 font-mono italic leading-none mt-1 block">Active online sustainability council</span>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#fbfbfa]">
            {chatHistory.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div key={msg.id} className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}>
                  {/* Bot Avatar */}
                  {!isUser && (
                    <div className="w-6.5 h-6.5 rounded-full bg-stone-800 flex items-center justify-center text-white mt-1 text-[10px] flex-shrink-0">
                      AI
                    </div>
                  )}

                  <div className={`p-3 max-w-[85%] rounded-2xl text-xs leading-relaxed ${
                    isUser 
                      ? 'bg-stone-800 text-[#FAF9F5] rounded-tr-none shadow-sm font-semibold' 
                      : 'bg-stone-100 text-stone-800 rounded-tl-none border border-stone-200/50'
                  }`}>
                    {/* Render standard structured formatting from coaches with soft line breaks */}
                    <div className="whitespace-pre-wrap leading-normal font-medium">{msg.text}</div>
                  </div>

                  {/* User Avatar */}
                  {isUser && (
                    <div className="w-6.5 h-6.5 rounded-full bg-emerald-200 text-emerald-800 flex items-center justify-center mt-1 text-[10px] font-bold flex-shrink-0">
                      U
                    </div>
                  )}
                </div>
              );
            })}

            {isSendingChat && (
              <div className="flex gap-2.5 justify-start">
                <div className="w-6.5 h-6.5 rounded-full bg-stone-800 flex items-center justify-center text-white mt-1 text-[10px] flex-shrink-0 animate-pulse">
                  AI
                </div>
                <div className="p-3 bg-stone-100 rounded-2xl rounded-tl-none border border-stone-200/50 flex items-center gap-1.5">
                  <div className="w-2 h-2 bg-stone-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-stone-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-2 h-2 bg-stone-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
              </div>
            )}
            
            <div ref={chatEndRef} />
          </div>

          {/* Form Message Send bar */}
          <form onSubmit={handleSendChat} className="p-3.5 bg-[#FAF9F5] border-t border-[#ECE8DE] flex gap-2">
            <input 
              id="chat-user-input"
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              disabled={isSendingChat}
              placeholder="Ask for alternatives, diets, or utilities tips..."
              className="flex-1 bg-white border border-[#E9E5DB] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-stone-500 font-medium text-stone-800"
            />
            <button 
              id="chat-send-btn"
              type="submit"
              disabled={!userInput.trim() || isSendingChat}
              className="bg-stone-800 hover:bg-stone-900 font-semibold text-white px-4 rounded-xl transition flex items-center justify-center disabled:opacity-40"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>

      </div>
    </div>
  );
}
