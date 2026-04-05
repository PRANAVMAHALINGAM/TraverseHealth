# Traverse Health

> Patient-centered healthcare navigation — built with **JAC/Jaseci** (backend) and **React/TypeScript** (frontend).

A patient describes symptoms (text, voice, or document upload). The app determines urgency, finds the right specialty, and returns ranked real nearby providers — in the patient's language.

---

## 📁 Project Structure

```
traverse-health/
│
├── README.md                        # ← You are here
│
├── server/                          # 🔧 JAC BACKEND (API server)
│   ├── main.jac                     #    Core logic — triage, routing, provider search
│   ├── jac.toml                     #    Jac project config (plugins, entry point)
│   └── .env                         #    API keys (Anthropic — optional)
│
├── client/                          # 🎨 REACT FRONTEND (user interface)
│   ├── index.html                   #    HTML entry point
│   ├── vite.config.ts               #    Vite config + /api proxy → backend
│   ├── tailwind.config.ts           #    Tailwind CSS theme
│   ├── package.json                 #    NPM dependencies
│   ├── .env                         #    Frontend env vars (VITE_API_URL)
│   │
│   ├── public/                      #    Static assets
│   │   ├── doctor-animation.json    #      Lottie animation
│   │   └── favicon.ico              #      App icon
│   │
│   └── src/                         #    Source code
│       ├── main.tsx                 #      React entry point
│       ├── App.tsx                  #      App shell (providers, routing)
│       ├── index.css                #      Global styles + CSS variables
│       │
│       ├── pages/                   #      Page components
│       │   ├── Index.tsx            #        Main page (landing → chat → results)
│       │   └── NotFound.tsx         #        404 page
│       │
│       ├── components/              #      UI components
│       │   ├── ChatBot.tsx          #        Multi-step intake chatbot
│       │   ├── SymptomInput.tsx     #        Text + voice input
│       │   ├── DocumentUpload.tsx   #        Insurance/ID/test uploads
│       │   ├── UrgencyCard.tsx      #        Urgency level display
│       │   ├── SpecialtyCard.tsx    #        Specialty recommendation
│       │   ├── ProviderGrid.tsx     #        Provider cards with directions
│       │   ├── PreVisitPrep.tsx     #        Pre-visit instructions
│       │   ├── DocumentInsights.tsx #        Upload analysis results
│       │   ├── Header.tsx           #        App header + language selector
│       │   ├── LoadingState.tsx     #        Loading animation
│       │   ├── DoctorAnimation.tsx  #        Lottie doctor animation
│       │   └── ui/                  #        shadcn/ui primitives (49 components)
│       │
│       ├── lib/                     #      Core logic
│       │   ├── api.ts              #        Backend API client (fetch wrapper)
│       │   ├── triage.ts           #        Triage engine (API first → local fallback)
│       │   ├── translations.ts     #        i18n strings (6 languages)
│       │   └── utils.ts            #        Utility functions
│       │
│       ├── contexts/                #      React contexts
│       │   └── LanguageContext.tsx  #        Language state provider
│       │
│       └── hooks/                   #      Custom hooks
│           ├── use-mobile.tsx       #        Mobile detection
│           └── use-toast.ts         #        Toast notifications
│
└── .jac/                            #    Jac runtime data (auto-generated)
```

---

## 🚀 Quick Start

### 1. Start the Backend

```bash
cd server
jac serve main.jac
# → API running at http://localhost:8000
```

### 2. Start the Frontend

```bash
cd client
npm install
npm run dev
# → UI running at http://localhost:8080
```

### 3. Open the App

Go to **http://localhost:8080**

> **Note:** The frontend works even without the backend — it falls back to local triage with mock data.

---

## 🏗 Architecture

```
┌────────────────────┐         ┌────────────────────┐
│                    │  /api   │                    │
│   React Frontend   │────────►│   Jac API Server   │
│   (client/)        │         │   (server/)        │
│   Port 8080        │◄────────│   Port 8000        │
│                    │  JSON   │                    │
└────────────────────┘         └─────────┬──────────┘
                                         │
                               ┌─────────┴─────────┐
                               │   Free APIs        │
                               │   • OSM Overpass   │
                               │   • NPI Registry   │
                               │   • Nominatim      │
                               └───────────────────┘
```

### Data Flow

1. **Patient** enters symptoms (text/voice/docs) via the chatbot
2. **Frontend** sends `POST /api/run_traverse` to backend
3. **Backend** runs triage (urgency + specialty classification)
4. **Backend** geocodes location via Nominatim (free)
5. **Backend** searches nearby clinics via OpenStreetMap Overpass (free)
6. **Backend** verifies doctors via NPI Registry (free)
7. **Backend** checks insurance compatibility (mock table)
8. **Frontend** displays results: urgency badge, specialty, provider cards, prep instructions

---

## 🧪 Demo Case

Enter: *"Chest tightness and shortness of breath for 3 days. On Lisinopril. Blue Cross insurance. Ann Arbor, Michigan."*

| Field       | Expected Result                              |
|-------------|----------------------------------------------|
| Urgency     | **URGENT** (orange badge)                    |
| Specialty   | **Cardiology**                               |
| Providers   | 3 nearby cardiology clinics, ranked          |
| Prep        | Bring ID, insurance card, medication list    |

---

## 🌐 Supported Languages

English · Español · Français · 中文 · العربية · हिन्दी

---

## 🔑 API Reference

### `POST /run_traverse`

| Parameter   | Type   | Default               | Description                    |
|-------------|--------|-----------------------|--------------------------------|
| raw_input   | string | (required)            | Symptom description            |
| language    | string | "English"             | Response language              |
| insurance   | string | ""                    | Insurance provider name        |
| location    | string | "Ann Arbor, Michigan" | Patient location for search    |

**Response:** `SessionResult` with urgency, specialty, summary, prep, and providers.

---

## 📦 Tech Stack

| Layer      | Technology                                        |
|------------|---------------------------------------------------|
| Backend    | JAC + Jaseci · `by llm()` ready · Python runtime  |
| Frontend   | React 18 · TypeScript · Vite · Tailwind · shadcn  |
| Provider Search | OpenStreetMap Overpass API (free, no key)     |
| Doctor Verify   | NPI Registry (free, no auth)                  |
| Geocoding  | Nominatim / OpenStreetMap (free, no key)          |
| i18n       | Custom 6-language translation system              |
| Voice      | Web Speech API (browser native)                   |
