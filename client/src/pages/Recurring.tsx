import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Repeat,
  Play,
  Pause,
  Trash2,
  Tv,
  Music,
  Dumbbell,
  Wifi,
  Smartphone,
  Cloud,
  Shield,
  Film,
} from "lucide-react";

// Sample data for recurring transactions
const TEST_RECURRING = [
  {
    id: 1,
    name: "Netflix Subscription",
    category: "Entertainment",
    amount: 1500,
    frequency: "Monthly",
    nextDate: "2025-11-01",
    account: "Credit Card",
    status: "active",
    icon: Tv,
    color: "bg-red-500",
  },
  {
    id: 2,
    name: "Spotify Premium",
    category: "Entertainment",
    amount: 900,
    frequency: "Monthly",
    nextDate: "2025-11-05",
    account: "Credit Card",
    status: "active",
    icon: Music,
    color: "bg-green-500",
  },
  {
    id: 3,
    name: "Gym Membership",
    category: "Health & Fitness",
    amount: 3500,
    frequency: "Monthly",
    nextDate: "2025-11-10",
    account: "Current Account",
    status: "active",
    icon: Dumbbell,
    color: "bg-orange-500",
  },
  {
    id: 4,
    name: "Internet Bill",
    category: "Utilities",
    amount: 2500,
    frequency: "Monthly",
    nextDate: "2025-11-15",
    account: "Current Account",
    status: "active",
    icon: Wifi,
    color: "bg-blue-500",
  },
  {
    id: 5,
    name: "Mobile Plan",
    category: "Utilities",
    amount: 1200,
    frequency: "Monthly",
    nextDate: "2025-11-20",
    account: "Current Account",
    status: "active",
    icon: Smartphone,
    color: "bg-purple-500",
  },
  {
    id: 6,
    name: "Cloud Storage",
    category: "Software",
    amount: 500,
    frequency: "Monthly",
    nextDate: "2025-11-25",
    account: "Credit Card",
    status: "active",
    icon: Cloud,
    color: "bg-cyan-500",
  },
  {
    id: 7,
    name: "Antivirus Software",
    category: "Software",
    amount: 800,
    frequency: "Monthly",
    nextDate: "2025-11-28",
    account: "Credit Card",
    status: "paused",
    icon: Shield,
    color: "bg-gray-500",
  },
  {
    id: 8,
    name: "Disney+ Subscription",
    category: "Entertainment",
    amount: 1100,
    frequency: "Monthly",
    nextDate: "2025-11-12",
    account: "Credit Card",
    status: "paused",
    icon: Film,
    color: "bg-indigo-500",
  },
];

export default function Recurring() {
  const [subscriptions] = useState(TEST_RECURRING);

  const activeSubscriptions = subscriptions.filter((s) => s.status === "active");
  const pausedSubscriptions = subscriptions.filter((s) => s.status === "paused");

  const totalMonthly = activeSubscriptions.reduce((sum, sub) => sum + sub.amount, 0);
  const totalYearly = totalMonthly * 12;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Recurring Transactions</h1>
        <p className="text-muted-foreground">
          Manage your subscriptions and recurring payments
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
            <Repeat className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {activeSubscriptions.length}
            </div>
            <p className="text-xs text-muted-foreground">
              {pausedSubscriptions.length} paused
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Total</CardTitle>
            <Repeat className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              LKR {totalMonthly.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Per month</p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Yearly Total</CardTitle>
            <Repeat className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              LKR {totalYearly.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Per year</p>
          </CardContent>
        </Card>
      </div>

      {/* Active Subscriptions */}
      <div>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Play className="h-5 w-5 text-green-600" />
          Active Subscriptions
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {activeSubscriptions.map((sub) => {
            const Icon = sub.icon;
            return (
              <Card
                key={sub.id}
                className="shadow-card hover:shadow-elevated transition-shadow"
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-full ${sub.color} flex items-center justify-center`}>
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">{sub.name}</h3>
                        <p className="text-xs text-muted-foreground">{sub.category}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Amount</span>
                      <span className="font-bold text-lg text-red-600">
                        LKR {sub.amount.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Frequency</span>
                      <Badge variant="outline">{sub.frequency}</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Next Payment</span>
                      <span className="text-sm font-medium">
                        {new Date(sub.nextDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Account</span>
                      <span className="text-sm">{sub.account}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      <Pause className="h-4 w-4 mr-1" />
                      Pause
                    </Button>
                    <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Paused Subscriptions */}
      {pausedSubscriptions.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Pause className="h-5 w-5 text-gray-600" />
            Paused Subscriptions
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {pausedSubscriptions.map((sub) => {
              const Icon = sub.icon;
              return (
                <Card
                  key={sub.id}
                  className="shadow-card hover:shadow-elevated transition-shadow opacity-75"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-full ${sub.color} flex items-center justify-center opacity-50`}>
                          <Icon className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-foreground">{sub.name}</h3>
                          <p className="text-xs text-muted-foreground">{sub.category}</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Amount</span>
                        <span className="font-bold text-lg text-gray-600">
                          LKR {sub.amount.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Status</span>
                        <Badge variant="secondary">Paused</Badge>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Play className="h-4 w-4 mr-1" />
                        Resume
                      </Button>
                      <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
