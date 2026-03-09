export type SessionUser = {
  name: string;
  email: string;
};

type StoredUser = SessionUser & {
  password: string;
};

const USERS_KEY = "invoice-mix-auth-users";
const SESSION_KEY = "invoice-mix-auth-session";

const canUseStorage = () => typeof window !== "undefined";

const normaliseEmail = (email: string) => email.trim().toLowerCase();

const readUsers = (): StoredUser[] => {
  if (!canUseStorage()) {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as StoredUser[];
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (user) =>
        typeof user?.name === "string" &&
        typeof user?.email === "string" &&
        typeof user?.password === "string"
    );
  } catch {
    return [];
  }
};

const writeUsers = (users: StoredUser[]) => {
  if (!canUseStorage()) {
    return;
  }
  window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const registerUser = (
  name: string,
  email: string,
  password: string
): { ok: true; user: SessionUser } | { ok: false; error: string } => {
  const cleanName = name.trim();
  const cleanEmail = normaliseEmail(email);
  if (!cleanName || !cleanEmail || !password) {
    return { ok: false, error: "Please complete all required fields." };
  }

  const users = readUsers();
  const alreadyExists = users.some((user) => normaliseEmail(user.email) === cleanEmail);
  if (alreadyExists) {
    return { ok: false, error: "An account with this email already exists." };
  }

  const nextUser: StoredUser = { name: cleanName, email: cleanEmail, password };
  writeUsers([...users, nextUser]);
  return { ok: true, user: { name: nextUser.name, email: nextUser.email } };
};

export const signInUser = (
  email: string,
  password: string
): { ok: true; user: SessionUser } | { ok: false; error: string } => {
  const cleanEmail = normaliseEmail(email);
  const user = readUsers().find((record) => normaliseEmail(record.email) === cleanEmail);
  if (!user || user.password !== password) {
    return { ok: false, error: "Invalid email or password." };
  }
  return { ok: true, user: { name: user.name, email: user.email } };
};

export const saveSession = (user: SessionUser) => {
  if (!canUseStorage()) {
    return;
  }
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
};

export const loadSession = (): SessionUser | null => {
  if (!canUseStorage()) {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as SessionUser;
    if (typeof parsed?.name !== "string" || typeof parsed?.email !== "string") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
};

export const clearSession = () => {
  if (!canUseStorage()) {
    return;
  }
  window.localStorage.removeItem(SESSION_KEY);
};
