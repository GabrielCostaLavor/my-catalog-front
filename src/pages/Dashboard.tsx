import { useQuery } from "@tanstack/react-query";
import { DollarSign, Users, TrendingUp, Activity, Package, Tag, Building, Settings } from "lucide-react";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { dashboardApi } from "@/lib/api";
import { useBrands } from "@/hooks/useBrands";
import { useCategories } from "@/hooks/useCategories";
import { useModels } from "@/hooks/useModels";
import { useProducts } from "@/hooks/useProducts";

const Dashboard = () => {
  const { data: products, isLoading: productsLoading } = useProducts({ page: 1, limit: 50 });

  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => dashboardApi.getUsers(),
  });

  const { data: brands, isLoading: brandsLoading } = useBrands({ page: 1, limit: 50 });

  const { data: categories, isLoading: categoriesLoading } = useCategories({ page: 1, limit: 50 });

  const { data: models, isLoading: modelsLoading } = useModels({ page: 1, limit: 50 });

  const { data: tags, isLoading: tagsLoading } = useQuery({
    queryKey: ['tags'],
    queryFn: () => dashboardApi.getTags({ page: 1, limit: 50 }),
  });

  // Calculate stats
  const totalProducts =
    (products?.data?.data as any)?.total ??
    (products?.data?.data as any)?.items?.length ??
    products?.data?.data?.length ??
    0;
  const totalUsers = users?.data?.length || 0;
  const totalBrands = brands?.data?.length || 0;
  const totalCategories = categories?.data?.length || 0;
  const totalModels = models?.data?.length || 0;
  const totalTags = tags?.data?.data?.total || 0;

  // Mock data for charts (pode ser substituído por dados reais depois)
  const revenueData = [
    { month: "Jan", revenue: 4200 },
    { month: "Fev", revenue: 3800 },
    { month: "Mar", revenue: 5100 },
    { month: "Abr", revenue: 4600 },
    { month: "Mai", revenue: 6200 },
    { month: "Jun", revenue: 5800 },
  ];

  const userGrowthData = [
    { month: "Jan", users: 120 },
    { month: "Fev", users: 185 },
    { month: "Mar", users: 245 },
    { month: "Abr", users: 310 },
    { month: "Mai", users: 390 },
    { month: "Jun", users: 475 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Visão Geral</h2>
        <p className="text-muted-foreground">Bem-vindo de volta! Veja o que está acontecendo hoje.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total de Produtos"
          value={productsLoading ? "..." : totalProducts.toString()}
          change="Dados ao vivo"
          icon={Package}
          trend="up"
        />
        <StatCard
          title="Total de Usuários"
          value={usersLoading ? "..." : totalUsers.toString()}
          change="Dados ao vivo"
          icon={Users}
          trend="up"
        />
        <StatCard
          title="Total de Marcas"
          value={brandsLoading ? "..." : totalBrands.toString()}
          change="Dados ao vivo"
          icon={Building}
          trend="up"
        />
        <StatCard
          title="Total de Categorias"
          value={categoriesLoading ? "..." : totalCategories.toString()}
          change="Dados ao vivo"
          icon={Tag}
          trend="up"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total de Modelos"
          value={modelsLoading ? "..." : totalModels.toString()}
          change="Dados ao vivo"
          icon={Settings}
          trend="up"
        />
        <StatCard
          title="Total de Tags"
          value={tagsLoading ? "..." : totalTags.toString()}
          change="Dados ao vivo"
          icon={Tag}
          trend="up"
        />
        <StatCard
          title="Taxa de Conversão"
          value="3.24%"
          change="+2,5% vs. mês anterior"
          icon={TrendingUp}
          trend="up"
        />
        <StatCard
          title="Tempo médio de sessão"
          value="4m 32s"
          change="-0,5% vs. mês anterior"
          icon={Activity}
          trend="down"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Receita</CardTitle>
            <CardDescription>Receita mensal dos últimos 6 meses</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip />
                <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Crescimento de Usuários</CardTitle>
            <CardDescription>Evolução de aquisição ao longo do tempo</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={userGrowthData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="users"
                  stroke="hsl(var(--accent))"
                  strokeWidth={2}
                  dot={{ fill: "hsl(var(--accent))" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
