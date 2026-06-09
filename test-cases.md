# EcoMind AI - Comprehensive System Testing Specifications

This test-plan documents manual and unit verification test cases to evaluate carbon equivalents, AI generation resiliency, profile limits, and score indicators for EcoMind AI.

---

## 🧪 Unit Test Suite 1: Carbon Calculation Accuracy Engine

Verify that input metrics are accurately translated to carbon equivalents in kilograms using correct EPA coefficients.

### Test Case 1.1: Personal Gasoline Transportation
- **Inputs**: Category = `transportation`, Value = `50` (km), Subtype = `Gasoline Car`.
- **Expected Output**: CO₂ equivalent = `10.0 kg` (calculated as $50 \times 0.20$).
- **API Response Check**: `POST /api/activity/log` returns `{ "log": { "co2Emissions": 10.0 } }`.

### Test Case 1.2: Vegan Meal Selection
- **Inputs**: Category = `food`, Value = `3` (meals), Subtype = `Vegan / Plant-Based`.
- **Expected Output**: CO₂ equivalent = `1.8 kg` (calculated as $3 \times 0.6$).
- **API Response Check**: Returns `{ "log": { "co2Emissions": 1.8 } }`.

### Test Case 1.3: Clean Renewables Energy
- **Inputs**: Category = `electricity`, Value = `120` (kWh), Subtype = `Clean Solar / Wind`.
- **Expected Output**: CO₂ equivalent = `4.8 kg` (calculated as $120 \times 0.04$).
- **API Response Check**: Returns `{ "log": { "co2Emissions": 4.8 } }`.

---

## 🦾 Integration Test Suite 2: AI Sustainability Coaching & Profiles

Verify that Gemini-backed coaching prompts compile accurately, execute on the server, and handle missing API keys elegantly.

### Test Case 2.1: Plan generation API resilience (Missing Key)
- **Precondition**: `GEMINI_API_KEY` is undefined/blank in environment variables.
- **Action**: Trigger `POST /api/coach/generate-plan`.
- **Expected Output**: HTTP 200 return containing:
  - `{ "error": "Missing API Key", "message": "To trigger live plan custom generations... please provide your GEMINI_API_KEY..." }`
  - Existing `weeklyPlan` fallback state returned to prevent blank screens.

### Test Case 2.2: Conversational Expert Coach (With Key)
- **Precondition**: Valid `GEMINI_API_KEY` configured in secrets.
- **Action**: Trigger `POST /api/coach/chat` with body `{ "message": "List three low cost ways to reduce grid heating power." }`.
- **Expected Output**: Chat history populated with model response containing specific climate settings, thermostat changes, or drafting insulation alternatives.

---

## 🏆 Functional Test Suite 3: Gamification, Streaks & Achievements

Verify that completing challenges increments user points, levels up the profile, and unlocksbadges responsibly.

### Test Case 3.1: Complete ecological challenges
- **Precondition**: User points = `480`, Level = `2`, Challenge `ch_zero_commute` is uncompleted.
- **Action**: Trigger `POST /api/challenges/complete` with body `{ "challengeId": "ch_zero_commute" }`.
- **Expected Output**:
  - Challenge status changes to completed: `{ "completed": true }`.
  - Points increment by challenge value (+150): `{ "points": 630 }`.
  - Level advances from 2 to 3 (since $630 \ge 600$).
  - Target badge "Streak Master" / "Eco Sovereign" unlocks.

### Test Case 3.2: Re-seeding sandbox database
- **Action**: Trigger `POST /api/user/reset`.
- **Expected Output**:
  - Response code 200: `{ "message": "Simulation reset successful." }`.
  - Logging journal re-populated with default 10 sample activities.
  - Streak, level, and chats synchronized back to default demo matrices.
