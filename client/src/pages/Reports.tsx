import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  PieChart,
  Download,
  Calendar,
  DollarSign,
} from "lucide-react";
import {
  Line,
  LineChart,
  Bar,
  BarChart,
  Pie,
  PieChart as RechartPieChart,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

// Sample data for reports
const INCOME_VS_EXPENSE_TREND = [
  { month: "Jan", income: 780000, expense: 450000, savings: 330000 },
  { month: "Feb", income: 820000, expense: 380000, savings: 440000 },
  { month: "Mar", income: 950000, expense: 520000, savings: 430000 },
  { month: "Apr", income: 850000, expense: 410000, savings: 440000 },
  { month: "May", income: 890000, expense: 480000, savings: 410000 },
  { month: "Jun", income: 920000, expense: 550000, savings: 370000 },
  { month: "Jul", income: 870000, expense: 390000, savings: 480000 },
  { month: "Aug", income: 910000, expense: 460000, savings: 450000 },
  { month: "Sep", income: 840000, expense: 420000, savings: 420000 },
  { month: "Oct", income: 980000, expense: 510000, savings: 470000 },
];

const CATEGORY_SPENDING = [
  { category: "Food & Dining", amount: 1200000, percentage: 29, color: "#f97316" },
  { category: "Transportation", amount: 800000, percentage: 19, color: "#3b82f6" },
  { category: "Utilities", amount: 650000, percentage: 16, color: "#eab308" },
  { category: "Entertainment", amount: 550000, percentage: 13, color: "#a855f7" },
  { category: "Shopping", amount: 950000, percentage: 23, color: "#ec4899" },
];

const INCOME_SOURCES = [
  { source: "Salary", amount: 9000000, percentage: 88, color: "#22c55e" },
  { source: "Freelance", amount: 1200000, percentage: 12, color: "#06b6d4" },
];

const NET_WORTH_TREND = [
  { month: "Jan", netWorth: 2100000 },
  { month: "Feb", netWorth: 2540000 },
  { month: "Mar", netWorth: 2970000 },
  { month: "Apr", netWorth: 3410000 },
  { month: "May", netWorth: 3820000 },
  { month: "Jun", netWorth: 4190000 },
  { month: "Jul", netWorth: 4670000 },
  { month: "Aug", netWorth: 5120000 },
  { month: "Sep", netWorth: 5540000 },
  { month: "Oct", netWorth: 6010000 },
];

export default function Reports() {
  const [period, setPeriod] = useState("year");
  const [year, setYear] = useState("2025");

  const totalIncome = INCOME_VS_EXPENSE_TREND.reduce((sum, item) => sum + item.income, 0);
  const totalExpense = INCOME_VS_EXPENSE_TREND.reduce((sum, item) => sum + item.expense, 0);
  const totalSavings = totalIncome - totalExpense;
  const savingsRate = ((totalSavings / totalIncome) * 100).toFixed(1);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Financial Reports</h1>
          <p className="text-muted-foreground">
            Comprehensive analytics and insights
          </p>
        </div>
        <div className="flex gap-2">
          <Select value={year} onValueChange={setYear}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2025">2025</SelectItem>
              <SelectItem value="2024">2024</SelectItem>
              <SelectItem value="2023">2023</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Income</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              LKR {totalIncome.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Last 10 months</p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expense</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              LKR {totalExpense.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Last 10 months</p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Savings</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              LKR {totalSavings.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Last 10 months</p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Savings Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {savingsRate}%
            </div>
            <p className="text-xs text-muted-foreground">Of total income</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="trends" className="space-y-4">
        <TabsList>
          <TabsTrigger value="trends">Income & Expense Trends</TabsTrigger>
          <TabsTrigger value="spending">Spending Analysis</TabsTrigger>
          <TabsTrigger value="networth">Net Worth</TabsTrigger>
        </TabsList>

        {/* Income & Expense Trends */}
        <TabsContent value="trends" className="space-y-4">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                Income vs Expense Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  income: {
                    label: "Income",
                    color: "#22c55e",
                  },
                  expense: {
                    label: "Expense",
                    color: "#ef4444",
                  },
                  savings: {
                    label: "Savings",
                    color: "#3b82f6",
                  },
                }}
                className="h-[400px] w-full"
              >
                <LineChart data={INCOME_VS_EXPENSE_TREND} margin={{ top: 20, right: 40, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        formatter={(value) => `LKR ${Number(value).toLocaleString()}`}
                      />
                    }
                  />
                  <Legend />
                  <Line type="monotone" dataKey="income" stroke="var(--color-income)" strokeWidth={3} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="expense" stroke="var(--color-expense)" strokeWidth={3} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="savings" stroke="var(--color-savings)" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Monthly Breakdown */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle>Monthly Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  income: { label: "Income", color: "#22c55e" },
                  expense: { label: "Expense", color: "#ef4444" },
                }}
                className="h-[350px] w-full"
              >
                <BarChart data={INCOME_VS_EXPENSE_TREND} margin={{ top: 20, right: 40, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        formatter={(value) => `LKR ${Number(value).toLocaleString()}`}
                      />
                    }
                  />
                  <Legend />
                  <Bar dataKey="income" fill="var(--color-income)" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="expense" fill="var(--color-expense)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Spending Analysis */}
        <TabsContent value="spending" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Expense by Category */}
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5 text-primary" />
                  Expense by Category
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartPieChart>
                      <Pie
                        data={CATEGORY_SPENDING}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ category, percentage }) => `${category} (${percentage}%)`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="amount"
                      >
                        {CATEGORY_SPENDING.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <ChartTooltip
                        content={({ payload }) => {
                          if (!payload?.[0]) return null;
                          return (
                            <div className="bg-white p-2 border rounded shadow-sm">
                              <p className="font-semibold">{payload[0].name}</p>
                              <p className="text-sm">LKR {Number(payload[0].value).toLocaleString()}</p>
                            </div>
                          );
                        }}
                      />
                    </RechartPieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Income Sources */}
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5 text-primary" />
                  Income Sources
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartPieChart>
                      <Pie
                        data={INCOME_SOURCES}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ source, percentage }) => `${source} (${percentage}%)`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="amount"
                      >
                        {INCOME_SOURCES.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <ChartTooltip
                        content={({ payload }) => {
                          if (!payload?.[0]) return null;
                          return (
                            <div className="bg-white p-2 border rounded shadow-sm">
                              <p className="font-semibold">{payload[0].name}</p>
                              <p className="text-sm">LKR {Number(payload[0].value).toLocaleString()}</p>
                            </div>
                          );
                        }}
                      />
                    </RechartPieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Category Details Table */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle>Category Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {CATEGORY_SPENDING.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="font-medium">{item.category}</span>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">LKR {item.amount.toLocaleString()}</p>
                      <p className="text-sm text-muted-foreground">{item.percentage}%</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Net Worth */}
        <TabsContent value="networth" className="space-y-4">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Net Worth Growth
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  netWorth: {
                    label: "Net Worth",
                    color: "#8b5cf6",
                  },
                }}
                className="h-[400px] w-full"
              >
                <LineChart data={NET_WORTH_TREND} margin={{ top: 20, right: 40, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        formatter={(value) => `LKR ${Number(value).toLocaleString()}`}
                      />
                    }
                  />
                  <Line
                    type="monotone"
                    dataKey="netWorth"
                    stroke="var(--color-netWorth)"
                    strokeWidth={4}
                    dot={{ r: 5, fill: "#8b5cf6" }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ChartContainer>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                <div className="p-4 border rounded-lg bg-purple-50">
                  <p className="text-sm text-muted-foreground">Starting Net Worth</p>
                  <p className="text-2xl font-bold text-purple-600">
                    LKR {NET_WORTH_TREND[0].netWorth.toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground">January 2025</p>
                </div>
                <div className="p-4 border rounded-lg bg-green-50">
                  <p className="text-sm text-muted-foreground">Current Net Worth</p>
                  <p className="text-2xl font-bold text-green-600">
                    LKR {NET_WORTH_TREND[NET_WORTH_TREND.length - 1].netWorth.toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground">October 2025</p>
                </div>
                <div className="p-4 border rounded-lg bg-blue-50">
                  <p className="text-sm text-muted-foreground">Growth</p>
                  <p className="text-2xl font-bold text-blue-600">
                    +LKR {(NET_WORTH_TREND[NET_WORTH_TREND.length - 1].netWorth - NET_WORTH_TREND[0].netWorth).toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {(((NET_WORTH_TREND[NET_WORTH_TREND.length - 1].netWorth - NET_WORTH_TREND[0].netWorth) / NET_WORTH_TREND[0].netWorth) * 100).toFixed(1)}% increase
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
