/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, CheckCircle, Save, Info, Settings, Shield } from 'lucide-react';
import { UserProfile } from '../types';

interface UserProfileFormProps {
  profile: UserProfile;
  onSaveProfile: (profile: UserProfile) => Promise<void>;
}

const AGE_GROUPS = ["Under 18", "18-24", "25-34", "35-49", "50-64", "65+"];

const GOAL_OPTIONS = [
  "Reduce daily transportation emissions",
  "Transition closer to vegetarian options",
  "Minimize residential plug loads",
  "Decrease fast-fashion wardrobe consumption",
  "Opt in to local community farming partnerships",
  "Reduce single-use plastic and packaging buy-in"
];

const TRANSIT_HABITS = [
  "Drive gasoline/fossil car daily",
  "Take public trains / electric subways frequently",
  "Walk, skateboard, or bike to close targets",
  "Leverage hybrid or electric vehicles",
  "Organize carpools or shared rides occasionally"
];

const DIET_HABITS = [
  "Consuming mixed poultry and red meats",
  "High emphasis on red meats (beef, lamb, pork)",
  "Vegetarian focusing on cheese and seasonal produce",
  "Vegan / strictly plant-based",
  "Buying locally sourced, farm-direct ingredients"
];

export default function UserProfileForm({
  profile,
  onSaveProfile
}: UserProfileFormProps) {
  
  // Local React states
  const [ageGroup, setAgeGroup] = useState(profile.ageGroup);
  const [occupation, setOccupation] = useState(profile.occupation);
  const [locationType, setLocationType] = useState(profile.locationType);
  const [budgetLevel, setBudgetLevel] = useState(profile.budgetLevel);
  const [baselineTarget, setBaselineTarget] = useState(profile.baselineTarget);
  
  const [selectedGoals, setSelectedGoals] = useState<string[]>(profile.sustainabilityGoals);
  const [selectedTransit, setSelectedTransit] = useState<string[]>(profile.transportationHabits);
  const [selectedFood, setSelectedFood] = useState<string[]>(profile.foodPreferences);
  
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Toggle checks helpers
  const handleCheckGoals = (val: string) => {
    setSelectedGoals(prev => 
      prev.includes(val) ? prev.filter(g => g !== val) : [...prev, val]
    );
  };

  const handleCheckTransit = (val: string) => {
    setSelectedTransit(prev => 
      prev.includes(val) ? prev.filter(t => t !== val) : [...prev, val]
    );
  };

  const handleCheckFood = (val: string) => {
    setSelectedFood(prev => 
      prev.includes(val) ? prev.filter(f => f !== val) : [...prev, val]
    );
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      await onSaveProfile({
        ageGroup,
        occupation,
        locationType,
        budgetLevel,
        sustainabilityGoals: selectedGoals,
        transportationHabits: selectedTransit,
        foodPreferences: selectedFood,
        baselineTarget
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000); // clear banner
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Title */}
      <div>
        <h2 className="text-3xl font-serif text-stone-800 font-bold">Sustainability Profile Settings</h2>
        <p className="text-sm text-stone-500 mt-1">
          Customize your lifestyle metrics. Our calculations and AI coaching algorithms optimize recommendations based on your parameters.
        </p>
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-6">
        
        {saveSuccess && (
          <div className="p-4 bg-emerald-100 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span>Success: Profiles and carbon thresholds synchronized with the server database database.</span>
          </div>
        )}

        {/* SECTION 1: TWO COLUMN FORM METRICS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main profile forms (2 cols) */}
          <div className="lg:col-span-2 bg-[#FAF9F5] border border-[#E9E5DB] rounded-2xl p-6 shadow-sm space-y-6">
            <div className="flex items-center gap-2 border-b border-[#ECE8DE] pb-3 mb-2">
              <User className="w-5 h-5 text-stone-600" />
              <h3 className="text-md font-serif font-bold text-stone-800">Biography & Habitat</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              <div>
                <label className="text-xs uppercase tracking-wider font-mono font-bold text-stone-500 block mb-1">
                  Age Segment Group
                </label>
                <select 
                  id="profile-age-select"
                  value={ageGroup}
                  onChange={(e) => setAgeGroup(e.target.value)}
                  className="w-full bg-[#FAF9F5] border border-[#E9E5DB] p-3 rounded-xl text-xs font-semibold text-stone-800 focus:outline-none focus:border-stone-600"
                >
                  {AGE_GROUPS.map(ag => (
                    <option key={ag} value={ag}>{ag}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs uppercase tracking-wider font-mono font-bold text-stone-500 block mb-1">
                  Occupation / Role
                </label>
                <input 
                  id="profile-occupation-input"
                  type="text"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  placeholder="e.g. Architect, Consultant, Student, Teacher..."
                  className="w-full bg-[#FAF9F5] border border-[#E9E5DB] px-3.5 py-2.5 rounded-xl text-xs font-semibold text-stone-800 focus:outline-none focus:border-stone-600 focus:ring-0"
                />
              </div>

              <div>
                <label className="text-xs uppercase tracking-wider font-mono font-bold text-stone-500 block mb-1">
                  Habitat Location Density
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {(['urban', 'suburban', 'rural'] as const).map((type) => (
                    <button
                      key={type}
                      id={`profile-location-btn-${type}`}
                      type="button"
                      onClick={() => setLocationType(type)}
                      className={`py-2 px-3 rounded-xl text-[11px] font-semibold tracking-wider capitalize border transition-all ${
                        locationType === type 
                          ? 'bg-stone-900 border-stone-800 text-white shadow-sm' 
                          : 'border-[#E9E5DB] text-stone-600 hover:bg-stone-100'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs uppercase tracking-wider font-mono font-bold text-stone-500 block mb-1">
                  Budget Capacity level
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {(['modest', 'moderate', 'premium'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      id={`profile-budget-btn-${lvl}`}
                      type="button"
                      onClick={() => setBudgetLevel(lvl)}
                      className={`py-2 px-3 rounded-xl text-[11px] font-semibold tracking-wider capitalize border transition-all ${
                        budgetLevel === lvl 
                          ? 'bg-stone-900 border-stone-800 text-white shadow-sm' 
                          : 'border-[#E9E5DB] text-stone-600 hover:bg-stone-100'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Daily Carbon limit benchmark adjustments */}
            <div className="border-t border-[#ECE8DE] pt-5 mt-4">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                <div>
                  <label className="text-xs uppercase tracking-wider font-mono font-bold text-stone-500 block mb-1">
                    Daily Carbon Allocation Gauge Threshold (kg CO₂e)
                  </label>
                  <p className="text-[10px] text-stone-500 pr-4">
                    Global averages sit at ~20kg per person daily. Setting targeted caps prompts coach optimization to push for deeper sustainable conservation.
                  </p>
                </div>
                <div className="flex items-center gap-2.5 self-end sm:self-auto flex-shrink-0">
                  <input 
                    id="profile-target-input"
                    type="number"
                    min={1}
                    max={60}
                    step={0.5}
                    value={baselineTarget}
                    onChange={(e) => setBaselineTarget(Number(e.target.value) || 15)}
                    className="w-24 font-mono font-bold text-center bg-[#FAF9F5] border border-[#E9E5DB] py-2 px-3 rounded-xl text-stone-800 focus:outline-none focus:border-stone-600"
                  />
                  <span className="text-xs font-bold text-stone-400 font-mono">kg / day</span>
                </div>
              </div>
            </div>

          </div>


          {/* Information sidebar panels (1 col) */}
          <div className="bg-[#FAF9F5] border border-[#E9E5DB] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3 text-stone-700">
                <Settings className="w-5 h-5" />
                <h3 className="text-md font-serif font-bold">Why Profile variables matter</h3>
              </div>
              <p className="text-xs text-stone-500 leading-relaxed space-y-2">
                Your biography tells the AI Agent context boundaries. Urban software associates benefit from transit modifications, while Modest budgeting users are trained to avoid expensive solar integrations and instead focus on zero-cost behavioral reductions.
              </p>
              
              <div className="mt-4 p-3 bg-stone-100 border border-stone-200 rounded-xl space-y-1.5 flex items-start gap-2.5">
                <Shield className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                <div className="text-[10px] text-stone-600 leading-normal">
                  <strong>Sandbox Local Privacy Guard:</strong> All biographical data is securely archived in your isolated local server container database filesystem (`database.json`) and never shared globally.
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-[#ECE8DE]">
              <button 
                id="profile-save-btn"
                type="submit"
                disabled={isSaving}
                className="w-full bg-stone-900 border border-stone-800 hover:bg-stone-800 text-white font-semibold text-xs py-3 rounded-xl transition shadow-sm flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                {isSaving ? "Saving Profiles..." : "Save Settings thresholds"}
              </button>
            </div>
          </div>

        </div>

        {/* SECTION 2: GOALS AND COMMUTING PREFERENCES CHECKBOXES */}
        <div className="bg-[#FAF9F5] border border-[#E9E5DB] rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex items-center gap-2 border-b border-[#ECE8DE] pb-3">
            <Info className="w-5 h-5 text-stone-600" />
            <h3 className="text-md font-serif font-bold text-stone-800">Carbon Goals & Daily Routines</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Goals multiselect */}
            <div>
              <h5 className="text-xs uppercase tracking-wider font-mono font-bold text-stone-500 mb-3 block">My Sustainability Goals</h5>
              <div className="space-y-2.5">
                {GOAL_OPTIONS.map((goal) => {
                  const checked = selectedGoals.includes(goal);
                  return (
                    <label 
                      key={goal} 
                      className={`flex items-start gap-2.5 p-2.5 border rounded-xl cursor-pointer text-xs transition transition-colors ${
                        checked ? 'bg-stone-100 border-stone-400 font-semibold text-stone-800' : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300'
                      }`}
                    >
                      <input 
                        type="checkbox" 
                        checked={checked}
                        onChange={() => handleCheckGoals(goal)}
                        className="mt-0.5 pointer-events-none hidden" 
                      />
                      <span className="w-4.5 h-4.5 rounded border border-stone-300 flex-shrink-0 flex items-center justify-center text-[10px] bg-white text-stone-800 font-bold">
                        {checked ? "✓" : ""}
                      </span>
                      <span>{goal}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Commuting modes select */}
            <div>
              <h5 className="text-xs uppercase tracking-wider font-mono font-bold text-stone-500 mb-3 block">Daily Transportation habits</h5>
              <div className="space-y-2.5">
                {TRANSIT_HABITS.map((habit) => {
                  const checked = selectedTransit.includes(habit);
                  return (
                    <label 
                      key={habit} 
                      className={`flex items-start gap-2.5 p-2.5 border rounded-xl cursor-pointer text-xs transition transition-colors ${
                        checked ? 'bg-stone-100 border-stone-400 font-semibold text-stone-800' : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300'
                      }`}
                    >
                      <input 
                        type="checkbox" 
                        checked={checked}
                        onChange={() => handleCheckTransit(habit)}
                        className="mt-0.5 pointer-events-none hidden" 
                      />
                      <span className="w-4.5 h-4.5 rounded border border-stone-300 flex-shrink-0 flex items-center justify-center text-[10px] bg-white text-stone-800 font-bold">
                        {checked ? "✓" : ""}
                      </span>
                      <span>{habit}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Food Habits select */}
            <div>
              <h5 className="text-xs uppercase tracking-wider font-mono font-bold text-stone-500 mb-3 block">Food preferences & Diet habits</h5>
              <div className="space-y-2.5">
                {DIET_HABITS.map((diet) => {
                  const checked = selectedFood.includes(diet);
                  return (
                    <label 
                      key={diet} 
                      className={`flex items-start gap-2.5 p-2.5 border rounded-xl cursor-pointer text-xs transition transition-colors ${
                        checked ? 'bg-stone-100 border-stone-400 font-semibold text-[#2C2A26]' : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300'
                      }`}
                    >
                      <input 
                        type="checkbox" 
                        checked={checked}
                        onChange={() => handleCheckFood(diet)}
                        className="mt-0.5 pointer-events-none hidden" 
                      />
                      <span className="w-4.5 h-4.5 rounded border border-stone-300 flex-shrink-0 flex items-center justify-center text-[10px] bg-white text-stone-800 font-bold">
                        {checked ? "✓" : ""}
                      </span>
                      <span>{diet}</span>
                    </label>
                  );
                })}
              </div>
            </div>

          </div>
        </div>

      </form>
    </div>
  );
}
