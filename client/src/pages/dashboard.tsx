import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, AlertCircle, CheckCircle, Clock, Package } from "lucide-react";
import { Link } from "wouter";
import type { InventoryItem, DashboardStats } from "@shared/schema";
import {
  getItemStatus,
  getStatusBgColor,
  formatDaysUntilExpiry,
  getCategoryIconComponent,
  capitalize,
} from "@/lib/utils";
import { format } from "date-fns";
import heroImage from "@assets/generated_images/Fresh_produce_hero_illustration_02c1a831.png";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/stats"],
  });

  const { data: items, isLoading: itemsLoading } = useQuery<InventoryItem[]>({
    queryKey: ["/api/inventory"],
  });

  const expiringItems =
    items
      ?.filter((item) => {
        const status = getItemStatus(new Date(item.expiryDate));
        return status === "expiring";
      })
      .slice(0, 5) || [];

  const expiredItems =
    items
      ?.filter((item) => {
        const status = getItemStatus(new Date(item.expiryDate));
        return status === "expired";
      })
      .slice(0, 5) || [];

  if (statsLoading || itemsLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-lg bg-gradient-to-br from-primary/10 via-primary/5 to-background">
        <div className="relative z-10 p-6 md:p-8 lg:p-12">
          <div className="max-w-3xl">
            <h1
              className="text-3xl md:text-4xl font-bold mb-3"
              data-testid="text-dashboard-title"
            >
              Your Food, Zero Waste
            </h1>
            <p className="text-lg text-muted-foreground mb-6">
              Track your inventory, prevent waste, and make a difference.
              Together, we can reduce food waste one item at a time.
            </p>
            <Link href="/add">
              <Button
                size="lg"
                className="gap-2"
                data-testid="button-add-item-cta"
              >
                <Plus className="h-5 w-5" /> Add Items
              </Button>
            </Link>
          </div>
        </div>
        <div className="absolute right-0 top-0 h-full w-1/3 opacity-30 hidden lg:block">
          <img
            src={heroImage}
            alt="Fresh produce"
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" data-testid="text-total-items">
              {stats?.totalItems || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              In your inventory
            </p>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fresh Items</CardTitle>
            <CheckCircle className="h-4 w-4 text-chart-1" />
          </CardHeader>
          <CardContent>
            <div
              className="text-3xl font-bold text-chart-1"
              data-testid="text-fresh-items"
            >
              {stats?.freshItems || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              In good condition
            </p>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
            <Clock className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            <div
              className="text-3xl font-bold text-chart-2"
              data-testid="text-expiring-items"
            >
              {stats?.expiringSoon || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Within 3 days</p>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expired</CardTitle>
            <AlertCircle className="h-4 w-4 text-chart-3" />
          </CardHeader>
          <CardContent>
            <div
              className="text-3xl font-bold text-chart-3"
              data-testid="text-expired-items"
            >
              {stats?.expired || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Need attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Expiring Soon Alert */}
      {expiringItems.length > 0 && (
        <Card className="border-chart-2 bg-chart-2/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-chart-2" />
              Items Expiring Soon
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {expiringItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 bg-background rounded-md"
                data-testid={`item-expiring-${item.id}`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-1 h-12 rounded ${getStatusBgColor(
                      "expiring"
                    )}`}
                  />
                  <div className="flex flex-col">
                    <span className="font-medium">{item.name}</span>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      {(() => {
                        const IconComponent = getCategoryIconComponent(
                          item.category as any
                        );
                        return <IconComponent className="h-3.5 w-3.5" />;
                      })()}
                      <span>
                        {capitalize(item.category)} • Qty: {item.quantity}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <Badge
                    variant="outline"
                    className="text-chart-2 border-chart-2"
                  >
                    {formatDaysUntilExpiry(new Date(item.expiryDate))}
                  </Badge>
                </div>
              </div>
            ))}
            <Link href="/inventory">
              <Button
                variant="outline"
                className="w-full"
                data-testid="button-view-all-expiring"
              >
                View All Expiring Items
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Expired Items Alert */}
      {expiredItems.length > 0 && (
        <Card className="border-chart-3 bg-chart-3/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-chart-3" />
              Expired Items - Take Action
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {expiredItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 bg-background rounded-md"
                data-testid={`item-expired-${item.id}`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-1 h-12 rounded ${getStatusBgColor("expired")}`}
                  />
                  <div className="flex flex-col">
                    <span className="font-medium">{item.name}</span>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      {(() => {
                        const IconComponent = getCategoryIconComponent(
                          item.category as any
                        );
                        return <IconComponent className="h-3.5 w-3.5" />;
                      })()}
                      <span>
                        {capitalize(item.category)} • Qty: {item.quantity}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <Badge
                    variant="outline"
                    className="text-chart-3 border-chart-3"
                  >
                    {formatDaysUntilExpiry(new Date(item.expiryDate))}
                  </Badge>
                </div>
              </div>
            ))}
            <div className="flex gap-2">
              <Link href="/donations" className="flex-1">
                <Button
                  variant="outline"
                  className="w-full"
                  data-testid="button-donate-expired"
                >
                  Donate Items
                </Button>
              </Link>
              <Link href="/inventory" className="flex-1">
                <Button
                  variant="default"
                  className="w-full"
                  data-testid="button-manage-expired"
                >
                  Manage Items
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recommended Purchases */}
        <Card className="border-chart-4 bg-chart-4/5">
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-chart-4" />
            Recommended Purchases
            </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
            {/* Static demo data for now; replace with API later */}
            <div className="flex items-center justify-between p-3 bg-background rounded-md">
            <div>
                <span className="font-medium">Milk</span>
                <p className="text-sm text-muted-foreground">Buy 3 units today</p>
            </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-background rounded-md">
            <div>
                <span className="font-medium">Tomatoes</span>
                <p className="text-sm text-muted-foreground">Buy 2 units</p>
            </div>
            </div>
            <Link href="/inventory">
            <Button variant="outline" className="w-full" data-testid="button-view-recommendations">
                View All Recommendations
            </Button>
            </Link>
        </CardContent>
        </Card>

      {/* Empty State */}
      {(!items || items.length === 0) && (
        <Card className="p-12">
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <Package className="h-16 w-16 text-muted-foreground/50" />
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">No Items Yet</h3>
              <p className="text-muted-foreground mb-6">
                Start tracking your food inventory to prevent waste and save
                money.
              </p>
              <Link href="/add">
                <Button
                  size="lg"
                  className="gap-2"
                  data-testid="button-add-first-item"
                >
                  <Plus className="h-5 w-5" /> Add Your First Item
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}