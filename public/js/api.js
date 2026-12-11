// ============================================================================
// API Layer & Session State
// ============================================================================

const TOKEN_KEY = "ledger_token";
const USER_KEY = "ledger_user";
const ACTIVITY_KEY = "ledger_session_activity";

let memToken = sessionStorage.getItem(TOKEN_KEY) || null;
let memUser = null;

try {
  const rawUser = sessionStorage.getItem(USER_KEY);
  memUser = rawUser ? JSON.parse(rawUser) : null;
} catch {
  memUser = null;
}

export function getToken() {
  return memToken;
}

export function getUser() {
  return memUser;
}

export function setSession(user, token) {
  memUser = user || null;
  memToken = token || null;

  if (memToken) {
    sessionStorage.setItem(TOKEN_KEY, memToken);
  } else {
    sessionStorage.removeItem(TOKEN_KEY);
  }

  if (memUser) {
    sessionStorage.setItem(USER_KEY, JSON.stringify(memUser));
  } else {
    sessionStorage.removeItem(USER_KEY);
  }
}

export function clearSession() {
  memToken = null;
  memUser = null;
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

/**
 * Core fetch wrapper for Backend Ledger API.
 * Sends credentials, JSON headers, and Bearer token when present.
 */
export async function api(path, { method = "GET", body, isAuthRoute = false } = {}) {
  const headers = {
    "Content-Type": "application/json",
  };

  if (memToken) {
    headers.Authorization = `Bearer ${memToken}`;
  }

  const res = await fetch(path, {
    method,
    credentials: "include",
    cache: "no-store",
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!res.ok) {
    if (res.status === 401 && !isAuthRoute) {
      clearSession();
      window.location.hash = "#/login";
    }
    const err = new Error((data && data.message) || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

// ============================================================================
// Formatting Helpers
// ============================================================================

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

export function formatINR(value) {
  const num = Number(value);
  return inrFormatter.format(Number.isFinite(num) ? num : 0);
}

export function shortId(id) {
  if (!id || typeof id !== "string") return "------";
  return id.slice(-6).toUpperCase();
}

// ============================================================================
// Session Activity (Receipt Tape)
// Swap fetchActivity() for GET /api/transaction when the backend adds it.
// ============================================================================

export function recordSessionActivity(entry) {
  const list = getSessionActivity();
  list.unshift({
    id: entry.id || crypto.randomUUID(),
    type: entry.type || "DEBIT",
    amount: Number(entry.amount) || 0,
    fromAccount: entry.fromAccount || "",
    toAccount: entry.toAccount || "",
    status: entry.status || "COMPLETED",
    createdAt: entry.createdAt || new Date().toISOString(),
  });
  sessionStorage.setItem(ACTIVITY_KEY, JSON.stringify(list));
}

export function getSessionActivity() {
  try {
    const raw = sessionStorage.getItem(ACTIVITY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Future-proof activity loader.
 * Replace the body with `return (await api('/api/transaction')).transactions;`
 * once a list endpoint exists on the backend.
 */
export async function fetchActivity() {
  return getSessionActivity();
}

