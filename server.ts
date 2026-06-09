/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import fs from "fs";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { 
  UserProfile, 
  ActivityLog, 
  ActivityCategory, 
  WeeklySustainabilityPlan, 
  Challenge, 
  Achievement, 
  EcoScore, 
  ChatMessage, 
  DashboardStats 
} from "./types";

const app = express();
const PORT = 3000;
const DB_PATH = path.join(process.cwd(), "database.json");

app.use(express.json());

// Global storage architecture for Local JSON Database
interface DatabaseSchema {
  userProfile: UserProfile;
  activityLogs: ActivityLog[];
  weeklyPlan: WeeklySustainabilityPlan | null;
  ecoScore: EcoScore;
  chatHistory: ChatMessage[];
}

// Predefined Carbon Emission Indices (kg CO2e per unit)
const CARBON_EMISSION_FACTORS: Record<ActivityCategory, Record<string, number>> = {
  transportation: {
    "Gasoline Car": 0.20,      // per km
    "Diesel Car": 0.18,        // per km
    "Electric Car": 0.05,      // per km (grid margin)
    "Hybrid Car": 0.11,        // per km
    "Public Transit": 0.04,    // per km (average train/bus passenger)
    "Flight (Short-haul)": 0.16, // per km
    "Flight (Long-haul)": 0.13,  // per km
    "Walk / Bicycle": 0.00     // emission free
  },
  electricity: {
    "Standard Grid Power": 0.45,   // per kWh
    "Clean Solar / Wind": 0.04,    // per kWh
    "Natural Gas Heating": 0.18,   // per kWh equivalent
    "Heating Oil / Coal": 0.26     // per kWh equivalent
  },
  food: {
    "High Red Meat Diet": 3.4,     // per meal
    "Moderate Meat Diet": 2.2,    // per meal
    "Vegetarian Diet": 1.1,       // per meal
    "Vegan / Plant-Based": 0.6,    // per meal
    "Organic Locally Sourced": 0.8 // per meal
  },
  shopping: {
    "Electronics & Tech": 85.0,    // per item
    "Clothing & Apparel": 9.5,     // per item
    "Household Furniture": 32.0,   // per item
    "Cosmetics & Care": 2.8,       // per item
    "Misc Groceries/Goods": 1.8    // per item
  },
  travel: {
    "Hotel Night Stay": 17.2,      // per night
    "Eco-Lodge Stay": 4.5,         // per night
    "Hostel / Camping": 1.8        // per night
  }
};

const DEFAULT_CHALLENGES: Challenge[] = [
  { id: "ch_zero_commute", title: "Zero Emission Commute", description: "Log a walking, bicycling, or public transit trip instead of driving.", points: 150, completed: false, category: "transportation" },
  { id: "ch_meatless", title: "Green Salad Day", description: "Log at least two completely plant-based or vegan meals today.", points: 120, completed: false, category: "food" },
  { id: "ch_vampire_power", title: "Vampire Power Hunt", description: "Unplug standby electronics or keep lighting switches completely off during daylight.", points: 100, completed: false, category: "electricity" },
  { id: "ch_secondhand", title: "Conscious Buying", description: "Go a full day prioritizing second-hand items or avoiding any clothing/tech purchases.", points: 90, completed: false, category: "shopping" },
  { id: "ch_ecostay", title: "Eco Bedding", description: "Decline hotel room laundry changeovers or spend a vacation night camping/in an eco-lodge.", points: 110, completed: false, category: "travel" }
];

