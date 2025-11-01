import { useState } from "react";
import {
  Plus,
  Edit,
  Trash2,
  Wallet,
  CreditCard,
  PiggyBank,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";

// Test data
const TEST_ACCOUNTS = [
  {
    id: 1,
    name: "Main Savings",
    type: "Savings",
    balance: 1200000,
    color: "bg-blue-500",
    icon: PiggyBank,
    description: "Primary savings account",
  },
  {
    id: 2,
    name: "Current Account",
    type: "Checking",
    balance: 850000,
    color: "bg-green-500",
    icon: Wallet,
    description: "Daily transactions account",
  },
  {
    id: 3,
    name: "Emergency Fund",
    type: "Savings",
    balance: 350000,
    color: "bg-purple-500",
    icon: PiggyBank,
    description: "Emergency savings",
  },
  {
    id: 4,
    name: "Credit Card",
    type: "Credit",
    balance: -50000,
    color: "bg-red-500",
    icon: CreditCard,
    description: "Credit card balance",
  },
  {
    id: 5,
    name: "Investment Account",
    type: "Investment",
    balance: 500000,
    color: "bg-yellow-500",
    icon: TrendingUp,
    description: "Stock and investment portfolio",
  },
];

export default function Accounts() {
  const [accounts] = useState(TEST_ACCOUNTS);

  const handleEdit = (accountId: number) => {
    toast.info("Edit account functionality");
  };

  const handleDelete = (accountId: number) => {
    toast.success("Account deleted successfully");
  };

  const handleAddAccount = () => {
    toast.info("Add account functionality");
  };

  const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0);
  const totalAssets = accounts.filter(a => a.balance > 0).reduce((sum, a) => sum + a.balance, 0);
  const totalLiabilities = Math.abs(accounts.filter(a => a.balance < 0).reduce((sum, a) => sum + a.balance, 0));

  return (
    <div className="space-y-6 max-w-full overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Accounts</h1>
          <p className="text-muted-foreground">
            Manage your bank accounts and financial institutions
          </p>
        </div>
        <Button onClick={handleAddAccount} size="sm" className="shadow-primary">
          <Plus className="mr-2 h-4 w-4" />
          Add Account
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="shadow-card hover:shadow-elevated transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${totalBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              LKR {Math.abs(totalBalance).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Net worth across all accounts
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card hover:shadow-elevated transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Assets</CardTitle>
            <PiggyBank className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              LKR {totalAssets.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Sum of positive balances
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card hover:shadow-elevated transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Liabilities</CardTitle>
            <CreditCard className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              LKR {totalLiabilities.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Sum of negative balances
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Accounts Table */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>All Accounts ({accounts.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Balance</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {accounts.map((account) => {
                  const Icon = account.icon;
                  return (
                    <TableRow key={account.id} className="hover:bg-accent/50">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full ${account.color} flex items-center justify-center`}>
                            <Icon className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <p className="font-medium">{account.name}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{account.type}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {account.description}
                      </TableCell>
                      <TableCell>
                        <span className={`font-medium ${account.balance < 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {account.balance < 0 ? '-' : '+'} LKR {Math.abs(account.balance).toLocaleString()}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(account.id)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(account.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
