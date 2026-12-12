import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { Loader2, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { authLoginAdminAction } from "@/domains/auth/action/auth-action";
import { saveTokenAuth } from "@/shared/lib";

const esquema = z.object({
  email: z.string().trim().min(1, "Informe o e-mail.").email("Digite um e-mail válido."),
  password: z.string().min(1, "Informe a senha."),
});

type FormLoginAdmin = z.infer<typeof esquema>;

/** Login do painel da plataforma (/admin), restrito a super admins. */
export default function PaginaLoginAdmin() {
  const navigate = useNavigate();
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const form = useForm<FormLoginAdmin>({
    resolver: zodResolver(esquema),
    defaultValues: { email: "", password: "" },
  });

  async function aoEnviar(valores: FormLoginAdmin) {
    const resposta = await authLoginAdminAction({ email: valores.email, password: valores.password });
    if (!resposta.ok || !resposta.data?.token) {
      toast.error(resposta.message || "Acesso restrito a administradores.");
      return;
    }
    await saveTokenAuth(resposta.data.token);
    toast.success(`Bem-vindo, ${resposta.data.user.name ?? "administrador"}!`);
    navigate("/admin/dashboard/companies", { replace: true });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-12">
      <div className="w-full max-w-sm">
        <span className="mb-6 grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground">
          <ShieldCheck className="size-5" aria-hidden />
        </span>
        <h1 className="text-2xl font-semibold">Acesso administrativo</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Restrito a administradores da plataforma.
        </p>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(aoEnviar)} className="mt-8 space-y-5" noValidate>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>E-mail</FormLabel>
                  <FormControl>
                    <Input {...field} type="email" autoComplete="email" placeholder="admin@catalogo.com" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Senha</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type={mostrarSenha ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="••••••••"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <button
              type="button"
              onClick={() => setMostrarSenha((v) => !v)}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              {mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
            </button>

            <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" aria-hidden />}
              Entrar
            </Button>
          </form>
        </Form>
      </div>
    </main>
  );
}