const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  { id: "ach_starter", title: "Carbon Seedling", description: "Take your first step towards awareness and log an activity.", icon: "Leaf", unlocked: true, unlockedAt: "2026-06-05" },
  { id: "ach_streak_3", title: "Consistent Conserver", description: "Log activities on 3 consecutive days.", icon: "Zap", unlocked: true, unlockedAt: "2026-06-08" },
  { id: "ach_coach_friend", title: "Coaching Alliance", description: "Consult our AI Sustainability Coach to formulate your plan.", icon: "Sparkles", unlocked: false },
  { id: "ach_carbon_halved", title: "Under baseline", description: "Keep your daily footprint under your target goal baseline.", icon: "CheckCircle", unlocked: false },
  { id: "ach_master", title: "Eco Sovereign", description: "Acgieve Level 3 or complete 4 sustainability challenges.", icon: "Crown", unlocked: false }
];

const INITIAL_DB: DatabaseSchema = {
  userProfile: {
    ageGroup: "25-34",
    occupation: "Sustainability Associate",
    locationType: "urban",
    budgetLevel: "moderate",
    sustainabilityGoals: ["Reduce daily transportation emissions", "Transition closer to vegetarian options", "Minimize residential plug loads"],
    transportationHabits: ["Drive gasoline car occasionally", "Ride light rail / electric transit"],
    foodPreferences: ["Mixed seafood and poultry", "Organic and seasonally focused"],
    baselineTarget: 14.0 // kg of daily CO2 equivalent target
  },
  activityLogs: [
    { id: "log_1", date: "2026-06-03", category: "transportation", value: 42, subType: "Gasoline Car", co2Emissions: 8.4, notes: "Drive to suburbs for family gathering" },
    { id: "log_2", date: "2026-06-03", category: "food", value: 3, subType: "Moderate Meat Diet", co2Emissions: 6.6, notes: "Logged meals for the day" },
    { id: "log_3", date: "2026-06-04", category: "electricity", value: 18, subType: "Standard Grid Power", co2Emissions: 8.1, notes: "Normal office AC and lights usage" },
    { id: "log_4", date: "2026-06-04", category: "food", value: 3, subType: "Vegetarian Diet", co2Emissions: 3.3, notes: "Fully meat-free thursday!" },
    { id: "log_5", date: "2026-06-05", category: "transportation", value: 15, subType: "Public Transit", co2Emissions: 0.6, notes: "Light-rail transit commute" },
    { id: "log_6", date: "2026-06-05", category: "shopping", value: 1, subType: "Clothing & Apparel", co2Emissions: 9.5, notes: "Bought a recycled cotton shirt" },
    { id: "log_7", date: "2026-06-06", category: "food", value: 3, subType: "Vegan / Plant-Based", co2Emissions: 1.8, notes: "Tasting local food truck vegan selections" },
    { id: "log_8", date: "2026-06-07", category: "electricity", value: 12, subType: "Clean Solar / Wind", co2Emissions: 0.48, notes: "Weekend solar backup running smoothly" },
    { id: "log_9", date: "2026-06-07", category: "travel", value: 1, subType: "Hostel / Camping", co2Emissions: 1.8, notes: "Overnight campsite hiking" },
    { id: "log_10", date: "2026-06-08", category: "transportation", value: 25, subType: "Electric Car", co2Emissions: 1.25, notes: "Rented an electric sedan rideshare" }
  ],
  weeklyPlan: {
    generatedAt: "2026-06-08",
    focusArea: "Transit Efficiency & Sustainable Diet",
    aiSummary: "Your urban footprint is heavily driven by occasional fossil fuel driving. Shifting 3 more drives to standard public transit or walking this week will cut emissions by 14% to hit your goals.",
    objectives: [
      { id: "obj_1", title: "Electric Commute Cycle", text: "Log at least 30 kilometers of commuting via Light Rail or Bicycle.", difficulty: "easy", status: "completed" },
      { id: "obj_2", title: "Plant-Powered Lunching", text: "Eliminate red meat entirely from all lunches for 4 days.", difficulty: "medium", status: "pending" },
      { id: "obj_3", title: "Smart Thermostat Offset", text: "Turn up warm AC settings by 1.5°C to economize grid cooling utility kWh.", difficulty: "easy", status: "pending" },
      { id: "obj_4", title: "Clothing Procurement Boycott", text: "Avoid buying new retail fashion; recycle, stitch, or source second-hand.", difficulty: "hard", status: "pending" }
    ]
  },
  ecoScore: {
    points: 480,
    level: 2,
    streak: 4,
    lastActiveDate: "2026-06-08",
    challenges: DEFAULT_CHALLENGES,
    achievements: DEFAULT_ACHIEVEMENTS
  },
  chatHistory: [
    { id: "w_msg_1", role: "model", text: "Hello! I am your EcoMind Sustainability Coach. I've audited your initial habits and logs. What sustainability goal can we work together to tackle today?", timestamp: Date.now() - 3600000 }
  ]
};

