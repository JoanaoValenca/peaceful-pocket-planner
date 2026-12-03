import { useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Sprout, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUsers, initials } from "@/store/users-store";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Entrar — Pote" },
      { name: "description", content: "Acesse o Pote e acompanhe contas, potes e reservas com tranquilidade." },
      { property: "og:title", content: "Entrar — Pote" },
      { property: "og:description", content: "Acesse o Pote e acompanhe contas, potes e reservas com tranquilidade." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { users, signIn } = useUsers();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) { setError("Informe e-mail e senha."); return; }
    setLoading(true); setError(null);
    setTimeout(() => {
      const err = signIn(email, password);
      setLoading(false);
      if (err) { setError(err); return; }
      toast.success("Bem-vinda de volta!");
      navigate({ to: "/" });
    }, 500);
  };

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-primary p-12 text-primary-foreground lg:flex">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-foreground/15"><Sprout className="h-5 w-5" /></div>
          <span className="font-display text-2xl font-medium">Pote</span>
        </div>
        <div className="max-w-md space-y-4">
          <h1 className="font-display text-4xl font-medium leading-tight">Seu dinheiro, separado com calma e clareza.</h1>
          <p className="text-primary-foreground/75">Veja o que está nas contas, o que já tem destino e o que está protegido — sem planilhas.</p>
        </div>
        <p className="text-xs text-primary-foreground/60">Protótipo · os dados exibidos são fictícios</p>
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-primary-foreground/5" />
      </aside>

      <main className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm animate-page-in space-y-8">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Sprout className="h-5 w-5" /></div>
            <span className="font-display text-2xl font-medium">Pote</span>
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-3xl font-medium tracking-tight">Entrar</h2>
            <p className="text-sm text-muted-foreground">Acesse sua conta para continuar.</p>
          </div>

          <form onSubmit={submit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" type="email" autoComplete="email" placeholder="voce@exemplo.com" className="h-11" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Senha</Label>
                <button type="button" className="text-xs text-primary hover:underline" onClick={() => toast.info("Enviaríamos um link de redefinição para o seu e-mail (simulação).")}>Esqueci minha senha</button>
              </div>
              <div className="relative">
                <Input id="password" type={show ? "text" : "password"} autoComplete="current-password" placeholder="••••••••" className="h-11 pr-10" value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Ocultar senha" : "Mostrar senha"} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            {error && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
            <Button type="submit" className="h-11 w-full" disabled={loading}>{loading && <Loader2 className="h-4 w-4 animate-spin" />}Entrar</Button>
          </form>

          <div className="space-y-3 rounded-xl border bg-card p-4">
            <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground"><ShieldCheck className="h-3.5 w-3.5" />Contas de demonstração · qualquer senha com 4+ caracteres</p>
            <div className="space-y-1">
              {users.map((u) => (
                <button key={u.id} type="button" onClick={() => { setEmail(u.email); setPassword("demo1234"); setError(null); }}
                  className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-muted">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sand text-xs font-semibold text-sand-foreground">{initials(u.name)}</div>
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{u.name}</p><p className="truncate text-[11px] text-muted-foreground">{u.email}</p></div>
                  <span className="text-[11px] text-muted-foreground">{!u.active ? "Desativado" : u.isAdmin ? "Admin" : "Usuário"}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
