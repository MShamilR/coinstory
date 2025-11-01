import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Wallet,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  BarChart3,
  Briefcase,
  FileText,
  Utensils,
  Car,
  Zap,
  Film,
  ShoppingBag,
  Landmark,
  PiggyBank,
} from "lucide-react";
import { addMonths, subMonths, addYears, subYears, format } from "date-fns";
import { useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  XAxis,
  YAxis,
  Line,
  LineChart,
  Legend,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

// Test data for monthly view
const TEST_MONTHLY_STATS = {
  totalBalance: 2450000,
  monthlyIncome: 850000,
  monthlyExpense: 420000,
  monthlySavings: 430000,
  accountsCount: 4,
  transactionsCount: 127,
};

// Test data for yearly view
const TEST_YEARLY_STATS = {
  totalBalance: 2450000,
  yearlyIncome: 10200000,
  yearlyExpense: 5040000,
  yearlySavings: 5160000,
  accountsCount: 4,
  transactionsCount: 1524,
};

const TEST_ACCOUNTS = [
  { id: 1, name: "Main Savings", type: "Savings", balance: 1200000, color: "bg-blue-500" },
  { id: 2, name: "Current Account", type: "Checking", balance: 850000, color: "bg-green-500" },
  { id: 3, name: "Emergency Fund", type: "Savings", balance: 350000, color: "bg-purple-500" },
  { id: 4, name: "Credit Card", type: "Credit", balance: -50000, color: "bg-red-500" },
];

const TEST_MONTHLY_CATEGORY_BREAKDOWN = [
  { category: "Salary", amount: 750000, type: "income", percentage: 88 },
  { category: "Freelance", amount: 100000, type: "income", percentage: 12 },
  { category: "Food & Dining", amount: 120000, type: "expense", percentage: 29 },
  { category: "Transportation", amount: 80000, type: "expense", percentage: 19 },
  { category: "Utilities", amount: 65000, type: "expense", percentage: 15 },
  { category: "Entertainment", amount: 55000, type: "expense", percentage: 13 },
  { category: "Shopping", amount: 100000, type: "expense", percentage: 24 },
];

const TEST_YEARLY_CATEGORY_BREAKDOWN = [
  { category: "Salary", amount: 9000000, type: "income", percentage: 88 },
  { category: "Freelance", amount: 1200000, type: "income", percentage: 12 },
  { category: "Food & Dining", amount: 1440000, type: "expense", percentage: 29 },
  { category: "Transportation", amount: 960000, type: "expense", percentage: 19 },
  { category: "Utilities", amount: 780000, type: "expense", percentage: 15 },
  { category: "Entertainment", amount: 660000, type: "expense", percentage: 13 },
  { category: "Shopping", amount: 1200000, type: "expense", percentage: 24 },
];

const TEST_DAILY_TRENDS = [
  { date: "2025-10-19", day: "Sun", income: 0, expense: 12000, net: -12000 },
  { date: "2025-10-20", day: "Mon", income: 25000, expense: 18000, net: 7000 },
  { date: "2025-10-21", day: "Tue", income: 0, expense: 15000, net: -15000 },
  { date: "2025-10-22", day: "Wed", income: 750000, expense: 22000, net: 728000 },
  { date: "2025-10-23", day: "Thu", income: 15000, expense: 19000, net: -4000 },
  { date: "2025-10-24", day: "Fri", income: 0, expense: 25000, net: -25000 },
  { date: "2025-10-25", day: "Sat", income: 60000, expense: 28000, net: 32000 },
];

// Extended daily expense breakdown for the entire month
const TEST_DAILY_EXPENSES = [
  { date: "2025-10-01", day: "Wed", expense: 15000 },
  { date: "2025-10-02", day: "Thu", expense: 12000 },
  { date: "2025-10-03", day: "Fri", expense: 18000 },
  { date: "2025-10-04", day: "Sat", expense: 22000 },
  { date: "2025-10-05", day: "Sun", expense: 14000 },
  { date: "2025-10-06", day: "Mon", expense: 16000 },
  { date: "2025-10-07", day: "Tue", expense: 13000 },
  { date: "2025-10-08", day: "Wed", expense: 19000 },
  { date: "2025-10-09", day: "Thu", expense: 11000 },
  { date: "2025-10-10", day: "Fri", expense: 17000 },
  { date: "2025-10-11", day: "Sat", expense: 25000 },
  { date: "2025-10-12", day: "Sun", expense: 20000 },
  { date: "2025-10-13", day: "Mon", expense: 14000 },
  { date: "2025-10-14", day: "Tue", expense: 16000 },
  { date: "2025-10-15", day: "Wed", expense: 18000 },
  { date: "2025-10-16", day: "Thu", expense: 13000 },
  { date: "2025-10-17", day: "Fri", expense: 21000 },
  { date: "2025-10-18", day: "Sat", expense: 23000 },
  { date: "2025-10-19", day: "Sun", expense: 12000 },
  { date: "2025-10-20", day: "Mon", expense: 18000 },
  { date: "2025-10-21", day: "Tue", expense: 15000 },
  { date: "2025-10-22", day: "Wed", expense: 22000 },
  { date: "2025-10-23", day: "Thu", expense: 19000 },
  { date: "2025-10-24", day: "Fri", expense: 25000 },
  { date: "2025-10-25", day: "Sat", expense: 28000 },
  { date: "2025-10-26", day: "Sun", expense: 16000 },
  { date: "2025-10-27", day: "Mon", expense: 14000 },
  { date: "2025-10-28", day: "Tue", expense: 17000 },
  { date: "2025-10-29", day: "Wed", expense: 13000 },
  { date: "2025-10-30", day: "Thu", expense: 19000 },
  { date: "2025-10-31", day: "Fri", expense: 21000 },
];

const TEST_MONTHLY_TRENDS = [
  { month: "Jan", income: 780000, expense: 450000, net: 330000 },
  { month: "Feb", income: 820000, expense: 380000, net: 440000 },
  { month: "Mar", income: 950000, expense: 520000, net: 430000 },
  { month: "Apr", income: 850000, expense: 410000, net: 440000 },
  { month: "May", income: 890000, expense: 480000, net: 410000 },
  { month: "Jun", income: 920000, expense: 550000, net: 370000 },
  { month: "Jul", income: 870000, expense: 390000, net: 480000 },
  { month: "Aug", income: 910000, expense: 460000, net: 450000 },
  { month: "Sep", income: 840000, expense: 420000, net: 420000 },
  { month: "Oct", income: 980000, expense: 510000, net: 470000 },
  { month: "Nov", income: 860000, expense: 440000, net: 420000 },
  { month: "Dec", income: 1050000, expense: 580000, net: 470000 },
];

const TEST_RECENT_TRANSACTIONS = [
  { id: 1, description: "Salary - October", category: "Salary", amount: 750000, type: "income", account: "Current Account", date: "2025-10-25" },
  { id: 2, description: "Supermarket", category: "Food & Dining", amount: -12000, type: "expense", account: "Credit Card", date: "2025-10-25" },
  { id: 3, description: "Freelance Project", category: "Freelance", amount: 60000, type: "income", account: "Current Account", date: "2025-10-25" },
  { id: 4, description: "Restaurant Dinner", category: "Food & Dining", amount: -8500, type: "expense", account: "Credit Card", date: "2025-10-24" },
  { id: 5, description: "Uber Rides", category: "Transportation", amount: -5000, type: "expense", account: "Current Account", date: "2025-10-24" },
  { id: 6, description: "Netflix Subscription", category: "Entertainment", amount: -1500, type: "expense", account: "Credit Card", date: "2025-10-23" },
];

// Icon mapping for categories
const categoryIcons: Record<string, any> = {
  "Salary": Briefcase,
  "Freelance": FileText,
  "Food & Dining": Utensils,
  "Transportation": Car,
  "Utilities": Zap,
  "Entertainment": Film,
  "Shopping": ShoppingBag,
};

// Icon mapping for account types
const accountTypeIcons: Record<string, any> = {
  "Savings": PiggyBank,
  "Checking": Landmark,
  "Credit": CreditCard,
  "Investment": TrendingUp,
};

export default function Dashboard() {
  const [viewMode, setViewMode] = useState<"monthly" | "yearly">("monthly");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isAccountsModalOpen, setIsAccountsModalOpen] = useState(false);
  const [isExpenseBreakdownOpen, setIsExpenseBreakdownOpen] = useState(false);
  const [isYearlyTrendsOpen, setIsYearlyTrendsOpen] = useState(false);

  const handlePrevious = () => {
    if (viewMode === "monthly") {
      setSelectedDate(subMonths(selectedDate, 1));
    } else {
      setSelectedDate(subYears(selectedDate, 1));
    }
  };

  const handleNext = () => {
    if (viewMode === "monthly") {
      setSelectedDate(addMonths(selectedDate, 1));
    } else {
      setSelectedDate(addYears(selectedDate, 1));
    }
  };

  const handleCurrent = () => {
    setSelectedDate(new Date());
  };

  const getDisplayPeriod = () => {
    if (viewMode === "monthly") {
      return format(selectedDate, "MMMM yyyy");
    } else {
      return format(selectedDate, "yyyy");
    }
  };

  const isCurrentPeriod = () => {
    const now = new Date();
    if (viewMode === "monthly") {
      return selectedDate.getMonth() === now.getMonth() &&
             selectedDate.getFullYear() === now.getFullYear();
    } else {
      return selectedDate.getFullYear() === now.getFullYear();
    }
  };

  const stats = viewMode === "monthly" ? TEST_MONTHLY_STATS : TEST_YEARLY_STATS;
  const accounts = TEST_ACCOUNTS;
  const categoryBreakdown = viewMode === "monthly"
    ? TEST_MONTHLY_CATEGORY_BREAKDOWN
    : TEST_YEARLY_CATEGORY_BREAKDOWN;
  const trends = viewMode === "monthly" ? TEST_DAILY_TRENDS : TEST_MONTHLY_TRENDS;
  const recentTransactions = TEST_RECENT_TRANSACTIONS;

  const incomeCategories = categoryBreakdown.filter(c => c.type === "income");
  const expenseCategories = categoryBreakdown.filter(c => c.type === "expense");

  const income = viewMode === "monthly" ? stats.monthlyIncome : (stats as any).yearlyIncome;
  const expense = viewMode === "monthly" ? stats.monthlyExpense : (stats as any).yearlyExpense;
  const savings = viewMode === "monthly" ? stats.monthlySavings : (stats as any).yearlySavings;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Welcome back!</h1>
          <p className="text-muted-foreground">
            Here's your financial overview for {getDisplayPeriod()}
          </p>
        </div>

        {/* Right side: Period Navigation and View Mode Toggle */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          {/* Period Navigation */}
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handlePrevious}>
              <Calendar className="mr-2 h-4 w-4" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCurrent}
              className="min-w-[120px]"
            >
              {getDisplayPeriod()}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleNext}
              disabled={isCurrentPeriod()}
            >
              Next
            </Button>
          </div>

          {/* Monthly/Yearly Toggle */}
          <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as "monthly" | "yearly")}>
            <TabsList>
              <TabsTrigger value="monthly">Monthly</TabsTrigger>
              <TabsTrigger value="yearly">Yearly</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card
          className="shadow-card hover:shadow-elevated transition-shadow cursor-pointer"
          onClick={() => setIsAccountsModalOpen(true)}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              LKR {stats.totalBalance.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Across {stats.accountsCount} accounts · Click to view
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card hover:shadow-elevated transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {viewMode === "monthly" ? "Monthly" : "Yearly"} Income
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              LKR {income.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">{getDisplayPeriod()}</p>
          </CardContent>
        </Card>

        <Card
          className="shadow-card hover:shadow-elevated transition-shadow cursor-pointer"
          onClick={() => viewMode === "monthly" ? setIsExpenseBreakdownOpen(true) : setIsYearlyTrendsOpen(true)}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {viewMode === "monthly" ? "Monthly" : "Yearly"} Expense
            </CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              LKR {expense.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {getDisplayPeriod()}
              {viewMode === "monthly" ? " · Click to view daily breakdown" : " · Click to view yearly trends"}
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card hover:shadow-elevated transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Savings</CardTitle>
            <DollarSign className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              LKR {savings.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">{getDisplayPeriod()}</p>
          </CardContent>
        </Card>
      </div>

      {/* Category Breakdown */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Income Breakdown */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ArrowUpRight className="h-5 w-5 text-green-600" />
              Income by Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {incomeCategories.length > 0 ? (
                incomeCategories.map((item, index) => {
                  const Icon = categoryIcons[item.category] || DollarSign;
                  return (
                    <div
                      key={index}
                      className="p-4 border rounded-lg bg-gradient-to-r from-green-50/50 to-transparent hover:from-green-50 hover:shadow-sm transition-all"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                            <Icon className="h-5 w-5 text-green-600" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{item.category}</p>
                            <p className="text-sm text-muted-foreground">{item.percentage}%</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg text-green-600">
                            LKR {item.amount.toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-600 h-2 rounded-full transition-all"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-center text-muted-foreground py-4">
                  No income data available
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Expense Breakdown */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ArrowDownRight className="h-5 w-5 text-red-600" />
              Expenses by Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {expenseCategories.length > 0 ? (
                expenseCategories.map((item, index) => {
                  const Icon = categoryIcons[item.category] || DollarSign;
                  return (
                    <div
                      key={index}
                      className="p-4 border rounded-lg bg-gradient-to-r from-red-50/50 to-transparent hover:from-red-50 hover:shadow-sm transition-all"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                            <Icon className="h-5 w-5 text-red-600" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{item.category}</p>
                            <p className="text-sm text-muted-foreground">{item.percentage}%</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg text-red-600">
                            LKR {item.amount.toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-red-600 h-2 rounded-full transition-all"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-center text-muted-foreground py-4">
                  No expense data available
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Trends Chart */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            {viewMode === "monthly"
              ? `Daily Cashflow - ${getDisplayPeriod()}`
              : `Monthly Cashflow - ${getDisplayPeriod()}`
            }
          </CardTitle>
        </CardHeader>
        <CardContent>
          {trends.length > 0 ? (
            viewMode === "monthly" ? (
              <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
                {trends.slice(-7).map((day: any) => (
                  <div
                    key={day.date}
                    className="text-center p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <p className="font-medium text-sm">{day.day}</p>
                    <p className="text-xs text-green-600 mt-1">
                      +{day.income.toLocaleString()}
                    </p>
                    <p className="text-xs text-red-600">
                      -{Math.abs(day.expense).toLocaleString()}
                    </p>
                    <p className={`text-sm font-medium mt-1 ${day.net >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {day.net >= 0 ? '+' : ''}{day.net.toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <ChartContainer
                config={{
                  income: {
                    label: "Income",
                    color: "#16a34a",
                  },
                  expense: {
                    label: "Expense",
                    color: "#dc2626",
                  },
                }}
                className="h-[400px] w-full"
              >
                <LineChart
                  data={trends}
                  margin={{ top: 20, right: 40, left: 0, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 13, fontWeight: 500 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 13 }}
                    tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        formatter={(value) => `LKR ${Number(value).toLocaleString()}`}
                      />
                    }
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="income"
                    stroke="var(--color-income)"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="expense"
                    stroke="var(--color-expense)"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ChartContainer>
            )
          ) : (
            <p className="text-center text-muted-foreground py-8">
              No trends data available
            </p>
          )}
        </CardContent>
      </Card>

      {/* Recent Transactions */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentTransactions.length > 0 ? (
              recentTransactions.map((transaction) => {
                const Icon = categoryIcons[transaction.category] || DollarSign;
                const isIncome = transaction.type === 'income';
                return (
                  <div
                    key={transaction.id}
                    className={`p-4 border rounded-lg bg-gradient-to-r ${
                      isIncome
                        ? 'from-green-50/50 to-transparent hover:from-green-50'
                        : 'from-red-50/50 to-transparent hover:from-red-50'
                    } hover:shadow-sm transition-all`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          isIncome ? 'bg-green-100' : 'bg-red-100'
                        }`}>
                          <Icon className={`h-5 w-5 ${
                            isIncome ? 'text-green-600' : 'text-red-600'
                          }`} />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{transaction.description}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {transaction.category}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {transaction.account}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className={`font-bold text-lg ${
                          isIncome ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {isIncome ? '+' : '-'} LKR {Math.abs(transaction.amount).toLocaleString()}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(transaction.date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No recent transactions available
              </p>
            )}
          </div>

          <div className="mt-6 text-center">
            <Button variant="outline">View All Transactions</Button>
          </div>
        </CardContent>
      </Card>

      {/* Account Balances Modal */}
      <Dialog open={isAccountsModalOpen} onOpenChange={setIsAccountsModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              Account Balances
            </DialogTitle>
            <DialogDescription>
              Overview of all your financial accounts
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 mt-4">
            {accounts.map((account) => {
              const Icon = accountTypeIcons[account.type] || Wallet;
              const isNegative = account.balance < 0;
              return (
                <div
                  key={account.id}
                  className={`p-4 border rounded-lg bg-gradient-to-r ${
                    isNegative
                      ? 'from-red-50/50 to-transparent hover:from-red-50'
                      : 'from-blue-50/50 to-transparent hover:from-blue-50'
                  } hover:shadow-sm transition-all`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        isNegative ? 'bg-red-100' : 'bg-blue-100'
                      }`}>
                        <Icon className={`h-5 w-5 ${
                          isNegative ? 'text-red-600' : 'text-blue-600'
                        }`} />
                      </div>
                      <div>
                        <p className="font-medium text-lg text-foreground">{account.name}</p>
                        <p className="text-sm text-muted-foreground">{account.type}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold text-xl ${isNegative ? 'text-red-600' : 'text-blue-600'}`}>
                        {isNegative ? '-' : '+'} LKR {Math.abs(account.balance).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Total Summary */}
            <div className="pt-4 border-t">
              <div className="flex items-center justify-between p-4 bg-accent/30 rounded-lg">
                <div>
                  <p className="font-semibold text-lg">Total Balance</p>
                  <p className="text-sm text-muted-foreground">Net worth across all accounts</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-2xl text-primary">
                    LKR {stats.totalBalance.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Daily Expense Breakdown Modal */}
      <Dialog open={isExpenseBreakdownOpen} onOpenChange={setIsExpenseBreakdownOpen}>
        <DialogContent className="!max-w-[80vw] w-[80vw] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-red-600" />
              Daily Expense Breakdown - {getDisplayPeriod()}
            </DialogTitle>
            <DialogDescription>
              Detailed view of your daily expenses throughout the month
            </DialogDescription>
          </DialogHeader>
          <div className="mt-6">
            {/* Summary Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="p-4 border rounded-lg bg-red-50/50">
                <p className="text-sm text-muted-foreground">Total Expense</p>
                <p className="text-2xl font-bold text-red-600">
                  LKR {TEST_DAILY_EXPENSES.reduce((sum, day) => sum + day.expense, 0).toLocaleString()}
                </p>
              </div>
              <div className="p-4 border rounded-lg bg-blue-50/50">
                <p className="text-sm text-muted-foreground">Daily Average</p>
                <p className="text-2xl font-bold text-blue-600">
                  LKR {Math.round(TEST_DAILY_EXPENSES.reduce((sum, day) => sum + day.expense, 0) / TEST_DAILY_EXPENSES.length).toLocaleString()}
                </p>
              </div>
              <div className="p-4 border rounded-lg bg-orange-50/50">
                <p className="text-sm text-muted-foreground">Highest Day</p>
                <p className="text-2xl font-bold text-orange-600">
                  LKR {Math.max(...TEST_DAILY_EXPENSES.map(d => d.expense)).toLocaleString()}
                </p>
              </div>
            </div>

            {/* Bar Chart */}
            <ChartContainer
              config={{
                expense: {
                  label: "Expense",
                  color: "#dc2626",
                },
              }}
              className="h-[500px] w-full"
            >
              <BarChart
                data={TEST_DAILY_EXPENSES}
                margin={{ top: 20, right: 40, left: 0, bottom: 80 }}
                barSize={20}
                barGap={0}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="day"
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 13, fontWeight: 500 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 13 }}
                  tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value) => `LKR ${Number(value).toLocaleString()}`}
                      labelFormatter={(label, payload) => {
                        if (payload && payload[0]) {
                          const date = new Date(payload[0].payload.date);
                          return `${label} - ${date.getDate()} ${format(date, 'MMM yyyy')}`;
                        }
                        return label;
                      }}
                    />
                  }
                />
                <ReferenceLine
                  y={Math.round(TEST_DAILY_EXPENSES.reduce((sum, day) => sum + day.expense, 0) / TEST_DAILY_EXPENSES.length)}
                  stroke="hsl(var(--primary))"
                  strokeDasharray="5 5"
                  strokeWidth={2}
                  label={{
                    value: 'Average',
                    position: 'right',
                    fill: 'hsl(var(--primary))',
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                />
                <Bar
                  dataKey="expense"
                  fill="var(--color-expense)"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          </div>
        </DialogContent>
      </Dialog>

      {/* Yearly Trends Modal */}
      <Dialog open={isYearlyTrendsOpen} onOpenChange={setIsYearlyTrendsOpen}>
        <DialogContent className="!max-w-[80vw] w-[80vw] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Yearly Income & Expense Trends - {getDisplayPeriod()}
            </DialogTitle>
            <DialogDescription>
              Detailed view of your income and expenses throughout the year
            </DialogDescription>
          </DialogHeader>
          <div className="mt-6">
            {/* Summary Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="p-4 border rounded-lg bg-green-50/50">
                <p className="text-sm text-muted-foreground">Total Income</p>
                <p className="text-2xl font-bold text-green-600">
                  LKR {TEST_MONTHLY_TRENDS.reduce((sum, month) => sum + month.income, 0).toLocaleString()}
                </p>
              </div>
              <div className="p-4 border rounded-lg bg-red-50/50">
                <p className="text-sm text-muted-foreground">Total Expense</p>
                <p className="text-2xl font-bold text-red-600">
                  LKR {TEST_MONTHLY_TRENDS.reduce((sum, month) => sum + month.expense, 0).toLocaleString()}
                </p>
              </div>
              <div className="p-4 border rounded-lg bg-blue-50/50">
                <p className="text-sm text-muted-foreground">Net Savings</p>
                <p className="text-2xl font-bold text-blue-600">
                  LKR {TEST_MONTHLY_TRENDS.reduce((sum, month) => sum + month.net, 0).toLocaleString()}
                </p>
              </div>
            </div>

            {/* Line Chart */}
            <ChartContainer
              config={{
                income: {
                  label: "Income",
                  color: "#16a34a",
                },
                expense: {
                  label: "Expense",
                  color: "#dc2626",
                },
              }}
              className="h-[500px] w-full"
            >
              <LineChart
                data={TEST_MONTHLY_TRENDS}
                margin={{ top: 20, right: 40, left: 0, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 13, fontWeight: 500 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 13 }}
                  tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value) => `LKR ${Number(value).toLocaleString()}`}
                    />
                  }
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="income"
                  stroke="var(--color-income)"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                  activeDot={{ r: 7 }}
                />
                <Line
                  type="monotone"
                  dataKey="expense"
                  stroke="var(--color-expense)"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ChartContainer>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
