import { useState } from "react";
import { Link } from "react-router-dom";
import { Car, LogIn, ShieldCheck, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { authLoginAction } from "@/domains/auth/action/auth-action";
import { useBaseContext } from "@/shared/contexts/base-context";
import { FIXED_COMPANY_SLUG } from "@/shared/lib/public-company";

/**
 * Login do painel da empresa. Fica dentro do BaseContextProvider: com sessão
 * ativa ele já manda para o /dashboard. No site de uma loja só entram os membros
 * dela; no da plataforma, o usuário escolhe a empresa em /select-workspace.
 */
const Login = () => {
  const { toast } = useToast();
  const { login } = useBaseContext();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    const resposta = await authLoginAction({ email: email.trim(), password });
    if (!resposta.ok || !resposta.data?.token) {
      toast({
        title: "Erro ao entrar",
        description: resposta.message || "Credenciais inválidas ou servidor indisponível.",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }
    toast({
      title: "Login realizado",
      description: FIXED_COMPANY_SLUG ? "Abrindo o painel da loja." : "Selecione a empresa para continuar.",
    });
    await login(resposta.data.token, resposta.data.user);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -left-10 -top-20 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
        <div className="absolute right-0 bottom-0 h-80 w-80 rounded-full bg-accent/20 blur-3xl" />
      </div>

      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
        <div className="grid w-full max-w-5xl grid-cols-1 gap-10 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-3 rounded-full bg-white/5 px-4 py-2 text-sm backdrop-blur">
              <Sparkles className="h-4 w-4 text-accent" />
              <span>Portal administrativo</span>
            </div>

            <div className="space-y-4">
              <h1 className="text-4xl font-bold leading-tight lg:text-5xl">
                Acesso ao <span className="text-accent">Dashboard</span>
              </h1>
              <p className="text-base text-white/80">
                Gerencie estoque, banners e configurações da plataforma com segurança.
                Entre com seu usuário para continuar.
              </p>
            </div>

            <div className="grid gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
              <div className="flex items-center gap-3 text-white/80">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <span>Autenticação segura via JWT</span>
              </div>
              <div className="flex items-center gap-3 text-white/80">
                <Car className="h-5 w-5 text-accent" />
                <span>Gerencie veículos, banners e identidade visual</span>
              </div>
            </div>
          </div>

          <Card className="border-border/80 bg-slate-950/70 text-foreground shadow-2xl backdrop-blur">
            <CardHeader className="space-y-1">
              <CardTitle className="text-2xl">Entrar</CardTitle>
              <CardDescription>Use as credenciais do seu usuário administrador.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-foreground" htmlFor="email">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu-email@empresa.com"
                    required
                    className="bg-slate-900/80 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-foreground" htmlFor="password">
                    Senha
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="bg-slate-900/80 text-white"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-gradient-accent text-base"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <LogIn className="h-4 w-4 animate-pulse" />
                      Entrando...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <LogIn className="h-4 w-4" />
                      Acessar painel
                    </span>
                  )}
                </Button>

                <Separator className="bg-border/60" />

                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>Dúvidas? Fale com o suporte.</span>
                  <Link to="/" className="text-accent hover:underline">
                    Voltar ao site
                  </Link>
                </div>
                {!FIXED_COMPANY_SLUG && (
                  <div className="text-center text-xs text-muted-foreground">
                    Administra a plataforma?{" "}
                    <Link to="/login-admin" className="text-accent hover:underline">
                      Acesso administrativo
                    </Link>
                  </div>
                )}
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Login;
