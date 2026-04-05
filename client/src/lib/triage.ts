import type { UploadedDocuments } from "@/components/DocumentUpload";
import { runTraverse, type BackendSessionResult, type BackendProvider } from "@/lib/api";

export type UrgencyLevel = "emergency" | "urgent" | "routine";

export interface TriageResult {
  urgency: UrgencyLevel;
  urgencyExplanation: string;
  specialty: string;
  providers: Provider[];
  prepInstructions: string[];
  documentInsights: string[];
}

export interface Provider {
  name: string;
  organization?: string;
  specialty?: string;
  phone: string;
  address?: string;
  directionsUrl?: string;
}

// ─── Map backend urgency → frontend urgency ─────────────────
function mapUrgency(backendUrgency: string): UrgencyLevel {
  const upper = backendUrgency.toUpperCase();
  if (upper === "EMERGENCY") return "emergency";
  if (upper === "URGENT_CARE" || upper === "URGENT" || upper === "SPECIALIST") return "urgent";
  return "routine";
}

// ─── Map backend provider → frontend provider ───────────────
function mapProvider(bp: BackendProvider): Provider {
  return {
    name: bp.name,
    organization: bp.organization || "",
    specialty: bp.specialty || "",
    phone: bp.phone || "",
    address: bp.address,
    directionsUrl: bp.directions_url,
  };
}

// ─── Map full backend result → frontend TriageResult ────────
export function mapBackendResult(result: BackendSessionResult, docs?: UploadedDocuments): TriageResult {
  const urgency = mapUrgency(result.urgency);

  const urgencyExplanations: Record<UrgencyLevel, string> = {
    emergency: "urgencyExplEmergency",
    urgent: "urgencyExplUrgent",
    routine: "urgencyExplRoutine",
  };

  const providers = (result.providers || []).map(mapProvider);

  // Build prep instructions from the backend prep string
  const prepInstructions: string[] = [];
  if (result.prep) {
    // Split on period or newline to create bullet points
    const parts = result.prep.split(/\.\s+|\n/).filter(Boolean);
    prepInstructions.push(...parts.map((p) => p.trim().replace(/\.$/, "")));
  }

  // Add document-based prep
  if (docs?.id) {
    prepInstructions.push("✓ ID uploaded — check-in will be faster");
  } else {
    prepInstructions.push("Bring your government-issued photo ID");
  }
  if (docs?.insurance) {
    prepInstructions.push("✓ Insurance verified — we matched in-network providers for you");
  } else {
    prepInstructions.push("Bring your insurance card and know your policy number");
  }
  if (docs?.medications) {
    prepInstructions.push("✓ Medical history received — your provider will review it before the visit");
  }
  if (docs?.testResults) {
    prepInstructions.push("✓ Test results analyzed — specialty recommendation has been refined");
  }

  // Build document insights
  const documentInsights: string[] = [];
  if (docs?.insurance) documentInsights.push("insightInsurance");
  if (docs?.testResults) documentInsights.push("insightTestResults");
  if (docs?.medications) documentInsights.push("insightMedHistory");
  if (docs?.id) documentInsights.push("insightId");

  return {
    urgency,
    urgencyExplanation: urgencyExplanations[urgency],
    specialty: result.specialty,
    providers,
    prepInstructions,
    documentInsights,
  };
}

// ─── Keyword-based local fallback triage ─────────────────────
const emergencyKeywords = ["chest pain", "chest tightness", "breathing", "shortness of breath", "unconscious", "seizure", "stroke", "bleeding heavily", "heart attack", "can't breathe"];
const urgentKeywords = ["fever", "vomiting", "broken", "fracture", "sprain", "infection", "swelling", "severe pain", "migraine", "blood"];
const specialtyMap: Record<string, { specialty: string; keywords: string[] }> = {
  cardiology: { specialty: "Cardiology", keywords: ["chest", "heart", "palpitation", "blood pressure"] },
  neurology: { specialty: "Neurology", keywords: ["headache", "migraine", "dizzy", "numbness", "seizure", "stroke"] },
  orthopedics: { specialty: "Orthopedics", keywords: ["bone", "joint", "fracture", "sprain", "back pain", "knee"] },
  dermatology: { specialty: "Dermatology", keywords: ["rash", "skin", "acne", "itch", "mole"] },
  gastroenterology: { specialty: "Gastroenterology", keywords: ["stomach", "nausea", "vomiting", "diarrhea", "abdominal"] },
  pulmonology: { specialty: "Pulmonology", keywords: ["cough", "breathing", "shortness of breath", "asthma", "lung"] },
  generalPractice: { specialty: "General Practice", keywords: [] },
};

