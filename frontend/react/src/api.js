// Backend connection. Set VITE_API_URL in a .env file, e.g.
//   VITE_API_URL=https://api.yourdomain.co.ke
// With no URL set, the app runs in demo mode (no real accounts).
const BASE = import.meta.env.VITE_API_URL || "";
const KEY = "stockbridge_session";

export const ROLES = ["Patient", "Pharmacist", "Administrator"];

export const loadSession = () => {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
};
export const saveSession = (s) => localStorage.setItem(KEY, JSON.stringify(s));
export const clearSession = () => localStorage.removeItem(KEY);

export const initials = (name = "") =>
  name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "?";

// Backend roles are uppercase; the UI uses these labels.
const ROLE_MAP = { PHARMACIST: "Pharmacist", ADMIN: "Administrator", PATIENT: "Patient" };

// Adjust the field names here if your backend answers differently.
function normalise(data) {
  const u = data.user || data;
  return {
    token: data.token || data.accessToken || null,
    user: {
      name: u.name || u.fullName || u.username || "there",
      role: ROLE_MAP[u.role] || u.role || "Patient",
      id: u.id || u._id || null,
    },
  };
}

// ---- Demo mode (no backend): accounts live in this browser only. ----
// Sign up first; login checks email + password and the role comes from the account.
const DEMO_KEY = "stockbridge_demo_users";
export const DEMO_ADMIN = { email: "admin@stockbridge.demo", password: "Admin1234" };

const demoUsers = () => {
  try { return JSON.parse(localStorage.getItem(DEMO_KEY)) || []; } catch { return []; }
};
async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function demoPost(path, body) {
  const email = (body.identifier || "").trim().toLowerCase();
  if (path === "/auth/signup") {
    if (body.role === "Administrator") throw new Error("Admin accounts can't be created here.");
    const users = demoUsers();
    if (email === DEMO_ADMIN.email || users.some((u) => u.email === email))
      throw new Error("An account with that email already exists.");
    users.push({ name: body.name, email, hash: await sha256(body.password), role: body.role });
    localStorage.setItem(DEMO_KEY, JSON.stringify(users));
    return { token: "demo", user: { name: body.name, role: body.role } };
  }
  if (email === DEMO_ADMIN.email && body.password === DEMO_ADMIN.password)
    return { token: "demo", user: { name: "Demo Admin", role: "Administrator" } };
  const hash = await sha256(body.password);
  const found = demoUsers().find((u) => u.email === email && u.hash === hash);
  if (!found) throw new Error("Invalid email or password.");
  return { token: "demo", user: { name: found.name, role: found.role } };
}

async function post(path, body) {
  if (!BASE) return demoPost(path, body);
  // Patients use the public search and have no database account: guest session only.
  if (path === "/auth/signup" && body.role === "Patient") {
    return { token: null, user: { name: body.name, role: "Patient" } };
  }
  // Backend logs in with email.
  if (body.identifier) body = { ...body, email: body.identifier };
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Can't reach the server. Check your connection and try again.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || data.error || "Something went wrong. Try again.");
  return data;
}

export const login = async (b) => normalise(await post("/auth/login", b));
export const signup = async (b) => normalise(await post("/auth/signup", b));
export const isDemo = !BASE;
