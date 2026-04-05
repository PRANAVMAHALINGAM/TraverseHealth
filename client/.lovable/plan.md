

# TraverseHealth — AI-Powered Triage App

## Overview
A single-page healthcare triage app with a premium Stripe/Linear aesthetic. Users describe symptoms → see urgency, specialty, providers, and prep instructions — all in a smooth, animated flow.

## Pages & Components

### Index Page (Single-Page Flow)
The entire experience lives on one page with state transitions.

### Header
- Clean minimal bar: "TraverseHealth" wordmark (left), language selector dropdown (right)

### Hero Section (Initial State)
- Centered layout with generous whitespace
- Bold headline: "Find the right care, instantly."
- Subtle subtext underneath
- Large, rounded input box with soft shadow and focus glow
  - Mic icon, upload icon, send button inline on right
  - Helper text below: "You can type, speak, or upload a document"

### Loading State
- Replaces input area with animated shimmer/pulse
- "Analyzing your symptoms…" text
- Simulated 2-3 second delay before showing results

### Results Section (Fade-in with upward motion)

**1. Urgency Card (Hero element)**
- Large glowing pill badge (Emergency/Urgent/Routine) with color-coded glow effects (red/orange/green)
- Short explanation text below

**2. Specialty Card**
- Minimal card with label + recommended specialty value

**3. Providers Grid**
- 3-column responsive grid (stacks on mobile)
- Each card: provider name, distance, open/closed status with dot indicator, insurance badge pill, "Directions" + "Call" action buttons
- Hover elevation effect on cards

**4. Pre-Visit Prep Card**
- Tinted background card with bullet list of preparation steps

## Interactions & Animations
- Cards fade in with slight upward motion (staggered)
- Hover lift on all cards
- Button press scale animation
- Input focus glow ring
- Smooth loading → results transition
- All using Tailwind + CSS keyframes

## Design System Updates
- Add Inter font via Google Fonts
- Soft blue accent color
- Urgency color tokens (red/orange/green with glow variants)
- Extended shadow utilities for card elevation

## Data Flow
- Mock/simulated triage logic (no real backend) — maps symptom keywords to preset urgency levels, specialties, providers, and prep instructions
- Three mock provider entries with realistic data

## File Structure
- `src/pages/Index.tsx` — main page orchestrating all sections
- `src/components/Header.tsx` — minimal header with wordmark + language selector
- `src/components/SymptomInput.tsx` — hero input with mic/upload/send
- `src/components/LoadingState.tsx` — shimmer animation
- `src/components/UrgencyCard.tsx` — glowing urgency badge
- `src/components/SpecialtyCard.tsx` — recommended specialty
- `src/components/ProviderGrid.tsx` — provider cards grid
- `src/components/PreVisitPrep.tsx` — preparation instructions
- `src/lib/triage.ts` — mock symptom analysis logic