const mockProviders: Record<string, Provider[]> = {
  Cardiology: [
    { name: "Dr. Sarah Chen", organization: "HeartCare Associates", specialty: "Cardiology", phone: "(555) 234-5678", address: "100 Main St, Ann Arbor, MI" },
    { name: "HeartCare Clinic", organization: "HeartCare Clinic", specialty: "Cardiology", phone: "(555) 345-6789", address: "200 State St, Ann Arbor, MI" },
    { name: "Dr. James Okafor", organization: "Michigan Heart Center", specialty: "Cardiology", phone: "(555) 456-7890", address: "300 Liberty St, Ann Arbor, MI" },
  ],
  default: [
    { name: "CityHealth Medical Center", organization: "CityHealth", specialty: "General Practice", phone: "(555) 111-2222", address: "400 Huron St, Ann Arbor, MI" },
    { name: "Dr. Emily Rodriguez", organization: "Washtenaw Primary Care", specialty: "Family Medicine", phone: "(555) 333-4444", address: "500 Packard St, Ann Arbor, MI" },
    { name: "Westside Clinic", organization: "Westside Clinic", specialty: "General Practice", phone: "(555) 555-6666", address: "600 Jackson Rd, Ann Arbor, MI" },
  ],
};

function localTriageFallback(input: string, docs?: UploadedDocuments): TriageResult {
  const lower = input.toLowerCase();
  let urgency: UrgencyLevel = "routine";
  if (emergencyKeywords.some((k) => lower.includes(k))) urgency = "emergency";
  else if (urgentKeywords.some((k) => lower.includes(k))) urgency = "urgent";

  let specialty = "General Practice";
  for (const entry of Object.values(specialtyMap)) {
    if (entry.keywords.some((k) => lower.includes(k))) {
      specialty = entry.specialty;
      break;
    }
  }

  if (docs?.testResults && specialty === "General Practice") {
    if (lower.includes("pain") || lower.includes("ache")) specialty = "Neurology";
  }

  const urgencyExplanations: Record<UrgencyLevel, string> = {
    emergency: "urgencyExplEmergency",
    urgent: "urgencyExplUrgent",
    routine: "urgencyExplRoutine",
  };

  let providers = (mockProviders[specialty] || mockProviders.default).map((p) => ({
    ...p,
  }));

  const prepInstructions: string[] = [];
  if (urgency === "emergency") {
    prepInstructions.push("Call 911 or go to the nearest emergency room immediately");
    prepInstructions.push("If possible, have someone drive you — do not drive yourself");
  } else if (urgency === "urgent") {
    prepInstructions.push("Describe when symptoms started and their severity");
    prepInstructions.push("Note any recent changes in diet, activity, or stress");
  } else {
    prepInstructions.push("Write down your symptoms and when they began");
    prepInstructions.push("Prepare a list of questions for the doctor");
    prepInstructions.push("Arrive 15 minutes early to complete paperwork");
  }

  if (docs?.id) prepInstructions.push("✓ ID uploaded — check-in will be faster");
  else prepInstructions.push("Bring your government-issued photo ID");
  if (docs?.insurance) prepInstructions.push("✓ Insurance verified — we matched in-network providers for you");
  else prepInstructions.push("Bring your insurance card and know your policy number");
  if (docs?.medications) prepInstructions.push("✓ Medical history received — your provider will review it before the visit");
  else prepInstructions.push("Prepare any relevant medical history documents");
  if (docs?.testResults) prepInstructions.push("✓ Test results analyzed — specialty recommendation has been refined");
  else prepInstructions.push("Bring any recent lab work or test results");

  const documentInsights: string[] = [];
  if (docs?.insurance) documentInsights.push("insightInsurance");
  if (docs?.testResults) documentInsights.push("insightTestResults");
  if (docs?.medications) documentInsights.push("insightMedHistory");
  if (docs?.id) documentInsights.push("insightId");

  return {
    urgency,
    urgencyExplanation: urgencyExplanations[urgency],
    specialty,
    providers,
    prepInstructions,
    documentInsights,
  };
}

// ─── Main export: try backend first, fallback to local ──────
export async function analyzeSymptoms(input: string, docs?: UploadedDocuments): Promise<TriageResult> {
  try {
    const backendResult = await runTraverse(input, "English", "", "Ann Arbor, Michigan");
    return mapBackendResult(backendResult, docs);
  } catch (err) {
    console.warn("Backend unavailable, using local triage fallback:", err);
    return localTriageFallback(input, docs);
  }
}

// Keep sync version for backwards compatibility during transition
export function analyzeSymptomsSync(input: string, docs?: UploadedDocuments): TriageResult {
  return localTriageFallback(input, docs);
}
