/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Car, 
  Lightbulb, 
  ShoppingBag, 
  UtensilsCrossed, 
  Compass, 
  Plus, 
  History, 
  Trash2, 
  HelpCircle, 
  Calendar, 
  Sparkles, 
  Info 
} from 'lucide-react';
import { ActivityLog, ActivityCategory } from '../types';

interface ActivityTrackerProps {
  logs: ActivityLog[];
  onAddLog: (logData: {
    category: ActivityCategory;
    value: number;
    subType: string;
    date: string;
    notes: string;
  }) => Promise<void>;
  onDeleteLog: (id: string) => void;
}

// Config definitions with emission factors
const SUBTYPE_OPTIONS: Record<ActivityCategory, { name: string; factor: number; description: string }[]> = {
  transportation: [
    { name: "Gasoline Car", factor: 0.20, description: "Standard average internal combustion gasoline sedan." },
    { name: "Diesel Car", factor: 0.18, description: "Diesel direct injection vehicle model." },
    { name: "Hybrid Car", factor: 0.11, description: "Gasoline hybrid combining regenerative braking offsets." },
    { name: "Electric Car", factor: 0.05, description: "Fully electric car charged primarily via typical grid power." },
    { name: "Public Transit", factor: 0.04, description: "Electric passenger light rails, commuter subways, and hybrid city buses." },
    { name: "Flight (Short-haul)", factor: 0.16, description: "< 1500km regional aircraft passenger flights." },
    { name: "Flight (Long-haul)", factor: 0.13, description: "> 1500km widebody transcontinental passenger flights." },
    { name: "Walk / Bicycle", factor: 0.00, description: "Completely carbon-emission free active human transit." }
  ],
  electricity: [
    { name: "Standard Grid Power", factor: 0.45, description: "Average local utility supply grid dependent on thermal coal/gas mixtures." },
    { name: "Clean Solar / Wind", factor: 0.04, description: "Renewable energy source backed by photovoltaic or turbine units." },
    { name: "Natural Gas Heating", factor: 0.18, description: "Residential water heating or room climate control utilizing gas lines." },
    { name: "Heating Oil / Coal", factor: 0.26, description: "High carbon thermal residential combustion heating." }
  ],
  food: [
    { name: "High Red Meat Diet", factor: 3.4, description: "Standard meal featuring heavy portions of beef, cured meat, lamb, or pork." },
    { name: "Moderate Meat Diet", factor: 2.2, description: "Light poultry, pork, dairy, and mixed farm produce." },
    { name: "Vegetarian Diet", factor: 1.1, description: "Dairy, eggs, legumes, and produce with zero meat ingredients." },
    { name: "Vegan / Plant-Based", factor: 0.6, description: "Completely dairy-free and animal-free agricultural whole foods." },
    { name: "Organic Locally Sourced", factor: 0.8, description: "Strictly seasonal crops sourced from zero-mile proximity farms." }
  ],
  shopping: [
    { name: "Electronics & Tech", factor: 85.0, description: "Laptops, phones, heavy microprocessors carrying sizable supply-chain carbon loads." },
    { name: "Clothing & Apparel", factor: 9.5, description: "Fast-fashion or standard garments manufactured with raw synthetics." },
    { name: "Household Furniture", factor: 32.0, description: "Large composite domestic furniture, mattresses, or hardwood carpentry." },
    { name: "Cosmetics & Care", factor: 2.8, description: "Typical commercial grooming detergents, soaps, and plastic containers." },
    { name: "Misc Groceries/Goods", factor: 1.8, description: "General processed shelf merchandise or plastic-wrapped items." }
  ],
  travel: [
    { name: "Hotel Night Stay", factor: 17.2, description: "Standard commercial hotel lodging including running pool, HVAC, and laundry." },
    { name: "Eco-Lodge Stay", factor: 4.5, description: "Ecotourism quarters engineered with graywater filtration and solar arrays." },
    { name: "Hostel / Camping", factor: 1.8, description: "Low electricity shared dormitory rest-houses or zero-electricity campsites." }
  ]
};

const CATEGORY_TABS: { id: ActivityCategory; label: string; icon: any; unit: string; min: number; max: number; step: number; initialVal: number }[] = [
  { id: 'transportation', label: 'Transit', icon: Car, unit: 'km travelled', min: 1, max: 500, step: 1, initialVal: 15 },
  { id: 'electricity', label: 'Energy Grid', icon: Lightbulb, unit: 'kWh consumed', min: 1, max: 200, step: 1, initialVal: 10 },
  { id: 'food', label: 'Food choice', icon: UtensilsCrossed, unit: 'meals eaten', min: 1, max: 10, step: 1, initialVal: 3 },
  { id: 'shopping', label: 'Shopping', icon: ShoppingBag, unit: 'items bought', min: 1, max: 20, step: 1, initialVal: 1 },
  { id: 'travel', label: 'Lodge/Travel', icon: Compass, unit: 'nights stayed', min: 1, max: 14, step: 1, initialVal: 1 }
];

