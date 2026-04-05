/**
 * Traverse Health API Client
 * Communicates with the Jac backend server
 */

const API_BASE = import.meta.env.VITE_API_URL || '/api';

// ─── Backend response types ─────────────────────────────────
export interface BackendProvider {
  name: string;
  organization: string;
  specialty: string;
  phone: string;
  address: string;
  directions_url: string;
}

export interface BackendSessionResult {
  urgency: string;     // EMERGENCY | URGENT_CARE | PRIMARY_CARE | SPECIALIST | TELEHEALTH
  specialty: string;
  summary: string;
  prep: string;
  providers: BackendProvider[];
  language: string;
}

// ─── API call ───────────────────────────────────────────────
export async function runTraverse(
  rawInput: string,
  language: string = 'English',
  insurance: string = '',
  location: string = 'Ann Arbor, Michigan'
): Promise<BackendSessionResult> {
  const response = await fetch(`${API_BASE}/run_traverse`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      raw_input: rawInput,
      language,
      insurance,
      location,
    }),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();

  // Jac v0.13.5 envelope: { ok, data: { result: ..., reports: [...] } }
  if (data?.data?.result) {
    return data.data.result as BackendSessionResult;
  }
  if (data.returns) {
    return data.returns as BackendSessionResult;
  }
  if (data.reports && data.reports.length > 0) {
    return data.reports[0] as BackendSessionResult;
  }
  // Direct response format
  if (data.urgency) {
    return data as BackendSessionResult;
  }

  throw new Error('Unexpected API response format');
}

// ─── Conversational triage types ────────────────────────────
export interface BackendChatResponse {
  message: string;
  is_complete: boolean;
  result: BackendSessionResult;
}

// ─── Conversational triage call ─────────────────────────────
export async function triageChat(
  messages: Array<{ role: string; content: string }>,
  profile: Record<string, string>,
  docs: Record<string, boolean>
): Promise<BackendChatResponse> {
  const response = await fetch(`${API_BASE}/triage_chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, profile, docs }),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  console.log('[triageChat] raw response:', JSON.stringify(data));

  // Unwrap jac server envelope — try every known format
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let payload: any = data;
  if (data !== null && typeof data === 'object') {
    // Jac v0.13.5 envelope: { ok, data: { result: ..., reports: [...] } }
    if ('data' in data && data.data && typeof data.data === 'object' && 'result' in data.data)
      payload = data.data.result;
    else if ('returns' in data)                             payload = data.returns;
    else if (Array.isArray(data.reports) && data.reports.length > 0) payload = data.reports[0];
  }

  if (!payload || typeof payload !== 'object') {
    throw new Error(`Empty or non-object payload: ${JSON.stringify(data)}`);
  }

  // Construct explicitly so missing/null fields don't blow up downstream
  return {
    message:     typeof payload.message     === 'string'  ? payload.message     : '',
    is_complete: typeof payload.is_complete === 'boolean' ? payload.is_complete : false,
    result:      (payload.result ?? {})                   as BackendSessionResult,
  };
}

// ─── Health check ───────────────────────────────────────────
export async function checkBackendHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/run_traverse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        raw_input: 'health check',
        language: 'English',
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}
