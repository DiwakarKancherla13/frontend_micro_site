import React, { createContext, useContext, useState, ReactNode } from "react";
import { api } from "../api/api";

// ─── Admin email constant ──────────────────────────────────────────────────
// Change this single constant if the admin email ever changes.
export const ADMIN_EMAIL = "admin@gmail.com";

// ─── Types ────────────────────────────────────────────────────────────────
export interface EvaluatorRecord {
  user_id: number;
  name: string;
  email: string;
  level: number;
  loan_id: string;
  case_id: string;
  loan_status: string;
  assigned_date: string;
  sla_date: string;
  ticket_close_date: string | null;
  id: number;
}

export type UserRole = "admin" | "evaluator";

interface AuthState {
  email: string;
  role: UserRole;
  evaluatorData: EvaluatorRecord | null;
  assignedLoanId: string | null;
  assignedCaseId: string | null;
}

interface AuthContextType extends AuthState {
  isAuthenticated: boolean;
  login: (email: string) => Promise<void>;
  logout: () => void;
}

// ─── Context ──────────────────────────────────────────────────────────────
const AuthContext = createContext<AuthContextType | null>(null);

const STORAGE_KEY = "usbank_auth";

function loadFromStorage(): AuthState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthState) : null;
  } catch {
    return null;
  }
}

// ─── Provider ─────────────────────────────────────────────────────────────
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState | null>(loadFromStorage);

  const login = async (email: string) => {
    const trimmed = email.trim().toLowerCase();

    // ── Admin shortcut ──────────────────────────────────────────────────
    if (trimmed === ADMIN_EMAIL) {
      const next: AuthState = {
        email: trimmed,
        role: "admin",
        evaluatorData: null,
        assignedLoanId: null,
        assignedCaseId: null,
      };
      setState(next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return;
    }

    // ── Evaluator: look up by email from backend ────────────────────────
    const res = await api.get<EvaluatorRecord[]>("/api/evaluator/");
    const list = Array.isArray(res.data) ? res.data : [];
    const record = list.find((e) => e.email?.trim().toLowerCase() === trimmed);

    if (!record) {
      throw new Error(
        `No evaluator account found for "${email}". Please contact your administrator.`,
      );
    }

    const next: AuthState = {
      email: trimmed,
      role: "evaluator",
      evaluatorData: record,
      assignedLoanId: record.loan_id ?? null,
      assignedCaseId: record.case_id ?? null,
    };
    setState(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const logout = () => {
    setState(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const value: AuthContextType = {
    email: state?.email ?? "",
    role: state?.role ?? "evaluator",
    evaluatorData: state?.evaluatorData ?? null,
    assignedLoanId: state?.assignedLoanId ?? null,
    assignedCaseId: state?.assignedCaseId ?? null,
    isAuthenticated: !!state,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// ─── Hook ─────────────────────────────────────────────────────────────────
export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
