import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { RegisterPayload, Role, User } from "@/types";
import { authService, AUTH_TOKEN_KEY, AUTH_USER_KEY } from "@/services/api";

interface AuthCtx {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: RegisterPayload) => Promise<User>;
  refreshUser: () => Promise<User | null>;
  logout: () => void;
  hasRole: (...roles: Role[]) => boolean;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    const cachedUser = localStorage.getItem(AUTH_USER_KEY);

    if (cachedUser) {
      try {
        setUser(JSON.parse(cachedUser));
      } catch {
        localStorage.removeItem(AUTH_USER_KEY);
      }
    }

    if (!token) {
      setLoading(false);
      return;
    }

    authService
      .getMe()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const response = await authService.login(email.trim().toLowerCase(), password);
    setUser(response.user);
    return response.user;
  };

  const register = async (data: RegisterPayload) => {
    const response = await authService.register({ ...data, email: data.email.trim().toLowerCase() });
    setUser(response.user);
    return response.user;
  };

  const refreshUser = async () => {
    try {
      const currentUser = await authService.getMe();
      setUser(currentUser);
      return currentUser;
    } catch {
      setUser(null);
      return null;
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const hasRole = (...roles: Role[]) => !!user && roles.includes(user.role);

  return (
    <Ctx.Provider value={{ user, loading, login, register, refreshUser, logout, hasRole }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export const roleLabel: Record<Role, string> = {
  EMPLOYEE: "Funcionário",
  HR: "RH",
  MANAGER: "Gestor",
  FINANCE: "Financeiro",
  ADMIN: "Administrador",
};