// Database Initialization Helper with strict recovery
function getDatabase(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(INITIAL_DB, null, 2), "utf8");
      return INITIAL_DB;
    }
    const raw = fs.readFileSync(DB_PATH, "utf8");
    return JSON.parse(raw);
  } catch (error) {
    console.error("Failed reading database file. Re-initializing...", error);
    fs.writeFileSync(DB_PATH, JSON.stringify(INITIAL_DB, null, 2), "utf8");
    return INITIAL_DB;
  }
}

function saveDatabase(db: DatabaseSchema) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf8");
  } catch (error) {
    console.error("Storage write error:", error);
  }
}

// Lazy loaded Gemini GoogleGenAI client to keep app from crashing if key is missing
let aiClientInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  if (!aiClientInstance) {
    aiClientInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return aiClientInstance;
}

// Global score/achievement progress evaluator
function updateAwardsAndStreaks(db: DatabaseSchema) {
  const logs = db.activityLogs;
  const score = db.ecoScore;

  // 1. Evaluate logging streak
  const uniqueDates = Array.from(new Set(logs.map(log => log.date))).sort();
  if (uniqueDates.length > 0) {
    let streakCount = 1;
    let maxStreak = 1;
    for (let i = 1; i < uniqueDates.length; i++) {
      const prevDate = new Date(uniqueDates[i - 1]);
      const currDate = new Date(uniqueDates[i]);
      const diffTime = Math.abs(currDate.getTime() - prevDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        streakCount++;
        if (streakCount > maxStreak) maxStreak = streakCount;
      } else if (diffDays > 1) {
        streakCount = 1;
      }
    }
    score.streak = Math.max(maxStreak, score.streak);
  }

  // 2. Adjust Eco Level based on accumulated points (Every 300 points is 1 Level)
  const calculatedLevel = Math.max(Math.floor(score.points / 300) + 1, 1);
  if (calculatedLevel > score.level) {
    score.level = calculatedLevel;
  }

  // 3. Unlocks specific badges based on conditions
  score.achievements = score.achievements.map(ach => {
    if (ach.unlocked) return ach;

    let unlockCondition = false;
    if (ach.id === "ach_streak_3" && score.streak >= 3) {
      unlockCondition = true;
    } else if (ach.id === "ach_coach_friend" && db.chatHistory.length > 4) {
      unlockCondition = true;
    } else if (ach.id === "ach_carbon_halved") {
      // Find any day where total daily CO2 emissions logged were under baselineTarget
      const dailyTotals: Record<string, number> = {};
      logs.forEach(l => {
        dailyTotals[l.date] = (dailyTotals[l.date] || 0) + l.co2Emissions;
      });
      unlockCondition = Object.values(dailyTotals).some(val => val < (db.userProfile.baselineTarget / 2));
    } else if (ach.id === "ach_master" && (score.level >= 3 || score.challenges.filter(c => c.completed).length >= 3)) {
      unlockCondition = true;
    }

    if (unlockCondition) {
      return {
        ...ach,
        unlocked: true,
        unlockedAt: new Date().toISOString().split("T")[0]
      };
    }
    return ach;
  });
}

// APP CORE API ROUTES

