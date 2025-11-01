import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Target,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Plus,
  Utensils,
  Car,
  Zap,
  Film,
  ShoppingBag,
  DollarSign,
} from "lucide-react";

interface Budget {
  id: number;
  category: string;
  limit: number;
  spent: number;
  period: "monthly" | "yearly";
  icon: any;
  color: string;
}

const TEST_BUDGETS: Budget[] = [
  {
    id: 1,
    category: "Food & Dining",
    limit: 120000,
    spent: 95000,
    period: "monthly",
    icon: Utensils,
    color: "bg-orange-500",
  },
  {
    id: 2,
    category: "Transportation",
    limit: 80000,
    spent: 72000,
    period: "monthly",
    icon: Car,
    color: "bg-blue-500",
  },
  {
    id: 3,
    category: "Utilities",
    limit: 65000,
    spent: 58000,
    period: "monthly",
    icon: Zap,
    color: "bg-yellow-500",
  },
  {
    id: 4,
    category: "Entertainment",
    limit: 55000,
    spent: 62000,
    period: "monthly",
    icon: Film,
    color: "bg-purple-500",
  },
  {
    id: 5,
    category: "Shopping",
    limit: 100000,
    spent: 45000,
    period: "monthly",
    icon: ShoppingBag,
    color: "bg-pink-500",
  },
];

