import { useState, useEffect } from "react";
import { ArrowDownRight, ArrowUpRight, MousePointerClick, ShoppingBag, Users, FileText } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
  LineChart,
  Line,
} from "recharts";
import api from "@/lib/api";

const COLORS = ["hsl(var(--primary))", "hsl(var(--accent))", "hsl(262 50% 70%)", "hsl(282 50% 70%)"];

const Analytics = () => {
  const [resumoKpis, setResumoKpis] = useState([]);
  const [produtosMaisAcessados, setProdutosMaisAcessados] = useState([]);
  const [clientesEOrcamentos, setClientesEOrcamentos] = useState([]);
  const [vendasEAcessos, setVendasEAcessos] = useState([]);
  const canaisAcesso = [];

  const fetchData = () => {
    // Buscar KPIs
    api.get('/api/analytics/kpis')
      .then(res => {
        const data = res.data;
        setResumoKpis([
          { title: "Receita em vendas", value: `R$ ${(data.receita / 100).toLocaleString('pt-BR')}`, change: data.receitaChange, helper: "vs. último mês", icon: ShoppingBag, trend: "up" as const },
          { title: "Acessos únicos", value: data.acessos.toLocaleString('pt-BR'), change: data.acessosChange, helper: "nas últimas 4 semanas", icon: MousePointerClick, trend: "up" as const },
          { title: "Orçamentos recebidos", value: data.orcamentos.toString(), change: data.orcamentosChange, helper: "mês atual", icon: FileText, trend: "up" as const },
          { title: "Novos clientes", value: data.novosClientes.toString(), change: data.clientesChange, helper: "mês atual", icon: Users, trend: "up" as const },
        ]);
      })
      .catch(() => console.log('Erro ao carregar KPIs'));

    // Buscar produtos
    api.get('/api/analytics/produtos-top')
      .then(res => {
        setProdutosMaisAcessados(res.data);
      })
      .catch(() => console.log('Erro ao carregar produtos'));

    // Buscar clientes e orçamentos (sempre do banco)
    api.get('/api/analytics/clientes-orcamentos')
      .then(res => setClientesEOrcamentos(res.data))
      .catch(() => console.log('Erro ao carregar dados mensais'));

    // Buscar dados semanais
    api.get('/api/analytics/vendas-acessos-semanal')
      .then(res => setVendasEAcessos(res.data))
      .catch(() => console.log('Erro ao carregar dados semanais'));
  };

  useEffect(() => {
    fetchData();
  }, []);
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <p className="text-sm uppercase tracking-[0.2em] text-primary font-semibold">Painel de métricas</p>
        <div className="flex flex-col gap-1">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Performance comercial e digital</h2>
          <p className="text-muted-foreground">
            Acompanhe vendas, acessos, orçamentos e clientes em um painel unificado.
          </p>
        </div>
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
        {resumoKpis.map((item) => {
          const Icon = item.icon;
          const isDown = item.trend === "down";
          return (
            <Card key={item.title} className="relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
              <CardHeader className="relative">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-sm text-muted-foreground">{item.title}</CardTitle>
                  <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <div className="text-3xl font-bold">{item.value}</div>
                <div className="flex items-center gap-2 text-sm">
                  <span className={`flex items-center gap-1 ${isDown ? "text-red-500" : "text-green-600"}`}>
                    {isDown ? <ArrowDownRight className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                    {item.change}
                  </span>
                  <span className="text-muted-foreground">{item.helper}</span>
                </div>
              </CardHeader>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-4 grid-cols-1">
        <Card>
          <CardHeader>
            <CardTitle>Vendas x Acessos x Orçamentos</CardTitle>
            <CardDescription>Evolução semanal e relação entre interesse e conversão</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={vendasEAcessos} margin={{ left: 5, right: 5, top: 5, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="semana" fontSize={9} />
                <YAxis fontSize={9} />
                <Tooltip />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="acessos"
                  name="Acessos"
                  stroke="hsl(var(--primary))"
                  fill="hsl(var(--primary))"
                  fillOpacity={0.2}
                />
                <Area
                  type="monotone"
                  dataKey="orcamentos"
                  name="Orçamentos"
                  stroke="hsl(var(--accent))"
                  fill="hsl(var(--accent))"
                  fillOpacity={0.25}
                />
                <Area
                  type="monotone"
                  dataKey="vendas"
                  name="Vendas"
                  stroke="hsl(142 60% 45%)"
                  fill="hsl(142 60% 45%)"
                  fillOpacity={0.2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        
        {/*
        <Card>
          <CardHeader>
            <CardTitle>Origem dos acessos</CardTitle>
            <CardDescription>Mix de canais na última janela</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={canaisAcesso}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {canaisAcesso.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        */}
      </div>

      <div className="grid gap-4 grid-cols-1">
        <Card>
          <CardHeader>
            <CardTitle>Produtos mais acessados</CardTitle>
            <CardDescription>Engajamento por produto, com orçamentos e vendas</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={produtosMaisAcessados} layout="vertical" margin={{ left: 10, right: 5, top: 5, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" fontSize={12} />
                <YAxis dataKey="nome" type="category" fontSize={8} width={70} />
                <Tooltip />
                <Legend />
                <Bar dataKey="acessos" name="Acessos" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                <Bar dataKey="orcamentos" name="Orçamentos" fill="hsl(var(--accent))" radius={[0, 4, 4, 0]} />
                <Bar dataKey="vendas" name="Vendas" fill="hsl(142 60% 45%)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Clientes e orçamentos</CardTitle>
            <CardDescription>Novos clientes vs. orçamentos por mês</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={clientesEOrcamentos} margin={{ left: 5, right: 5, top: 5, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mes" fontSize={9} />
                <YAxis fontSize={9} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="orcamentos" name="Orçamentos" stroke="hsl(var(--accent))" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="novosClientes" name="Novos clientes" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Analytics;
