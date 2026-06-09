# EcoMind AI — Intelligent Carbon Footprint Awareness and Sustainability Coaching Platform

EcoMind AI is a comprehensive full-stack web application designed to help individuals track, predict, and reduce their personal carbon footprint. It pairs real-time, sector-by-sector logging with intelligent, personalized behavioral coaching fueled by Gemini neural models and predictive analytics.

---

## 🌟 Product Vision & Unique Features

Individuals often want to live sustainably but struggle to quantify their impact or make realistic modifications. EcoMind AI bridges this gap through **four core pillars**:
1. **Dynamic High-Fidelity Tracking**: Precise carbon calculators for Transportation, Grid Energy, Diets, Consumption and Lodging using EPA-derived emission factors.
2. **Predictive Carbon Analytics**: Blends historical averages with sine-modulated forecasting curves to project future impacts, assess goal probability, and estimate potential financial savings.
3. **Adaptive AI Personal Coach**: Generates tailored 4-step actionable plans utilizing user variables (budget capacity, location, goals), and provides an expert conversational consultant interface.
4. **Interactive Gamification Loop**: Earn Eco-Points to level up, conquer weekly ecological commitments (such as "Power Off Hour"), and unlock high-contrast milestone badges.

---

## 🛠️ System Architecture & Tech Stack

Our platform is structured on a full-stack Node.js framework hosting a modular React client interface and an Express API server proxies:

- **Frontend**: React 19, Tailwind CSS, Lucide Icons, and Recharts (for responsive trends and distribution donuts).
- **Backend & Calculators**: Node.js, Express microservices hosting robust mathematical calculation indexes.
- **Data Persistence**: A solid local JSON database (`database.json`) carrying structured schema indices for continuous Sandbox testing.
- **AI Analytics & Insights**: Client-side is completely secure. Express lazily instantiates the `@google/genai` TypeScript SDK to fetch and query `gemini-3.5-flash` model targets server-side.

---

## 📟 Server API Interface

### User Profile Suite
- `GET /api/user/profile`: Fetches bio parameters, targeted allocations, and ecolvel points.
- `POST /api/user/profile`: Synchronizes biography preferences.

### Activity logs Suite
- `GET /api/activity/logs`: Retrieves all logged journal items.
- `POST /api/activity/log`: Direct calculator ingest interface which calculates carbon, appends log entries, awards points, and updates achievements.
- `DELETE /api/activity/log/:id`: Deletes a log entry.

### AI Coach Intelligence
- `GET /api/coach/plan`: Returns the active weekly checklist.
- `POST /api/coach/generate-plan`: Feeds recent carbon metrics into Gemini to output a personalized 4-objective sustainability plan.
- `POST /api/coach/complete-objective`: Checks/unchecks checklist objectives, rewarding point bonuses on success.
- `POST /api/coach/chat`: Submits user messages to our conversational model with custom system guides.

### Sandbox Suite
- `POST /api/user/reset`: Re-seeds the system back to standard demo values for fast hackathon evaluations.

---

## 📊 Carbon Index Factors Applied (kg CO₂e per unit)

- **Transit**: gasoline car (0.20), diesel car (0.18), hybrid car (0.11), electric car (0.05), public transit (0.04), short flights (0.16), long flights (0.13), walk/bike (0.00).
- **Energy Grid**: coal/gas grid electricity (0.45), wind/solar (0.04), natural gas (0.18), heating oil (0.26).
- **Diets**: heavy red meat (3.4), moderate mixed (2.2), vegetarian (1.1), vegan (0.6), local farm-direct (0.8).
- **Consumption**: electronics (85.0), clothes (9.5), furniture (32.0), cosmetics (2.8), groceries (1.8).
- **Lodging**: standard hotel (17.2), eco-lodge (4.5), hostel/camping (1.8).

---

## 🚀 Running the App

### Environment Setup
Declare your Gemini API key inside your environment configuration secrets (or create a `.env` file):
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### Installation
Install all dependencies:
```bash
npm install
```

### Booting Development Sandbox
Boot the Express + Vite fullstack development server:
```bash
npm run dev
```
And view your sandboxed App live in your browser on `http://localhost:3000`!