export default function Budgets() {
  const [budgets, setBudgets] = useState<Budget[]>(TEST_BUDGETS);
  const [isNewBudgetOpen, setIsNewBudgetOpen] = useState(false);
  const [newBudget, setNewBudget] = useState({
    category: "",
    limit: "",
    period: "monthly",
  });

  const totalBudget = budgets.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const remainingBudget = totalBudget - totalSpent;
  const overallPercentage = (totalSpent / totalBudget) * 100;

  const onTrackBudgets = budgets.filter((b) => b.spent <= b.limit * 0.8);
  const warningBudgets = budgets.filter((b) => b.spent > b.limit * 0.8 && b.spent <= b.limit);
  const exceededBudgets = budgets.filter((b) => b.spent > b.limit);

  const getBudgetStatus = (spent: number, limit: number) => {
    const percentage = (spent / limit) * 100;
    if (percentage > 100) return { status: "exceeded", color: "text-red-600", bgColor: "bg-red-50 border-red-300" };
    if (percentage > 80) return { status: "warning", color: "text-yellow-600", bgColor: "bg-yellow-50 border-yellow-300" };
    return { status: "on-track", color: "text-green-600", bgColor: "bg-green-50 border-green-300" };
  };

  const handleAddBudget = () => {
    // Add budget logic here
    setIsNewBudgetOpen(false);
    setNewBudget({ category: "", limit: "", period: "monthly" });
  };

  const renderBudgetCard = (budget: Budget) => {
    const Icon = budget.icon;
    const percentage = (budget.spent / budget.limit) * 100;
    const remaining = budget.limit - budget.spent;
    const statusInfo = getBudgetStatus(budget.spent, budget.limit);

    return (
      <Card key={budget.id} className={`shadow-card border-2 ${statusInfo.bgColor}`}>
        <CardContent className="p-6">
          <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-full ${budget.color} flex items-center justify-center`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{budget.category}</h3>
                  <p className="text-xs text-muted-foreground capitalize">{budget.period} budget</p>
                </div>
              </div>
              {statusInfo.status === "exceeded" && (
                <Badge variant="outline" className="bg-red-50 text-red-700 border-red-300">
                  <AlertCircle className="h-3 w-3 mr-1" />
                  Over Budget
                </Badge>
              )}
              {statusInfo.status === "warning" && (
                <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300">
                  <AlertCircle className="h-3 w-3 mr-1" />
                  Near Limit
                </Badge>
              )}
              {statusInfo.status === "on-track" && (
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  On Track
                </Badge>
              )}
            </div>

            {/* Amounts */}
            <div className="space-y-2">
              <div className="flex justify-between items-baseline">
                <span className="text-sm text-muted-foreground">Spent</span>
                <span className={`text-2xl font-bold ${statusInfo.color}`}>
                  LKR {budget.spent.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-sm text-muted-foreground">Budget Limit</span>
                <span className="text-lg font-semibold">
                  LKR {budget.limit.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t">
                <span className="text-sm font-medium">
                  {remaining >= 0 ? "Remaining" : "Over by"}
                </span>
                <span className={`text-lg font-bold ${remaining >= 0 ? "text-green-600" : "text-red-600"}`}>
                  LKR {Math.abs(remaining).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Progress</span>
                <span className={`font-semibold ${statusInfo.color}`}>
                  {percentage.toFixed(1)}%
                </span>
              </div>
              <Progress
                value={Math.min(percentage, 100)}
                className="h-3"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Budget Planning</h1>
          <p className="text-muted-foreground">
            Track your spending against budget limits
          </p>
        </div>
        <Button onClick={() => setIsNewBudgetOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Budget
        </Button>
      </div>

      {/* Overall Summary */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Budget</CardTitle>
            <Target className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              LKR {totalBudget.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Across {budgets.length} categories</p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <DollarSign className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              LKR {totalSpent.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">{overallPercentage.toFixed(1)}% of budget</p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Remaining</CardTitle>
            <TrendingUp className={`h-4 w-4 ${remainingBudget >= 0 ? 'text-green-600' : 'text-red-600'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${remainingBudget >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {remainingBudget >= 0 ? '' : '-'}LKR {Math.abs(remainingBudget).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {remainingBudget >= 0 ? 'Available to spend' : 'Over budget'}
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Budget Health</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {onTrackBudgets.length}/{budgets.length}
            </div>
            <p className="text-xs text-muted-foreground">On track</p>
          </CardContent>
        </Card>
      </div>

      {/* Exceeded Budgets */}
      {exceededBudgets.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-red-600">
            <AlertCircle className="h-5 w-5" />
            Over Budget ({exceededBudgets.length})
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {exceededBudgets.map((budget) => renderBudgetCard(budget))}
          </div>
        </div>
      )}

      {/* Warning Budgets */}
      {warningBudgets.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-yellow-600">
            <AlertCircle className="h-5 w-5" />
            Near Limit ({warningBudgets.length})
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {warningBudgets.map((budget) => renderBudgetCard(budget))}
          </div>
        </div>
      )}

      {/* On Track Budgets */}
      {onTrackBudgets.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-green-600">
            <CheckCircle2 className="h-5 w-5" />
            On Track ({onTrackBudgets.length})
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {onTrackBudgets.map((budget) => renderBudgetCard(budget))}
          </div>
        </div>
      )}

      {/* New Budget Modal */}
      <Dialog open={isNewBudgetOpen} onOpenChange={setIsNewBudgetOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create New Budget</DialogTitle>
            <DialogDescription>
              Set a spending limit for a category
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={newBudget.category}
                onValueChange={(value) =>
                  setNewBudget({ ...newBudget, category: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Food & Dining">Food & Dining</SelectItem>
                  <SelectItem value="Transportation">Transportation</SelectItem>
                  <SelectItem value="Utilities">Utilities</SelectItem>
                  <SelectItem value="Entertainment">Entertainment</SelectItem>
                  <SelectItem value="Shopping">Shopping</SelectItem>
                  <SelectItem value="Healthcare">Healthcare</SelectItem>
                  <SelectItem value="Education">Education</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="limit">Budget Limit (LKR)</Label>
              <Input
                id="limit"
                type="number"
                placeholder="0.00"
                value={newBudget.limit}
                onChange={(e) =>
                  setNewBudget({ ...newBudget, limit: e.target.value })
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="period">Period</Label>
              <Select
                value={newBudget.period}
                onValueChange={(value: any) =>
                  setNewBudget({ ...newBudget, period: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setIsNewBudgetOpen(false)}
              >
                Cancel
              </Button>
              <Button className="flex-1" onClick={handleAddBudget}>
                Create Budget
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
