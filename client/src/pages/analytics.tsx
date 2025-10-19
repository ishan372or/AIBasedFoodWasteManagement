import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, TrendingDown, Package, Heart, Trash2 } from "lucide-react";
import type { WasteAnalytics } from "@shared/schema";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const COLORS = {
  consumed: "hsl(var(--chart-1))",
  wasted: "hsl(var(--chart-3))",
  donated: "hsl(var(--chart-2))",
};

export default function Analytics() {
  const { data: analytics, isLoading } = useQuery<WasteAnalytics>({
    queryKey: ["/api/analytics"],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading analytics...</p>
        </div>
      </div>
    );
  }

  const pieData = [
    { name: "Consumed", value: analytics?.consumed || 0, color: COLORS.consumed },
    { name: "Donated", value: analytics?.donated || 0, color: COLORS.donated },
    { name: "Wasted", value: analytics?.wasted || 0, color: COLORS.wasted },
  ].filter(item => item.value > 0);

  const barData = [
    {
      period: "This Week",
      actual: analytics?.weeklyWaste || 0,
      projected: analytics?.projectedWeeklyWaste || 0,
    },
    {
      period: "This Month",
      actual: analytics?.monthlyWaste || 0,
      projected: analytics?.projectedMonthlyWaste || 0,
    },
  ];

  const totalItems = (analytics?.consumed || 0) + (analytics?.donated || 0) + (analytics?.wasted || 0);
  const wastePercentage = totalItems > 0 ? Math.round((analytics?.wasted || 0) / totalItems * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Analytics</h1>
        <p className="text-muted-foreground">Track your food consumption and waste patterns</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Items Consumed</CardTitle>
            <Package className="h-4 w-4 text-chart-1" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-chart-1" data-testid="text-consumed">
              {analytics?.consumed || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Successfully used items
            </p>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Items Donated</CardTitle>
            <Heart className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-chart-2" data-testid="text-donated">
              {analytics?.donated || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Helped the community
            </p>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Items Wasted</CardTitle>
            <Trash2 className="h-4 w-4 text-chart-3" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-chart-3" data-testid="text-wasted">
              {analytics?.wasted || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {wastePercentage}% of total items
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="forecast" data-testid="tab-forecast">Forecast</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 mt-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Pie Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Distribution</CardTitle>
                <CardDescription>How you managed your food items</CardDescription>
              </CardHeader>
              <CardContent>
                {pieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                    No data available yet
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Stats Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Breakdown</CardTitle>
                <CardDescription>Detailed statistics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-chart-1/10 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-chart-1 rounded-full" />
                    <span className="font-medium">Consumed</span>
                  </div>
                  <span className="text-2xl font-bold">{analytics?.consumed || 0}</span>
                </div>

                <div className="flex items-center justify-between p-4 bg-chart-2/10 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-chart-2 rounded-full" />
                    <span className="font-medium">Donated</span>
                  </div>
                  <span className="text-2xl font-bold">{analytics?.donated || 0}</span>
                </div>

                <div className="flex items-center justify-between p-4 bg-chart-3/10 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-chart-3 rounded-full" />
                    <span className="font-medium">Wasted</span>
                  </div>
                  <span className="text-2xl font-bold">{analytics?.wasted || 0}</span>
                </div>

                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Total Items</span>
                    <span className="text-2xl font-bold">{totalItems}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="forecast" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Waste Forecast</CardTitle>
              <CardDescription>Predicted vs actual waste based on your patterns</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="period" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                    }}
                  />
                  <Legend />
                  <Bar dataKey="actual" fill={COLORS.wasted} name="Actual Waste" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="projected" fill={COLORS.donated} name="Projected Waste" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Weekly Trend</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Current Week</span>
                  <span className="text-2xl font-bold">{analytics?.weeklyWaste || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Projected</span>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold">{analytics?.projectedWeeklyWaste || 0}</span>
                    {(analytics?.projectedWeeklyWaste || 0) > (analytics?.weeklyWaste || 0) ? (
                      <TrendingUp className="h-5 w-5 text-chart-3" />
                    ) : (
                      <TrendingDown className="h-5 w-5 text-chart-1" />
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Monthly Trend</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Current Month</span>
                  <span className="text-2xl font-bold">{analytics?.monthlyWaste || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Projected</span>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold">{analytics?.projectedMonthlyWaste || 0}</span>
                    {(analytics?.projectedMonthlyWaste || 0) > (analytics?.monthlyWaste || 0) ? (
                      <TrendingUp className="h-5 w-5 text-chart-3" />
                    ) : (
                      <TrendingDown className="h-5 w-5 text-chart-1" />
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