export default function ActivityTracker({
  logs,
  onAddLog,
  onDeleteLog
}: ActivityTrackerProps) {
  
  const [activeTab, setActiveTab] = useState<ActivityCategory>('transportation');
  
  // Input fields state
  const [valueInput, setValueInput] = useState<number>(15);
  const [subType, setSubType] = useState<string>("Gasoline Car");
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  
  // List filtering state
  const [listFilter, setListFilter] = useState<string>("all");

  // Reset tab-specific default subtypes and metrics when changing views
  const handleTabChange = (tabId: ActivityCategory) => {
    setActiveTab(tabId);
    const options = SUBTYPE_OPTIONS[tabId];
    if (options && options.length > 0) {
      setSubType(options[0].name);
    }
    const tabMetric = CATEGORY_TABS.find(t => t.id === tabId);
    if (tabMetric) {
      setValueInput(tabMetric.initialVal);
    }
  };

  // Live real-time carbon preview calculation
  const livePreviewCo2 = useMemo(() => {
    const list = SUBTYPE_OPTIONS[activeTab];
    const match = list.find(opt => opt.name === subType);
    const factor = match ? match.factor : 0;
    return Number((valueInput * factor).toFixed(2));
  }, [activeTab, subType, valueInput]);

  // Submit Handler
  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (valueInput <= 0) return;
    
    setIsSubmitting(true);
    try {
      await onAddLog({
        category: activeTab,
        value: valueInput,
        subType,
        date,
        notes
      });
      // Clear secondary inputs on success
      setNotes("");
      // Flash temporary feedback
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter logs list based on user selections
  const filteredLogs = useMemo(() => {
    if (listFilter === "all") return logs;
    return logs.filter(log => log.category === listFilter);
  }, [logs, listFilter]);

  const currentTabDetails = useMemo(() => {
    return CATEGORY_TABS.find(t => t.id === activeTab)!;
  }, [activeTab]);

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Title */}
      <div>
        <h2 className="text-3xl font-serif text-stone-800 font-bold">Footprint Logging Suite</h2>
        <p className="text-sm text-stone-500 mt-1">
          Directly register daily behaviors, analyze their precise impacts, and update sustainable rankings.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LOGGING INPUT CONTROLS CARD */}
        <div className="lg:col-span-2 bg-[#FAF9F5] border border-[#E9E5DB] rounded-2xl p-6 shadow-sm">
          {/* Visual categories buttons slider */}
          <div className="flex gap-2 p-1 bg-stone-100 rounded-xl overflow-x-auto no-scrollbar scroll-smooth">
            {CATEGORY_TABS.map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tracker-tab-${tab.id}`}
                  onClick={() => handleTabChange(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                    isActive 
                      ? 'bg-stone-900 text-white shadow-sm' 
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
                  }`}
                >
                  <TabIcon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Core Entry Form */}
          <form onSubmit={handleLogSubmit} className="mt-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              {/* Left Column: Metrics Input */}
              <div className="space-y-4">
                <div>
                  <label className="text-xs uppercase tracking-wider font-mono font-bold text-stone-500 block mb-1">
                    Value Inputs : {currentTabDetails.unit}
                  </label>
                  
                  {/* Slider & Input Combined */}
                  <div className="space-y-2">
                    <input 
                      id="tracker-range"
                      type="range" 
                      min={currentTabDetails.min} 
                      max={currentTabDetails.max} 
                      step={currentTabDetails.step}
                      value={valueInput} 
                      onChange={(e) => setValueInput(Number(e.target.value))}
                      className="w-full accent-stone-700 h-2 bg-stone-200 rounded-lg cursor-pointer"
                    />
                    <div className="flex gap-3">
                      <input 
                        id="tracker-number-input"
                        type="number" 
                        min={currentTabDetails.min} 
                        max={currentTabDetails.max}
                        value={valueInput}
                        onChange={(e) => setValueInput(Number(e.target.value) || 0)}
                        className="w-full bg-[#FAF9F5] border border-[#E9E5DB] px-3 py-2 rounded-xl text-sm font-semibold font-mono text-stone-800 focus:outline-none focus:border-stone-600"
                      />
                      <span className="text-xs text-stone-400 font-mono mt-3.5 flex-shrink-0">
                        {currentTabDetails.unit.split(' ')[0]}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs uppercase tracking-wider font-mono font-bold text-stone-500 block mb-1">
                    Select Classification subtype
                  </label>
                  <select 
                    id="tracker-subtype-select"
                    value={subType}
                    onChange={(e) => setSubType(e.target.value)}
                    className="w-full bg-[#FAF9F5] border border-[#E9E5DB] p-3 rounded-xl text-xs font-semibold text-stone-800 focus:outline-none focus:border-stone-600"
                  >
                    {SUBTYPE_OPTIONS[activeTab].map(opt => (
                      <option key={opt.name} value={opt.name}>
                        {opt.name}
                      </option>
                    ))}
                  </select>
                  
                  {/* Description update text */}
                  <p className="text-[10px] text-stone-500 mt-2 font-medium italic flex items-center gap-1">
                    <Info className="w-3.5 h-3.5 text-stone-400" />
                    {SUBTYPE_OPTIONS[activeTab].find(o => o.name === subType)?.description}
                  </p>
                </div>
              </div>

              {/* Right Column: Date and Memo notes */}
              <div className="space-y-4">
                <div>
                  <label className="text-xs uppercase tracking-wider font-mono font-bold text-stone-500 block mb-1">
                    Calendar Entry Date
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                    <input 
                      id="tracker-date-input"
                      type="date" 
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      max={new Date().toISOString().split('T')[0]} // no logging future dates!
                      className="w-full bg-[#FAF9F5] border border-[#E9E5DB] pl-10 pr-3 py-2.5 rounded-xl text-xs font-mono font-bold text-stone-800 focus:outline-none focus:border-stone-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs uppercase tracking-wider font-mono font-bold text-stone-500 block mb-1">
                    Memo Notes (Optional)
                  </label>
                  <textarea 
                    id="tracker-notes-input"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. drive to organic supermarket, weekend solar battery check..."
                    className="w-full bg-[#FAF9F5] border border-[#E9E5DB] p-3 rounded-xl text-xs h-24 placeholder-stone-400 font-medium text-stone-800 focus:outline-none focus:border-stone-600 focus:ring-0"
                  />
                </div>
              </div>
            </div>

            {/* LIVE PREVIEW BANNER AND LOGGER SUBMIT */}
            <div className="border-t border-[#ECE8DE] pt-4 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex bg-stone-100 border border-stone-200 p-3 rounded-xl items-center gap-3 w-full sm:w-auto">
                <div className="p-2 bg-emerald-600 text-[#FAF9F5] rounded-lg">
                  <Plus className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-stone-500 font-mono font-bold uppercase tracking-widest">Real-time Carbon Footprint preview</p>
                  <h5 className="text-lg font-serif font-bold text-stone-800">
                    +{livePreviewCo2} kg CO₂e
                  </h5>
                </div>
              </div>

              <button 
                id="tracker-submit-btn"
                type="submit"
                disabled={isSubmitting || valueInput <= 0}
                className="w-full sm:w-auto bg-stone-900 border border-stone-800 hover:bg-stone-800 text-white font-semibold text-xs px-6 py-3 rounded-xl transition shadow-sm flex items-center justify-center gap-2"
              >
                {isSubmitting ? "Saving logged activity..." : "Save Log To Journal"}
              </button>
            </div>
          </form>
        </div>


        {/* CALCULATION DICTIONARY CORNER */}
        <div className="bg-[#FAF9F5] border border-[#E9E5DB] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-yellow-100 text-amber-700 rounded-lg">
                <HelpCircle className="w-4,5 h-4.5" />
              </div>
              <h4 className="text-md font-serif font-bold">Calculation Science</h4>
            </div>
            
            <p className="text-xs text-stone-500 leading-relaxed mb-4">
              We leverage carbon indices derived from EPA datasets to calculate equivalencies. Let's explore standard factors per unit applied to your reports:
            </p>

            <div className="space-y-3 font-mono text-[10px]">
              <div className="flex justify-between border-b border-stone-100 pb-1.5">
                <span className="text-stone-500">Gasoline Car</span>
                <span className="font-bold text-stone-700">0.20 kg / km</span>
              </div>
              <div className="flex justify-between border-b border-stone-100 pb-1.5">
                <span className="text-stone-500">Electric Car (standard)</span>
                <span className="font-bold text-stone-700">0.05 kg / km</span>
              </div>
              <div className="flex justify-between border-b border-stone-100 pb-1.5">
                <span className="text-stone-500">Urban Transit / Railways</span>
                <span className="font-bold text-stone-700">0.04 kg / km</span>
              </div>
              <div className="flex justify-between border-b border-stone-100 pb-1.5">
                <span className="text-stone-500">Standard Coal-Grid Power</span>
                <span className="font-bold text-stone-700">0.45 kg / kWh</span>
              </div>
              <div className="flex justify-between border-b border-stone-100 pb-1.5">
                <span className="text-stone-500">High Red Meat Meal</span>
                <span className="font-bold text-stone-700">3.40 kg / meal</span>
              </div>
              <div className="flex justify-between border-b border-stone-100 pb-1.5">
                <span className="text-stone-500">Vegan Meal choice</span>
                <span className="font-bold text-stone-700">0.60 kg / meal</span>
              </div>
              <div className="flex justify-between pb-1.5">
                <span className="text-stone-500">Typical Laptop / Tech Buy</span>
                <span className="font-bold text-stone-700">85.00 kg / item</span>
              </div>
            </div>
          </div>

          <div className="mt-4 p-3 bg-stone-100 rounded-xl border border-stone-200 text-[10x]">
            <p className="text-[10px] text-stone-600 leading-normal flex gap-1 items-start">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
              <span>Did you know? Exchanging 3 standard red-meat beef dinners for vegan bowls saves around <strong>8.4 kg of global carbon emissions</strong>!</span>
            </p>
          </div>
        </div>
      </div>

      {/* FILTERABLE JOURNAL LIST HISTORY */}
      <div id="logs-history-container" className="bg-[#FAF9F5] border border-[#E9E5DB] rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-stone-600" />
              <h4 className="text-md font-serif font-bold">Carbon Logging Ledger Journal</h4>
            </div>
            <p className="text-xs text-stone-500">Comprehensive sequence of all activities added</p>
          </div>

          {/* Classification segment tabs */}
          <div className="flex gap-1.5 p-1 bg-stone-100 rounded-xl flex-wrap">
            <button 
              id="filter-btn-all"
              onClick={() => setListFilter('all')} 
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${listFilter === 'all' ? 'bg-stone-900 text-white' : 'text-stone-600 hover:text-stone-950'}`}
            >
              All Logs
            </button>
            <button 
              id="filter-btn-transportation"
              onClick={() => setListFilter('transportation')} 
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${listFilter === 'transportation' ? 'bg-stone-900 text-white' : 'text-stone-600 hover:text-stone-950'}`}
            >
              Transportation
            </button>
            <button 
              id="filter-btn-electricity"
              onClick={() => setListFilter('electricity')} 
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${listFilter === 'electricity' ? 'bg-stone-900 text-white' : 'text-stone-600 hover:text-stone-950'}`}
            >
              Energy
            </button>
            <button 
              id="filter-btn-food"
              onClick={() => setListFilter('food')} 
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${listFilter === 'food' ? 'bg-stone-900 text-white' : 'text-stone-600 hover:text-stone-950'}`}
            >
              Food
            </button>
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-stone-300 rounded-xl text-stone-400 text-xs italic">
            No logged items found matching this filter categories. Get started by saving your first log!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#ECE8DE] uppercase tracking-wider text-stone-400 font-mono font-bold">
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Option model Subtype</th>
                  <th className="py-3 px-3">Logged Quantity</th>
                  <th className="py-3 px-3">CO₂ Emissions</th>
                  <th className="py-3 px-3">Memo Notes</th>
                  <th className="py-3 px-3 text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-medium">
                {filteredLogs.slice().reverse().map((log) => (
                  <tr key={log.id} className="hover:bg-stone-50 transition text-stone-700">
                    <td className="py-3.5 px-3 font-mono font-bold text-stone-500">{log.date}</td>
                    <td className="py-3.5 px-3 capitalize">
                      <span className="px-2 py-0.5 rounded-full font-mono font-semibold text-[10px] bg-stone-200 text-stone-700">
                        {log.category === 'electricity' ? 'energy' : log.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-stone-800">{log.subType}</td>
                    <td className="py-3.5 px-3">
                      {log.value} {
                        log.category === 'transportation' ? 'km' : 
                        log.category === 'electricity' ? 'kWh' : 
                        log.category === 'food' ? 'meals' : 
                        log.category === 'shopping' ? 'items' : 'nights'
                      }
                    </td>
                    <td className="py-3.5 px-3 font-mono text-stone-800 font-bold">{log.co2Emissions} kg</td>
                    <td className="py-3.5 px-3 text-stone-500 italic max-w-sm truncate">{log.notes || '—'}</td>
                    <td className="py-3.5 px-3 text-right">
                      <button 
                        id={`delete-record-btn-${log.id}`}
                        onClick={() => onDeleteLog(log.id)}
                        className="p-1 text-stone-400 hover:text-red-600 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
