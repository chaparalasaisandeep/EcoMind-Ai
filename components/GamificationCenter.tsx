/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { 
  Zap, 
  Leaf, 
  Sparkles, 
  CheckCircle, 
  Crown, 
  Lock, 
  HelpCircle, 
  Flame, 
  Trophy 
} from 'lucide-react';
import { Challenge, Achievement, EcoScore } from '../types';

interface GamificationCenterProps {
  ecoScore: EcoScore;
  onCompleteChallenge: (id: string) => Promise<void>;
  isLoadingChallenge: string | null;
}

// Map database icon strings directly to our styled Lucide React components safely
const BADGE_ICONS: Record<string, any> = {
  Leaf: Leaf,
  Zap: Zap,
  Sparkles: Sparkles,
  CheckCircle: CheckCircle,
  Crown: Crown
};

export default function GamificationCenter({
  ecoScore,
  onCompleteChallenge,
  isLoadingChallenge
}: GamificationCenterProps) {
  
  // Calculate Level Progression Meter (300 points per level)
  const levelProgress = useMemo(() => {
    const totalPts = ecoScore.points;
    const currentLvl = ecoScore.level;
    const basePtsForCurrentLvl = (currentLvl - 1) * 300;
    const relativePts = totalPts - basePtsForCurrentLvl;
    const nextLvlThreshold = 300;
    const percent = Math.min(Math.round((relativePts / nextLvlThreshold) * 100), 100);
    const ptsRemaining = Math.max(0, nextLvlThreshold - relativePts);

    return {
      relativePts,
      nextLvlThreshold,
      percent,
      ptsRemaining
    };
  }, [ecoScore]);

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Title */}
      <div>
        <h2 className="text-3xl font-serif text-stone-800 font-bold">Eco Rewards & Gamification</h2>
        <p className="text-sm text-stone-500 mt-1">
          Perform weekly eco-challenges, keep logging streaks, and unlock environmental medals.
        </p>
      </div>

      {/* METRIC JUMBOTRONS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Tier Indicator card */}
        <div id="awards-tier-card" className="bg-[#FAF9F5] border border-[#E9E5DB] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <p className="text-xs uppercase font-semibold text-stone-500 tracking-widest font-mono">Current Ranking</p>
          <div className="flex items-center gap-3 mt-4">
            <div className="p-3 bg-stone-900 border border-stone-800 text-[#FAF9F5] rounded-2xl">
              <Trophy className="w-8 h-8 text-amber-400" />
            </div>
            <div>
              <h3 className="text-2xl font-serif font-bold text-stone-800 leading-tight">Tier {ecoScore.level}</h3>
              <p className="text-xs text-stone-500 font-medium">Adept Carbon Cutter</p>
            </div>
          </div>
          <div className="mt-6 border-t border-[#ECE8DE] pt-4 font-mono text-[11px] text-stone-600 flex justify-between">
            <span>Level Base:</span>
            <span className="font-bold">{(ecoScore.level - 1) * 300} points reached</span>
          </div>
        </div>

        {/* Level Thermometer Meter Progress */}
        <div id="awards-level-progress-card" className="bg-[#FAF9F5] border border-[#E9E5DB] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-xs uppercase font-semibold text-stone-500 tracking-widest font-mono">Level Progression</p>
            <h4 className="text-xl font-serif font-bold text-stone-800 mt-2">{ecoScore.points} <span className="text-xs font-mono text-stone-400 font-normal">total points</span></h4>
          </div>
          
          <div className="mt-4">
            <div className="w-full bg-stone-200 h-2.5 rounded-full overflow-hidden">
              <div 
                className="h-full rounded-full bg-amber-500 transition-all duration-500" 
                style={{ width: `${levelProgress.percent}%` }}
              />
            </div>
            <div className="flex justify-between items-center text-[10px] font-mono text-stone-500 mt-2">
              <span>{levelProgress.percent}% to Tier {ecoScore.level + 1}</span>
              <span className="font-bold text-stone-700">{levelProgress.ptsRemaining} pts to unlock</span>
            </div>
          </div>
        </div>

        {/* Hot Streaks card */}
        <div id="awards-streak-card" className="bg-stone-950 text-stone-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <p className="text-xs uppercase font-semibold text-stone-400 tracking-widest font-mono">Log Streaks</p>
          <div className="flex items-center gap-3 mt-4">
            <div className="p-3 bg-stone-800 text-coral rounded-2xl text-red-400 animate-bounce">
              <Flame className="w-8 h-8 fill-red-500 text-red-500" />
            </div>
            <div>
              <h3 className="text-2xl font-serif font-bold leading-tight">{ecoScore.streak} Daily Runs</h3>
              <p className="text-xs text-stone-400">Keep recording footprint logs!</p>
            </div>
          </div>
          <div className="mt-6 border-t border-stone-800 pt-4 font-mono text-[11px] text-stone-400 flex justify-between">
            <span>Last Active:</span>
            <span className="font-bold text-[#FAF9F5]">{ecoScore.lastActiveDate || "—"}</span>
          </div>
        </div>

      </div>


      {/* SECTION B: DYNAMIC WEEKLY CHALLENGES (INTERACTIVE ACTION BOXES) */}
      <div id="weekly-challenges-container" className="bg-[#FAF9F5] border border-[#E9E5DB] rounded-2xl p-6 shadow-sm">
        <div className="mb-4">
          <h3 className="text-lg font-serif font-bold text-stone-800">Weekly Sustainability Action Challenges</h3>
          <p className="text-xs text-stone-500 select-none">Log behavioral transformations below to score points and increase rankings!</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ecoScore.challenges.map((chal) => {
            const isLoading = isLoadingChallenge === chal.id;
            
            return (
              <div 
                key={chal.id} 
                className={`p-4 border rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-4 transition-all ${
                  chal.completed 
                    ? 'bg-stone-100/80 border-stone-200 text-stone-550' 
                    : 'bg-white border-stone-200/90 shadow-sm hover:border-stone-300'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-stone-100 text-stone-600 font-mono text-[9px] rounded-md font-bold uppercase">
                      {chal.category === 'electricity' ? 'energy' : chal.category}
                    </span>
                    {chal.completed && (
                      <span className="text-[9px] font-mono font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                        Completely accomplished
                      </span>
                    )}
                  </div>
                  <h4 className={`text-sm font-bold mt-1 text-stone-800 ${chal.completed ? 'line-through text-stone-400' : ''}`}>
                    {chal.title}
                  </h4>
                  <p className="text-xs text-stone-500 mt-1 leading-normal pr-4">{chal.description}</p>
                </div>

                <div className="flex-shrink-0">
                  {chal.completed ? (
                    <div className="text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2 text-xs font-bold text-center">
                      +{chal.points} pts
                    </div>
                  ) : (
                    <button
                      id={`complete-challenge-btn-${chal.id}`}
                      onClick={() => onCompleteChallenge(chal.id)}
                      disabled={isLoading}
                      className="w-full sm:w-auto text-white bg-stone-900 border border-stone-800 hover:bg-stone-800 font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-1.5"
                    >
                      {isLoading ? (
                        <span className="w-3.5 h-3.5 border-2 border-stone-400 border-t-white rounded-full animate-spin"></span>
                      ) : (
                        <span>Earn {chal.points} pts</span>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>


      {/* SECTION C: REAL-TIME BADGE ACHIEVEMENTS GALLERY (LOCK STATEMENTS) */}
      <div id="badges-gallery-container" className="bg-[#FAF9F5] border border-[#E9E5DB] rounded-2xl p-6 shadow-sm">
        <div className="mb-6">
          <h3 className="text-lg font-serif font-bold text-stone-800">Carbon Milestones & Badges</h3>
          <p className="text-xs text-stone-500">Milestone awards unlocked automatically by maintaining streaks and logging activities.</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
          {ecoScore.achievements.map((ach) => {
            const TargetIcon = BADGE_ICONS[ach.icon] || HelpCircle;
            
            return (
              <div 
                key={ach.id} 
                id={`badge-card-${ach.id}`}
                className={`p-5 rounded-2xl border text-center flex flex-col items-center justify-between min-h-[180px] transition-all duration-150 ${
                  ach.unlocked 
                    ? 'bg-white border-stone-200 shadow-sm' 
                    : 'bg-stone-50 border-stone-100 text-stone-450 opacity-60'
                }`}
              >
                {/* Visual Circle */}
                <div className={`w-12 h-12 rounded-full flex items-center justify-center relative ${
                  ach.unlocked 
                    ? 'bg-amber-100 text-amber-700 border border-amber-200' 
                    : 'bg-stone-200 text-stone-400 border border-stone-300'
                }`}>
                  <TargetIcon className="w-5.5 h-5.5" />
                  {!ach.unlocked && (
                    <div className="absolute -bottom-1.5 -right-1.5 p-1 bg-stone-100 text-stone-500 rounded-full border border-stone-300 shadow-xs">
                      <Lock className="w-3 h-3" />
                    </div>
                  )}
                </div>

                <div className="mt-4">
                  <h4 className={`text-xs font-bold ${ach.unlocked ? 'text-[#2C2A26]' : 'text-stone-450'}`}>
                    {ach.title}
                  </h4>
                  <p className="text-[10px] text-stone-500 leading-normal mt-1 block px-1 truncate-3-lines leading-snug">
                    {ach.description}
                  </p>
                </div>

                <div className="mt-4 w-full border-t border-stone-100 pt-3">
                  <p className="text-[9px] font-mono italic font-bold">
                    {ach.unlocked ? (
                      <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">Unlocked: {ach.unlockedAt}</span>
                    ) : (
                      <span className="text-stone-400">Status: Locked</span>
                    )}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
