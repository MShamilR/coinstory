import { useState } from "react";
import {
  Search,
  Filter,
  Download,
  Eye,
  MoreVertical,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  Edit,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link } from "react-router-dom";
import { toast } from "sonner";

// Test data
const TEST_TRANSACTIONS = [
  { id: 1, date: "2025-10-25", description: "Salary - October", category: "Salary", account: "Current Account", amount: 750000, type: "income" },
  { id: 2, date: "2025-10-25", description: "Supermarket", category: "Food & Dining", account: "Credit Card", amount: -12000, type: "expense" },
  { id: 3, date: "2025-10-25", description: "Freelance Project", category: "Freelance", account: "Current Account", amount: 60000, type: "income" },
  { id: 4, date: "2025-10-24", description: "Restaurant Dinner", category: "Food & Dining", account: "Credit Card", amount: -8500, type: "expense" },
  { id: 5, date: "2025-10-24", description: "Uber Rides", category: "Transportation", account: "Current Account", amount: -5000, type: "expense" },
  { id: 6, date: "2025-10-23", description: "Netflix Subscription", category: "Entertainment", account: "Credit Card", amount: -1500, type: "expense" },
  { id: 7, date: "2025-10-23", description: "Electricity Bill", category: "Utilities", account: "Current Account", amount: -15000, type: "expense" },
  { id: 8, date: "2025-10-22", description: "Online Course", category: "Education", account: "Credit Card", amount: -25000, type: "expense" },
  { id: 9, date: "2025-10-22", description: "Client Payment", category: "Freelance", account: "Current Account", amount: 40000, type: "income" },
  { id: 10, date: "2025-10-21", description: "Grocery Shopping", category: "Food & Dining", account: "Current Account", amount: -18000, type: "expense" },
  { id: 11, date: "2025-10-21", description: "Gas Station", category: "Transportation", account: "Credit Card", amount: -6000, type: "expense" },
  { id: 12, date: "2025-10-20", description: "Movie Tickets", category: "Entertainment", account: "Credit Card", amount: -3000, type: "expense" },
  { id: 13, date: "2025-10-20", description: "Consulting Fee", category: "Freelance", account: "Current Account", amount: 35000, type: "income" },
  { id: 14, date: "2025-10-19", description: "Phone Bill", category: "Utilities", account: "Current Account", amount: -4500, type: "expense" },
  { id: 15, date: "2025-10-19", description: "Coffee Shop", category: "Food & Dining", account: "Credit Card", amount: -2500, type: "expense" },
];

