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
import { Textarea } from "@/components/ui/textarea";
import {
  Target,
  Plus,
  TrendingUp,
  Calendar,
  DollarSign,
  Plane,
  Home,
  GraduationCap,
  Car as CarIcon,
  Sparkles,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { format, differenceInDays } from "date-fns";

interface Goal {
  id: number;
  name: string;
  description: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  category: string;
  icon: any;
  color: string;
  status: "active" | "completed" | "paused";
}

const TEST_GOALS: Goal[] = [
  {
    id: 1,
    name: "Vacation to Maldives",
    description: "Dream vacation with family",
    targetAmount: 500000,
    currentAmount: 320000,
    targetDate: "2026-06-01",
    category: "Travel",
    icon: Plane,
    color: "bg-blue-500",
    status: "active",
  },
  {
    id: 2,
    name: "Down Payment for House",
    description: "Save for 20% down payment",
    targetAmount: 5000000,
    currentAmount: 2100000,
    targetDate: "2027-12-31",
    category: "Housing",
    icon: Home,
    color: "bg-green-500",
    status: "active",
  },
  {
    id: 3,
    name: "Master's Degree Fund",
    description: "Education savings for MBA",
    targetAmount: 2000000,
    currentAmount: 850000,
    targetDate: "2026-08-01",
    category: "Education",
    icon: GraduationCap,
    color: "bg-purple-500",
    status: "active",
  },
  {
    id: 4,
    name: "New Car",
    description: "Save for car down payment",
    targetAmount: 1500000,
    currentAmount: 1500000,
    targetDate: "2025-10-01",
    category: "Vehicle",
    icon: CarIcon,
    color: "bg-orange-500",
    status: "completed",
  },
  {
    id: 5,
    name: "Emergency Fund",
    description: "6 months of expenses",
    targetAmount: 3000000,
    currentAmount: 1200000,
    targetDate: "2026-12-31",
    category: "Savings",
    icon: Sparkles,
    color: "bg-pink-500",
    status: "active",
  },
];

export default function Goals() {
  const [goals, setGoals] = useState<Goal[]>(TEST_GOALS);
  const [isNewGoalOpen, setIsNewGoalOpen] = useState(false);
  const [isAddMoneyOpen, setIsAddMoneyOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [addMoneyAmount, setAddMoneyAmount] = useState("");

  const activeGoals = goals.filter((g) => g.status === "active");
  const completedGoals = goals.filter((g) => g.status === "completed");

  const totalTargetAmount = activeGoals.reduce((sum, g) => sum + g.targetAmount, 0);
  const totalCurrentAmount = activeGoals.reduce((sum, g) => sum + g.currentAmount, 0);
  const totalRemainingAmount = totalTargetAmount - totalCurrentAmount;
  const overallProgress = (totalCurrentAmount / totalTargetAmount) * 100;

  const handleAddMoney = () => {
    if (!selectedGoal || !addMoneyAmount) return;

    const amount = parseFloat(addMoneyAmount);
    const updatedGoals = goals.map((goal) => {
      if (goal.id === selectedGoal.id) {
        const newCurrentAmount = goal.currentAmount + amount;
        const isCompleted = newCurrentAmount >= goal.targetAmount;
        return {
          ...goal,
          currentAmount: newCurrentAmount,
          status: isCompleted ? ("completed" as const) : goal.status,
        };
      }
      return goal;
    });

    setGoals(updatedGoals);
    setIsAddMoneyOpen(false);
    setSelectedGoal(null);
    setAddMoneyAmount("");
  };

  const openAddMoney = (goal: Goal) => {
    setSelectedGoal(goal);
    setIsAddMoneyOpen(true);
  };

  const getDaysRemaining = (targetDate: string) => {
    const days = differenceInDays(new Date(targetDate), new Date());
    if (days < 0) return "Overdue";
    if (days === 0) return "Today";
    if (days === 1) return "1 day";
    return `${days} days`;
  };

  const renderGoalCard = (goal: Goal) => {
    const Icon = goal.icon;
    const progressPercentage = (goal.currentAmount / goal.targetAmount) * 100;
    const remaining = goal.targetAmount - goal.currentAmount;
    const daysRemaining = getDaysRemaining(goal.targetDate);
    const monthlyTarget = remaining / (differenceInDays(new Date(goal.targetDate), new Date()) / 30);

    return (
      <Card key={goal.id} className="shadow-card hover:shadow-elevated transition-shadow">
        <CardContent className="p-6">
          <div className="space-y-4">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-14 h-14 rounded-full ${goal.color} flex items-center justify-center`}>
                  <Icon className="h-7 w-7 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-foreground">{goal.name}</h3>
                  <p className="text-sm text-muted-foreground">{goal.description}</p>
                  <Badge variant="outline" className="mt-1">
                    {goal.category}
                  </Badge>
                </div>
              </div>
              {goal.status === "completed" && (
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Completed
                </Badge>
              )}
            </div>

            {/* Progress */}
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-semibold text-primary">
                  {progressPercentage.toFixed(1)}%
                </span>
              </div>
              <Progress value={Math.min(progressPercentage, 100)} className="h-3" />
            </div>

            {/* Amounts */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Current</p>
                <p className="text-lg font-bold text-green-600">
                  LKR {goal.currentAmount.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Target</p>
                <p className="text-lg font-bold text-blue-600">
                  LKR {goal.targetAmount.toLocaleString()}
                </p>
              </div>
            </div>

            {goal.status !== "completed" && (
              <>
                {/* Remaining & Timeline */}
                <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                  <div>
                    <p className="text-xs text-muted-foreground">Remaining</p>
                    <p className="text-base font-semibold">
                      LKR {remaining.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Time Left</p>
                    <p className="text-base font-semibold flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {daysRemaining}
                    </p>
                  </div>
                </div>

                {/* Monthly Target */}
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-xs text-muted-foreground mb-1">Save Monthly to Reach Goal</p>
                  <p className="text-lg font-bold text-blue-600">
                    LKR {Math.ceil(monthlyTarget).toLocaleString()}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button className="flex-1" onClick={() => openAddMoney(goal)}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add Money
                  </Button>
                </div>
              </>
            )}

            {/* Target Date */}
            <div className="text-xs text-muted-foreground flex items-center gap-1 justify-end">
              <Calendar className="h-3 w-3" />
              Target: {format(new Date(goal.targetDate), "MMM dd, yyyy")}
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
          <h1 className="text-3xl font-bold text-foreground">Savings Goals</h1>
          <p className="text-muted-foreground">
            Set and track your financial goals
          </p>
        </div>
        <Button onClick={() => setIsNewGoalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Goal
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Goals</CardTitle>
            <Target className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {activeGoals.length}
            </div>
            <p className="text-xs text-muted-foreground">
              {completedGoals.length} completed
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Target</CardTitle>
            <DollarSign className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              LKR {totalTargetAmount.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Across all goals</p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saved So Far</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              LKR {totalCurrentAmount.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {overallProgress.toFixed(1)}% of total
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Remaining</CardTitle>
            <Target className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              LKR {totalRemainingAmount.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">To reach all goals</p>
          </CardContent>
        </Card>
      </div>

      {/* Active Goals */}
      {activeGoals.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Target className="h-5 w-5 text-blue-600" />
            Active Goals ({activeGoals.length})
          </h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
            {activeGoals.map((goal) => renderGoalCard(goal))}
          </div>
        </div>
      )}

      {/* Completed Goals */}
      {completedGoals.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-green-600">
            <CheckCircle2 className="h-5 w-5" />
            Completed Goals ({completedGoals.length})
          </h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2 opacity-75">
            {completedGoals.map((goal) => renderGoalCard(goal))}
          </div>
        </div>
      )}

      {/* New Goal Modal */}
      <Dialog open={isNewGoalOpen} onOpenChange={setIsNewGoalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create New Goal</DialogTitle>
            <DialogDescription>
              Set a savings goal to work towards
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="goal-name">Goal Name</Label>
              <Input id="goal-name" placeholder="e.g., Vacation to Bali" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="goal-description">Description</Label>
              <Textarea
                id="goal-description"
                placeholder="Brief description of your goal"
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="goal-amount">Target Amount (LKR)</Label>
              <Input id="goal-amount" type="number" placeholder="0.00" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="goal-date">Target Date</Label>
              <Input id="goal-date" type="date" required />
            </div>

            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setIsNewGoalOpen(false)}
              >
                Cancel
              </Button>
              <Button className="flex-1">Create Goal</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Money Modal */}
      <Dialog open={isAddMoneyOpen} onOpenChange={setIsAddMoneyOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Money to Goal</DialogTitle>
            <DialogDescription>
              Record a contribution to {selectedGoal?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            {selectedGoal && (
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Current Amount:</span>
                  <span className="font-semibold">
                    LKR {selectedGoal.currentAmount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Target Amount:</span>
                  <span className="font-semibold">
                    LKR {selectedGoal.targetAmount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span className="text-sm font-medium">Remaining:</span>
                  <span className="font-bold text-lg">
                    LKR {(selectedGoal.targetAmount - selectedGoal.currentAmount).toLocaleString()}
                  </span>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="add-amount">Amount to Add (LKR)</Label>
              <Input
                id="add-amount"
                type="number"
                placeholder="0.00"
                value={addMoneyAmount}
                onChange={(e) => setAddMoneyAmount(e.target.value)}
                required
              />
            </div>

            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setIsAddMoneyOpen(false);
                  setAddMoneyAmount("");
                }}
              >
                Cancel
              </Button>
              <Button className="flex-1" onClick={handleAddMoney}>
                Add Money
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
