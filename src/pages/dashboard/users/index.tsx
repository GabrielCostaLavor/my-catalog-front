import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { dashboardApi } from "@/lib/api";
import { useBaseContext } from "@/shared/contexts/base-context";

interface CompanyUser {
  id: number;
  name: string | null;
  email: string;
  super: boolean | null;
  role: { id: number; label: string } | null;
}

interface RoleOption {
  id: number;
  label: string;
}

const ROLE_LABELS: Record<string, string> = {
  super_admin: "Super admin",
  admin: "Administrador",
  seller: "Vendedor",
};

const initials = (name: string | null) =>
  (name ?? "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

const emptyForm = { name: "", email: "", password: "", roleId: "" };

/** Usuários da empresa atual (rotas /api/users portadas do vendas-api). */
const Users = () => {
  const { toast } = useToast();
  const { profile } = useBaseContext();
  const [users, setUsers] = useState<CompanyUser[]>([]);
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await dashboardApi.getUsers();
      setUsers(response.data?.data?.users ?? []);
    } catch {
      toast({ title: "Erro", description: "Não foi possível carregar os usuários.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void fetchUsers();
    void dashboardApi
      .getAssignableRoles()
      .then((response) => setRoles(response.data?.data ?? []))
      .catch(() => setRoles([]));
  }, [fetchUsers]);

  const openNew = () => {
    setForm(emptyForm);
    setOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.roleId) {
      toast({ title: "Perfil obrigatório", description: "Selecione o perfil do usuário.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const response = await dashboardApi.createUser({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        roleId: Number(form.roleId),
      });
      const body = response.data;
      if (body?.status && body.status >= 300) {
        toast({ title: "Erro ao criar usuário", description: body.message, variant: "destructive" });
        return;
      }
      toast({ title: "Usuário criado", description: `${form.email} já pode entrar no painel.` });
      setOpen(false);
      await fetchUsers();
    } catch (error: any) {
      const message = error?.response?.data?.message;
      toast({
        title: "Erro ao criar usuário",
        description: Array.isArray(message) ? message.join(", ") : message || "Verifique os dados.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (user: CompanyUser) => {
    if (!window.confirm(`Remover ${user.name ?? user.email} desta empresa?`)) return;
    try {
      await dashboardApi.deleteUser(user.id);
      toast({ title: "Usuário removido", description: user.email });
      await fetchUsers();
    } catch (error: any) {
      toast({
        title: "Erro ao remover usuário",
        description: error?.response?.data?.message || "Tente novamente.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Usuários</h2>
          <p className="text-muted-foreground">Quem tem acesso ao painel desta empresa.</p>
        </div>
        <Button onClick={openNew} className="gap-2 self-start sm:self-auto">
          <Plus className="h-4 w-4" />
          Novo usuário
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de usuários</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <p className="p-6 text-sm text-muted-foreground">Carregando usuários...</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Usuário</TableHead>
                    <TableHead>E-mail</TableHead>
                    <TableHead>Perfil</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white">
                            {initials(user.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{user.name ?? "—"}</span>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{user.email}</TableCell>
                      <TableCell>
                        <Badge variant={user.role?.label === "seller" ? "secondary" : "default"}>
                          {ROLE_LABELS[user.role?.label ?? ""] ?? user.role?.label ?? "—"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {user.id !== profile?.user?.id && (
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Remover ${user.email}`}
                            onClick={() => void handleRemove(user)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novo usuário</DialogTitle>
            <DialogDescription>O usuário entra no painel com o e-mail e a senha abaixo.</DialogDescription>
          </DialogHeader>
          <form id="new-user-form" onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="user-name">Nome</Label>
              <Input
                id="user-name"
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="user-email">E-mail</Label>
              <Input
                id="user-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="user-password">Senha</Label>
              <Input
                id="user-password"
                type="password"
                required
                minLength={6}
                placeholder="Mínimo 6 caracteres"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="user-role">Perfil</Label>
              <Select value={form.roleId} onValueChange={(value) => setForm((f) => ({ ...f, roleId: value }))}>
                <SelectTrigger id="user-role">
                  <SelectValue placeholder="Selecione o perfil" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((role) => (
                    <SelectItem key={role.id} value={String(role.id)}>
                      {ROLE_LABELS[role.label] ?? role.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </form>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" form="new-user-form" disabled={saving}>
              {saving ? "Salvando..." : "Criar usuário"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Users;
