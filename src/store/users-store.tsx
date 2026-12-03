import { createContext, useContext, useState, type ReactNode } from "react";

export type UserRole = "admin" | "usuario";
/** Every person is a "usuário"; `isAdmin` additionally lets them manage access. */
export interface AppUser { id: string; name: string; email: string; isAdmin: boolean; active: boolean; lastAccess: string; }

const INITIAL: AppUser[] = [
  { id: "u1", name: "Joana Valença", email: "joana@exemplo.com", isAdmin: true, active: true, lastAccess: "17/11/2026" },
  { id: "u2", name: "Rafael Valença", email: "rafael@exemplo.com", isAdmin: false, active: true, lastAccess: "15/11/2026" },
  { id: "u3", name: "Lia Moraes", email: "lia@exemplo.com", isAdmin: false, active: false, lastAccess: "02/10/2026" },
];

interface UsersCtx {
  users: AppUser[]; currentId: string; current: AppUser;
  /** Profile the current person is using right now. */
  mode: UserRole; setMode: (m: UserRole) => void; canManage: boolean;
  setCurrent: (id: string) => void;
  addUser: (u: Omit<AppUser, "id" | "lastAccess">) => void;
  updateUser: (id: string, patch: Partial<AppUser>) => void;
  removeUser: (id: string) => void;
  /** Simulated session — no real authentication in this prototype stage. */
  signedIn: boolean;
  signIn: (email: string, password: string) => string | null;
  signOut: () => void;
}
const Ctx = createContext<UsersCtx | null>(null);

export function UsersProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState(INITIAL);
  const [currentId, setCurrentId] = useState("u1");
  const [modeState, setModeState] = useState<UserRole>("admin");
  const [signedIn, setSignedIn] = useState(false);
  const current = users.find((u) => u.id === currentId) ?? users[0]!;
  const mode: UserRole = current.isAdmin ? modeState : "usuario";
  const value: UsersCtx = {
    users, currentId, current, mode, canManage: mode === "admin",
    setMode: (m) => setModeState(m),
    setCurrent: (id) => { setCurrentId(id); setModeState(users.find((u) => u.id === id)?.isAdmin ? "admin" : "usuario"); },
    addUser: (u) => setUsers((l) => [...l, { ...u, id: `u${Date.now()}`, lastAccess: "Nunca acessou" }]),
    updateUser: (id, patch) => setUsers((l) => l.map((u) => (u.id === id ? { ...u, ...patch } : u))),
    removeUser: (id) => setUsers((l) => l.filter((u) => u.id !== id)),
    signedIn,
    signIn: (email, password) => {
      const u = users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
      if (!u) return "Não encontramos uma conta com este e-mail.";
      if (!u.active) return "Este acesso está desativado. Fale com um administrador.";
      if (password.length < 4) return "Senha incorreta. Tente novamente.";
      setCurrentId(u.id); setModeState(u.isAdmin ? "admin" : "usuario"); setSignedIn(true);
      return null;
    },
    signOut: () => setSignedIn(false),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function useUsers() { const c = useContext(Ctx); if (!c) throw new Error("useUsers outside UsersProvider"); return c; }
export const initials = (n: string) => n.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("");
export const ROLE_LABEL: Record<UserRole, string> = { admin: "Administrador", usuario: "Usuário" };