// User Settings/Profile retrieval
app.get("/api/user/profile", (req, res) => {
  const db = getDatabase();
  res.json({
    profile: db.userProfile,
    ecoScore: db.ecoScore
  });
});

// Save updated profile
app.post("/api/user/profile", (req, res) => {
  const db = getDatabase();
  const profileProps: Partial<UserProfile> = req.body;
  
  db.userProfile = {
    ...db.userProfile,
    ...profileProps
  } as UserProfile;

  saveDatabase(db);
  res.json({ message: "Profile successfully synchronized.", profile: db.userProfile });
});

// Activity logs retrieval
app.get("/api/activity/logs", (req, res) => {
  const db = getDatabase();
  res.json(db.activityLogs);
});

// Logs insertion with carbon calculations engine auto-processing
app.post("/api/activity/log", (req, res) => {
  const db = getDatabase();
  const { category, value, subType, date, notes } = req.body;

  if (!category || value === undefined || !subType || !date) {
    return res.status(400).json({ error: "Missing required activity context attributes." });
  }

  // Calculate CO2 footprint from indices
  const subTypeFactors = CARBON_EMISSION_FACTORS[category as ActivityCategory];
  const factor = subTypeFactors ? (subTypeFactors[subType] ?? 0) : 0;
  const co2Emissions = Number((value * factor).toFixed(3));

  const newLog: ActivityLog = {
    id: `log_${Date.now()}`,
    date,
    category: category as ActivityCategory,
    value: Number(value),
    subType,
    co2Emissions,
    notes: notes || ""
  };

  db.activityLogs.push(newLog);
  
  // Award Eco tracking points
  db.ecoScore.points += 20; // +20 points for each log contribution
  db.ecoScore.lastActiveDate = new Date().toISOString().split("T")[0];

  updateAwardsAndStreaks(db);
  saveDatabase(db);

  res.json({ message: "Activity logged successfully.", log: newLog, ecoScore: db.ecoScore });
});

// Logs deletion
app.delete("/api/activity/log/:id", (req, res) => {
  const db = getDatabase();
  const index = db.activityLogs.findIndex(l => l.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: "Activity log artifact not found." });
  }

  db.activityLogs.splice(index, 1);
  saveDatabase(db);

  res.json({ message: "Activity deleted successfully.", id: req.params.id });
});

// Gamification: Complete Challenges
app.post("/api/challenges/complete", (req, res) => {
  const db = getDatabase();
  const { challengeId } = req.body;

  const challenge = db.ecoScore.challenges.find(c => c.id === challengeId);
  if (!challenge) {
    return res.status(400).json({ error: "Target challenge was not located." });
  }

  if (challenge.completed) {
    return res.status(400).json({ error: "Challenge already completed." });
  }

  challenge.completed = true;
  db.ecoScore.points += challenge.points;

  updateAwardsAndStreaks(db);
  saveDatabase(db);

  res.json({ message: "Challenge accomplished!", challenge, ecoScore: db.ecoScore });
});

// Reset simulation progress back to default parameters for demonstration
app.post("/api/user/reset", (req, res) => {
  fs.writeFileSync(DB_PATH, JSON.stringify(INITIAL_DB, null, 2), "utf8");
  res.json({ message: "Simulation reset successful.", db: INITIAL_DB });
});

// --- AI Sustainability Coach endpoints ---

// Fetch static/existing coach plans
app.get("/api/coach/plan", (req, res) => {
  const db = getDatabase();
  res.json({ plan: db.weeklyPlan });
});

