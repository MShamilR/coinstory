import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Package,
  Clock,
  CheckCircle,
  Truck,
  DollarSign,
  TrendingUp,
  Filter,
  Calendar,
  BarChart3,
} from "lucide-react";

// Mock data - in real app, this would come from API
const kpiData = {
  totalOrders: 156,
  unconfirmed: 12,
  confirmed: 23,
  shipped: 98,
  codPending: 8,
  dailyProfit: 45000,
  weeklyProfit: 280000,
};

// Weekly breakdown data
const weeklyBreakdownData = {
  byDeliveryPartner: [
    { partner: "Citypak", orders: 45, revenue: 125000, profit: 28000 },
    { partner: "Pickme", orders: 32, revenue: 95000, profit: 22000 },
    { partner: "Pickup", orders: 18, revenue: 48000, profit: 12000 },
    { partner: "Direct Delivery", orders: 8, revenue: 25000, profit: 8000 },
  ],
  byPlatform: [
    { platform: "Facebook", orders: 42, revenue: 118000, profit: 25000 },
    { platform: "Instagram", orders: 35, revenue: 102000, profit: 23000 },
    { platform: "TikTok", orders: 18, revenue: 52000, profit: 15000 },
    { platform: "FB Marketplace", orders: 8, revenue: 21000, profit: 7000 },
  ],
  dailyTrends: [
    { day: "Mon", orders: 18, profit: 8500 },
    { day: "Tue", orders: 22, profit: 12000 },
    { day: "Wed", orders: 15, profit: 7200 },
    { day: "Thu", orders: 25, profit: 15800 },
    { day: "Fri", orders: 20, profit: 11500 },
    { day: "Sat", orders: 16, profit: 9000 },
    { day: "Sun", orders: 12, profit: 6000 },
  ],
};

const recentOrders = [
  {
    id: "ORD-001",
    customer: "John Doe",
    platform: "Facebook",
    status: "confirmed",
    amount: 2500,
    date: "2024-01-15",
  },
  {
    id: "ORD-002",
    customer: "Jane Smith",
    platform: "Instagram",
    status: "shipped",
    amount: 3200,
    date: "2024-01-15",
  },
  {
    id: "ORD-003",
    customer: "Mike Johnson",
    platform: "TikTok",
    status: "unconfirmed",
    amount: 1800,
    date: "2024-01-14",
  },
  {
    id: "ORD-004",
    customer: "Sarah Wilson",
    platform: "FB Marketplace",
    status: "fake-order",
    amount: 0,
    date: "2024-01-14",
  },
];

const getStatusBadge = (status: string) => {
  switch (status) {
    case "confirmed":
      return (
        <Badge className="bg-status-confirmed text-white">Confirmed</Badge>
      );
    case "shipped":
      return <Badge className="bg-status-shipped text-white">Shipped</Badge>;
    case "unconfirmed":
      return (
        <Badge className="bg-status-unconfirmed text-white">Unconfirmed</Badge>
      );
    case "fake-order":
      return <Badge className="bg-status-fake text-white">Fake Order</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

export default function Dashboard() {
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
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Filter className="mr-2 h-4 w-4" />
            Filters
          </Button>
          <Button variant="outline" size="sm">
            <Calendar className="mr-2 h-4 w-4" />
            Date Range
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-card hover:shadow-elevated transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kpiData.totalOrders}</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="inline mr-1 h-3 w-3" />
              +12% from last month
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card hover:shadow-elevated transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unconfirmed</CardTitle>
            <Clock className="h-4 w-4 text-status-unconfirmed" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-status-unconfirmed">
              {kpiData.unconfirmed}
            </div>
            <p className="text-xs text-muted-foreground">
              Awaiting confirmation
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card hover:shadow-elevated transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Confirmed</CardTitle>
            <CheckCircle className="h-4 w-4 text-status-confirmed" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-status-confirmed">
              {kpiData.confirmed}
            </div>
            <p className="text-xs text-muted-foreground">
              Ready for processing
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card hover:shadow-elevated transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Shipped</CardTitle>
            <Truck className="h-4 w-4 text-status-shipped" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-status-shipped">
              {kpiData.shipped}
            </div>
            <p className="text-xs text-muted-foreground">Out for delivery</p>
          </CardContent>
        </Card>
      </div>

      {/* Profit Summary */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              Daily Profit
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              LKR {kpiData.dailyProfit.toLocaleString()}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Today's earnings
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Weekly Profit
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              LKR {kpiData.weeklyProfit.toLocaleString()}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              This week's earnings
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Analytics */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Delivery Partner Breakdown */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Weekly Breakdown by Delivery Partner
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {weeklyBreakdownData.byDeliveryPartner.map((item) => (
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
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Platform Breakdown */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Weekly Breakdown by Platform
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {weeklyBreakdownData.byPlatform.map((item) => (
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
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Daily Trends */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Daily Performance This Week
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-4">
            {weeklyBreakdownData.dailyTrends.map((day) => (
              <div
                key={day.day}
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
        </CardContent>
      </Card>

      {/* Recent Orders */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div>
                    <p className="font-medium">{order.id}</p>
                    <p className="text-sm text-muted-foreground">
                      {order.customer}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {order.platform}
                  </Badge>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-medium">
                      LKR {order.amount.toLocaleString()}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {order.date}
                    </p>
                  </div>
                  {getStatusBadge(order.status)}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 text-center">
            <Button variant="outline">View All Orders</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
