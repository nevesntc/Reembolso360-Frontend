import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, BriefcaseBusiness, UserRound, UsersRound, Wallet, ShieldCheck, BarChart3, Receipt } from "lucide-react";
import { toast } from "sonner";
import { AuthProvider, useAuth } from "@/lib/auth";

export const Route = createFileRoute("/login")({
  component: () => (
    <AuthProvider>
      <LoginPage />
    </AuthProvider>
  ),
});

const demoUsers = [
  { email: "admin@demo.com", role: "Administradora", description: "Visão geral e gestão", icon: ShieldCheck },
  { email: "employee@demo.com", role: "Colaborador", description: "Criação de solicitações", icon: UserRound },
  { email: "hr@demo.com", role: "RH", description: "Análise de comprovantes", icon: UsersRound },
  { email: "manager@demo.com", role: "Gestor", description: "Aprovação gerencial", icon: BriefcaseBusiness },
  { email: "finance@demo.com", role: "Financeiro", description: "Pagamentos e baixa", icon: Wallet },
];

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Login realizado com sucesso.");
      navigate({ to: "/dashboard" });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const loginAs = async (demoEmail: string) => {
    setError("");
    setLoading(true);
    try {
      await login(demoEmail, "123456");
      toast.success("Login demo realizado.");
      navigate({ to: "/dashboard" });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-sidebar p-12 text-sidebar-foreground lg:flex">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background:
              "radial-gradient(circle at 20% 20%, oklch(0.52 0.18 258 / 0.55), transparent 40%), radial-gradient(circle at 80% 70%, oklch(0.65 0.13 230 / 0.4), transparent 45%)",
          }}
        />
        <div className="relative z-10 flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Wallet className="h-5 w-5" />
          </div>
          <p className="text-xl font-semibold tracking-tight text-white">
            Reembolso<span className="text-primary">360</span>
          </p>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <h1 className="text-4xl font-semibold leading-tight text-white">
            Gestão de reembolsos corporativos, do envio ao pagamento.
          </h1>
          <p className="text-sidebar-foreground/80">
            Centralize solicitações, acelere aprovações e acompanhe pagamentos em tempo real com uma experiência pensada para times modernos.
          </p>
          <ul className="space-y-3 text-sm">
            {[
              { icon: Receipt, label: "Solicitações com comprovante anexado" },
              { icon: ShieldCheck, label: "Aprovações por RH, gestor e financeiro" },
              { icon: BarChart3, label: "Dashboards de gastos e produtividade" },
            ].map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
                  <Icon className="h-4 w-4 text-white" />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-sidebar-foreground/60">
          © {new Date().getFullYear()} Reembolso360 · Plataforma corporativa
        </p>
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md space-y-8">
          <div className="flex items-center gap-2 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Wallet className="h-5 w-5" />
            </div>
            <p className="text-xl font-semibold tracking-tight">
              Reembolso<span className="text-primary">360</span>
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Acesse sua conta</h2>
            <p className="mt-1 text-sm text-muted-foreground">Use seu e-mail corporativo para entrar.</p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">E-mail</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="h-11 w-full rounded-lg border bg-card px-3 text-sm outline-none ring-primary/20 focus:ring-2"
                placeholder="voce@empresa.com"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Senha</label>
                <button
                  type="button"
                  onClick={() => toast.info("Recuperação de senha indisponível no ambiente demo.")}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Esqueci minha senha
                </button>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="h-11 w-full rounded-lg border bg-card px-3 text-sm outline-none ring-primary/20 focus:ring-2"
                placeholder="Digite sua senha"
              />
            </div>
            {error && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
            >
              {loading ? "Entrando..." : <>Entrar <ArrowRight className="h-4 w-4" /></>}
            </button>
          </form>

          <div>
            <div className="mb-3 flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs uppercase tracking-wide text-muted-foreground">Acessos de demonstração</span>
              <div className="h-px flex-1 bg-border" />
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {demoUsers.map(user => {
                const Icon = user.icon;
                return (
                  <button
                    key={user.email}
                    type="button"
                    disabled={loading}
                    onClick={() => loginAs(user.email)}
                    aria-label={`Entrar como ${user.role}`}
                    className="group flex items-center justify-between gap-3 rounded-xl border bg-card px-3 py-3 text-left text-sm transition hover:-translate-y-0.5 hover:border-primary hover:bg-primary-soft/50 hover:shadow-card disabled:translate-y-0 disabled:opacity-60"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="min-w-0">
                        <p className="font-medium">Entrar como {user.role}</p>
                        <p className="text-xs text-muted-foreground">{user.description}</p>
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-center text-xs text-muted-foreground">Credenciais documentadas no README do projeto.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