// Trigger dynamic plan regeneration with the Gemini API
app.post("/api/coach/generate-plan", async (req, res) => {
  const db = getDatabase();
  const client = getGeminiClient();

  if (!client) {
    // Elegant fallback if API key is not yet set
    return res.json({
      error: "Missing API Key",
      plan: db.weeklyPlan, // reuse default
      message: "To trigger live plan custom generations with real-time AI modeling, please provide your GEMINI_API_KEY in Settings."
    });
  }

  try {
    const logsHistoryText = db.activityLogs.slice(-15).map(l => 
      `- ${l.date} | ${l.category} (${l.subType}): logged ${l.value} units causing ${l.co2Emissions} kg CO2.`
    ).join("\n");

    const profileText = `
      Age group: ${db.userProfile.ageGroup}
      Occupation: ${db.userProfile.occupation}
      Location Type: ${db.userProfile.locationType}
      Budget level: ${db.userProfile.budgetLevel}
      Primary goals: ${db.userProfile.sustainabilityGoals.join(", ")}
      Transportation: ${db.userProfile.transportationHabits.join(", ")}
      Food preference: ${db.userProfile.foodPreferences.join(", ")}
      Target daily limit: ${db.userProfile.baselineTarget} kg CO2.
    `;

    const prompt = `
      You are the EcoMind AI Coach. Analyze this user's profile and recent activity log metrics, then generate a weekly customized sustainability plan.
      You MUST provide your response strictly in JSON format according to this exact schema:
      {
        "focusArea": "A short, engaging master title for this week's target theme (e.g. Diet Green transition, Zero-commute week)",
        "aiSummary": "A friendly 2-sentence encouraging summary about their primary hotspot and how this plan helps.",
        "objectives": [
          {
            "id": "unique_string_id_1",
            "title": "A short actionable title (e.g., 'Bicycle to Office')",
            "text": "Specific instructions on what to accomplish",
            "difficulty": "easy" or "medium" or "hard",
            "status": "pending"
          },
          ... exactly 4 items
        ]
      }

      Recent activity history context:
      ${logsHistoryText}

      User Profile details:
      ${profileText}
    `;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["focusArea", "aiSummary", "objectives"],
          properties: {
            focusArea: { type: Type.STRING },
            aiSummary: { type: Type.STRING },
            objectives: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["id", "title", "text", "difficulty", "status"],
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  text: { type: Type.STRING },
                  difficulty: { type: Type.STRING },
                  status: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const cleanResultText = response.text || "{}";
    const generatedPlan = JSON.parse(cleanResultText) as WeeklySustainabilityPlan;
    
    // Ensure accurate fields and dates
    generatedPlan.generatedAt = new Date().toISOString().split("T")[0];
    generatedPlan.objectives = generatedPlan.objectives.map(obj => ({
      ...obj,
      status: "pending"
    }));

    db.weeklyPlan = generatedPlan;
    saveDatabase(db);

    res.json({ message: "Weekly plan successfully customized with AI.", plan: generatedPlan });

  } catch (error) {
    console.error("Gemini Plan Generation error:", error);
    res.status(500).json({ 
      error: "AI generation failed", 
      message: "Failed parsing or generating the plan. Please check your connection or try again.",
      plan: db.weeklyPlan 
    });
  }
});

// Update particular objective checkbox progress in our weekly plan
app.post("/api/coach/complete-objective", (req, res) => {
  const db = getDatabase();
  const { objectiveId, completed } = req.body;

  if (!db.weeklyPlan) {
    return res.status(400).json({ error: "Weekly plan has not been generated." });
  }

  const obj = db.weeklyPlan.objectives.find(o => o.id === objectiveId);
  if (!obj) {
    return res.status(404).json({ error: "Objective item not found in current plan." });
  }

  const prevStatus = obj.status;
  const targetStatus = completed ? "completed" : "pending";
  
  if (prevStatus !== targetStatus) {
    obj.status = targetStatus;
    if (completed) {
      db.ecoScore.points += 50; // award 50 points for plan task achievement
      updateAwardsAndStreaks(db);
    } else {
      db.ecoScore.points = Math.max(0, db.ecoScore.points - 50);
    }
    saveDatabase(db);
  }

  res.json({ message: "Objective status synced successfully.", plan: db.weeklyPlan, ecoScore: db.ecoScore });
});

// Continuous Interactive Coach Chat
app.post("/api/coach/chat", async (req, res) => {
  const db = getDatabase();
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message content cannot be blank." });
  }

  const userMsg: ChatMessage = {
    id: `msg_u_${Date.now()}`,
    role: "user",
    text: message,
    timestamp: Date.now()
  };

  db.chatHistory.push(userMsg);

  const client = getGeminiClient();
  if (!client) {
    const errorBotMsg: ChatMessage = {
      id: `msg_b_${Date.now()}`,
      role: "model",
      text: "I want to help, but my active live logic requires an API connection. Please enter a valid GEMINI_API_KEY in the Settings secrets tab to enable conversational intelligence directly!",
      timestamp: Date.now()
    };
    db.chatHistory.push(errorBotMsg);
    saveDatabase(db);
    return res.json({ chatHistory: db.chatHistory });
  }

  try {
    const chatLimit = db.chatHistory.slice(-10); // Keep historical window short
    const geminiHistory = chatLimit.map(ch => ({
      role: ch.role,
      parts: [{ text: ch.text }]
    }));

    const systemContextPrompt = `
      You are an expert Sustainability Scientist and an encouraging AI Sustainability Coach named "EcoMind AI Coach".
      Your core mission is to help individuals reduce their carbon footprint through custom, empathetic, budget-conscious behavioral coaching.
      Be realistic and friendly. Never sound condescending. Adapt your tips closely to their current location, occupation, and spending capability when discussing choices.
      Ensure response is concise and fits nicely in a small conversational dashboard. Avoid formatting answers with excessive lists. Reference their logged CO2 amounts or streak when supportive.
      
      User Profile context:
      - Occupation: ${db.userProfile.occupation}
      - Urban/Rural: ${db.userProfile.locationType}
      - Budget: ${db.userProfile.budgetLevel}
      - Personal Goals: ${db.userProfile.sustainabilityGoals.join(", ")}
      
      Carbon factors in place (in kg CO2 equivalent):
      - Car: ~0.20/km. Train/Transit: ~0.04/km.
      - Electricity: Standard Grid ~0.45/kWh, Solar ~0.04/kWh.
      - Food: Meat diet ~3.4/meal, vegetarian ~1.1/meal, plant-based ~0.6/meal.
    `;

    const chat = client.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: systemContextPrompt
      },
      history: geminiHistory.slice(0, -1) // Excluding the absolute newest user log which we will seed as prompt
    });

    const result = await chat.sendMessage({ message: message });
    const botResponseText = result.text || "I apologize, but I had trouble analyzing your patterns. Could you tell me more?";

    const botMsg: ChatMessage = {
      id: `msg_b_${Date.now()}`,
      role: "model",
      text: botResponseText,
      timestamp: Date.now()
    };

    db.chatHistory.push(botMsg);
    
    // Add point bonus for educational curiosity!
    db.ecoScore.points += 5;
    updateAwardsAndStreaks(db);
    saveDatabase(db);

    res.json({ chatHistory: db.chatHistory, ecoScore: db.ecoScore });

  } catch (error) {
    console.error("Gemini Coach Chat error:", error);
    const errorBotMsg: ChatMessage = {
      id: `msg_b_${Date.now()}`,
      role: "model",
      text: "I apologize, but my core neural logic encountered temporary turbulence compiling carbon reports. Let's restart our conversational session!",
      timestamp: Date.now()
    };
    db.chatHistory.push(errorBotMsg);
    saveDatabase(db);
    res.json({ chatHistory: db.chatHistory });
  }
});

// Fetch full details of chat history
app.get("/api/coach/chat", (req, res) => {
  const db = getDatabase();
  res.json(db.chatHistory);
});


// FRONTEND DEV / PRODUCTION MAIN ENTRY HANDLER

async function startServer() {
  // Setup Vite Dev server logic or Server Static asset bundles
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[EcoMind AI] Microservice launched on port ${PORT}`);
  });
}

startServer();