export default function Transactions() {
  const [transactions] = useState(TEST_TRANSACTIONS);
  const [selectedTransactions, setSelectedTransactions] = useState<Set<string>>(new Set());
  const [searchFilter, setSearchFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState<string | undefined>();
  const [categoryFilter, setCategoryFilter] = useState<string | undefined>();
  const [accountFilter, setAccountFilter] = useState<string | undefined>();

  const filteredTransactions = transactions.filter((transaction) => {
    if (searchFilter && !transaction.description.toLowerCase().includes(searchFilter.toLowerCase())) {
      return false;
    }
    if (typeFilter && transaction.type !== typeFilter) return false;
    if (categoryFilter && transaction.category !== categoryFilter) return false;
    if (accountFilter && transaction.account !== accountFilter) return false;
    return true;
  });

  const handleSearch = (value: string) => {
    setSearchFilter(value);
  };

  const handleTypeFilter = (type: string) => {
    setTypeFilter(typeFilter === type ? undefined : type);
  };

  const handleCategoryFilter = (category: string) => {
    setCategoryFilter(categoryFilter === category ? undefined : category);
  };

  const handleAccountFilter = (account: string) => {
    setAccountFilter(accountFilter === account ? undefined : account);
  };

  const handleSelectTransaction = (transactionId: string) => {
    const newSelection = new Set(selectedTransactions);
    if (newSelection.has(transactionId)) {
      newSelection.delete(transactionId);
    } else {
      newSelection.add(transactionId);
    }
    setSelectedTransactions(newSelection);
  };

  const handleSelectAll = () => {
    if (selectedTransactions.size === filteredTransactions.length) {
      setSelectedTransactions(new Set());
    } else {
      setSelectedTransactions(new Set(filteredTransactions.map(t => t.id.toString())));
    }
  };

  const handleDelete = (transactionId: number) => {
    toast.success("Transaction deleted successfully");
  };

  const handleBulkDelete = () => {
    toast.success(`${selectedTransactions.size} transactions deleted successfully`);
    setSelectedTransactions(new Set());
  };

  const handleExportCSV = () => {
    toast.info("Export functionality temporarily disabled");
  };

  const totalIncome = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = Math.abs(filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0));

  const netAmount = totalIncome - totalExpense;

  return (
    <div className="space-y-6 max-w-full overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Transactions</h1>
          <p className="text-muted-foreground">
            Manage and track all your financial transactions
          </p>
        </div>
        <div className="flex gap-2">
          {selectedTransactions.size > 0 && (
            <Button
              onClick={handleBulkDelete}
              variant="outline"
              size="sm"
              className="text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete ({selectedTransactions.size})
            </Button>
          )}
          <Button onClick={handleExportCSV} variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <Link to="/transactions/new">
            <Button size="sm" className="shadow-primary">
              Add Transaction
            </Button>
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="shadow-card hover:shadow-elevated transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Income</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              LKR {totalIncome.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              From {filteredTransactions.filter(t => t.type === 'income').length} transactions
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card hover:shadow-elevated transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <ArrowDownRight className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              LKR {totalExpense.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              From {filteredTransactions.filter(t => t.type === 'expense').length} transactions
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card hover:shadow-elevated transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Amount</CardTitle>
            <Badge variant={netAmount >= 0 ? "default" : "destructive"}>
              {netAmount >= 0 ? "Positive" : "Negative"}
            </Badge>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${netAmount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              LKR {Math.abs(netAmount).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Net cashflow
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card className="shadow-card">
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by description..."
                value={searchFilter}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant={typeFilter ? "default" : "outline"}
                    size="sm"
                  >
                    <Filter className="mr-2 h-4 w-4" />
                    Type {typeFilter && `(${typeFilter})`}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => handleTypeFilter("income")}>
                    Income
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleTypeFilter("expense")}>
                    Expense
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant={categoryFilter ? "default" : "outline"}
                    size="sm"
                  >
                    <Filter className="mr-2 h-4 w-4" />
                    Category {categoryFilter && `(${categoryFilter})`}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => handleCategoryFilter("Salary")}>
                    Salary
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleCategoryFilter("Freelance")}>
                    Freelance
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleCategoryFilter("Food & Dining")}>
                    Food & Dining
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleCategoryFilter("Transportation")}>
                    Transportation
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleCategoryFilter("Entertainment")}>
                    Entertainment
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleCategoryFilter("Utilities")}>
                    Utilities
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant={accountFilter ? "default" : "outline"}
                    size="sm"
                  >
                    <Filter className="mr-2 h-4 w-4" />
                    Account {accountFilter && `(${accountFilter})`}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => handleAccountFilter("Current Account")}>
                    Current Account
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleAccountFilter("Credit Card")}>
                    Credit Card
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleAccountFilter("Main Savings")}>
                    Main Savings
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span>All Transactions ({filteredTransactions.length})</span>
            </div>
            {selectedTransactions.size > 0 && (
              <span className="text-sm font-normal text-muted-foreground">
                {selectedTransactions.size} selected
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto overflow-y-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selectedTransactions.size === filteredTransactions.length && filteredTransactions.length > 0}
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Account</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      No transactions found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTransactions.map((transaction) => (
                    <TableRow key={transaction.id} className="hover:bg-accent/50">
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={selectedTransactions.has(transaction.id.toString())}
                          onCheckedChange={() => handleSelectTransaction(transaction.id.toString())}
                        />
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(transaction.date).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="font-medium">
                        {transaction.description}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{transaction.category}</Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {transaction.account}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {transaction.type === 'income' ? (
                            <ArrowUpRight className="h-4 w-4 text-green-600" />
                          ) : (
                            <ArrowDownRight className="h-4 w-4 text-red-600" />
                          )}
                          <span className={`font-medium ${
                            transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {transaction.type === 'income' ? '+' : ''} LKR {Math.abs(transaction.amount).toLocaleString()}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Transaction
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDelete(transaction.id)}
                              className="text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <p className="text-sm text-muted-foreground">
            Showing {filteredTransactions.length} of {transactions.length} transactions
          </p>
        </div>
      </div>
    </div>
  );
}
