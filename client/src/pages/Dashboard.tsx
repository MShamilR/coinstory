import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Package,
  Clock,
  Truck,
  DollarSign,
  TrendingUp,
  Calendar,
  BarChart3,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useDashboardState } from "@/hooks/state-hooks/dashboard/use-dashboard.state";
import { useDashboardAction } from "@/hooks/action-hooks/dashboard/use-dashboard.action";
import { addMonths, subMonths } from "date-fns";

const getStatusBadge = (status: string) => {
  switch (status) {
    case "CONFIRMED":
      return (
        <Badge className="bg-status-confirmed text-white">Confirmed</Badge>
      );
    case "SHIPPED":
      return <Badge className="bg-status-shipped text-white">Shipped</Badge>;
    case "UNCONFIRMED":
      return (
        <Badge className="bg-status-unconfirmed text-white">Unconfirmed</Badge>
      );
    case "FAKE_ORDER":
      return <Badge className="bg-status-fake text-white">Fake Order</Badge>;
    case "RETURNED":
      return <Badge className="bg-status-shipped text-white">Returned</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

export default function Dashboard() {
  const dashboardState = useDashboardState();
  const dashboardAction = useDashboardAction(dashboardState.dateRange);

  const handlePreviousMonth = () => {
    dashboardState.handleMonthChange(
      subMonths(dashboardState.selectedMonth, 1)
    );
  };

  const handleNextMonth = () => {
    dashboardState.handleMonthChange(
      addMonths(dashboardState.selectedMonth, 1)
    );
  };

  const handleCurrentMonth = () => {
    dashboardState.handleMonthChange(new Date());
  };

  // Show loading state
  if (dashboardAction.isLoading) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <RotateCcw className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Loading dashboard data...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (dashboardAction.isError) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <p className="text-destructive mb-4">
              Failed to load dashboard data
            </p>
            <Button onClick={dashboardAction.refetchAll} variant="outline">
              <RotateCcw className="mr-2 h-4 w-4" />
              Retry
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const stats = dashboardAction.stats;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Hi Aadhil,</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's your business overview.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handlePreviousMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCurrentMonth}
            className="min-w-[120px]"
          >
            <Calendar className="mr-2 h-4 w-4" />
            {dashboardState.getDisplayMonth()}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleNextMonth}
            disabled={
              dashboardState.selectedMonth.getMonth() ===
                new Date().getMonth() &&
              dashboardState.selectedMonth.getFullYear() ===
                new Date().getFullYear()
            }
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="shadow-card hover:shadow-elevated transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalOrders || 0}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card className="shadow-card hover:shadow-elevated transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unconfirmed</CardTitle>
            <Clock className="h-4 w-4 text-status-unconfirmed" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-status-unconfirmed">
              {stats?.unconfirmed || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Awaiting confirmation
            </p>
          </CardContent>
        </Card>

        {/* <Card className="shadow-card hover:shadow-elevated transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Confirmed</CardTitle>
            <CheckCircle className="h-4 w-4 text-status-confirmed" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-status-confirmed">
              {stats?.confirmed || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Ready for processing
            </p>
          </CardContent>
        </Card> */}

        <Card className="shadow-card hover:shadow-elevated transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Shipped</CardTitle>
            <Truck className="h-4 w-4 text-status-shipped" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-status-shipped">
              {stats?.shipped || 0}
            </div>
            <p className="text-xs text-muted-foreground">Out for delivery</p>
          </CardContent>
        </Card>
      </div>

      {/* Profit Summary */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              Daily Gross
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              LKR {stats?.dailyProfit?.toLocaleString() || "0"}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Today's Gross Profit
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Monthly Gross
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              LKR {stats?.monthlyGrossProfit?.toLocaleString() || "0"}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              {dashboardState.getDisplayMonth()} Revenue
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-red-600" />
              Monthly Costs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">
              LKR {stats?.monthlyCosts?.toLocaleString() || "0"}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              {dashboardState.getDisplayMonth()} Expenses
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Monthly Net
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              LKR {stats?.monthlyNetProfit?.toLocaleString() || "0"}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              {dashboardState.getDisplayMonth()} Net Profit
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Analytics */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Delivery Partner Breakdown */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Breakdown by Delivery Partner
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dashboardAction.deliveryPartnerBreakdown.length > 0 ? (
                dashboardAction.deliveryPartnerBreakdown.map((item) => (
                  <div
                    key={item.partner}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{item.partner}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.orders} orders
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-primary">
                        LKR {item.profit.toLocaleString()}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        LKR {item.revenue.toLocaleString()} revenue
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-muted-foreground py-4">
                  No delivery partner data available
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Platform Breakdown */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Breakdown by Platform
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dashboardAction.platformBreakdown.length > 0 ? (
                dashboardAction.platformBreakdown.map((item) => (
                  <div
                    key={item.platform}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{item.platform}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.orders} orders
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-primary">
                        LKR {item.profit.toLocaleString()}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        LKR {item.revenue.toLocaleString()} revenue
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-muted-foreground py-4">
                  No platform data available
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Daily Trends */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Daily Performance - {dashboardState.getDisplayMonth()}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {dashboardAction.dailyTrends.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
              {dashboardAction.dailyTrends.slice(-7).map((day) => (
                <div
                  key={day.date}
                  className="text-center p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <p className="font-medium text-sm">{day.day}</p>
                  <p className="text-lg font-bold text-primary mt-2">
                    {day.orders}
                  </p>
                  <p className="text-xs text-muted-foreground">orders</p>
                  <p className="text-sm font-medium mt-1">
                    LKR {day.profit.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              No daily trends data available
            </p>
          )}
        </CardContent>
      </Card>

      {/* Daily Profit Chart */}
      {/* <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            Daily Profit Trend - {dashboardState.getDisplayMonth()}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {dashboardAction.dailyTrends.length > 0 ? (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={dashboardAction.dailyTrends}
                  margin={{
                    top: 5,
                    right: 30,
                    left: 20,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => {
                      const date = new Date(value);
                      return `${date.getDate()}/${date.getMonth() + 1}`;
                    }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => `LKR ${value.toLocaleString()}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                    }}
                    formatter={(value: number) => [
                      `LKR ${value.toLocaleString()}`,
                      "Profit",
                    ]}
                    labelFormatter={(label) => {
                      const date = new Date(label);
                      return `${date.toLocaleDateString()} (${date.toLocaleDateString(
                        "en-US",
                        { weekday: "short" }
                      )})`;
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="profit"
                    stroke="hsl(var(--primary))"
                    strokeWidth={3}
                    dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
                    activeDot={{
                      r: 6,
                      stroke: "hsl(var(--primary))",
                      strokeWidth: 2,
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-80 flex items-center justify-center">
              <p className="text-center text-muted-foreground">
                No daily profit data available for{" "}
                {dashboardState.getDisplayMonth()}
              </p>
            </div>
          )}
        </CardContent>
      </Card> */}

      {/* Recent Orders */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {dashboardAction.recentOrders.length > 0 ? (
              dashboardAction.recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="font-medium">{order.orderNumber}</p>
                      <p className="text-sm text-muted-foreground">
                        {order.customerName || "N/A"}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {order.platform}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-medium">
                        LKR {order.orderTotal?.toLocaleString() || "0"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {order.confirmedAt ? new Date(order.confirmedAt).toLocaleDateString() : "Not confirmed"}
                      </p>
                    </div>
                    {getStatusBadge(order.status)}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No recent orders available
              </p>
            )}
          </div>

          <div className="mt-6 text-center">
            <Button variant="outline">View All Orders</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
