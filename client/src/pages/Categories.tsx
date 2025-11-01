import { useState } from "react";
import {
  Plus,
  Edit,
  Trash2,
  Tag,
  ArrowUpRight,
  ArrowDownRight,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

// Test data
const TEST_INCOME_CATEGORIES = [
  { id: 1, name: "Salary", color: "bg-green-500", transactionCount: 1, totalAmount: 750000 },
  { id: 2, name: "Freelance", color: "bg-blue-500", transactionCount: 3, totalAmount: 135000 },
  { id: 3, name: "Investment", color: "bg-purple-500", transactionCount: 0, totalAmount: 0 },
  { id: 4, name: "Gift", color: "bg-pink-500", transactionCount: 0, totalAmount: 0 },
  { id: 5, name: "Other Income", color: "bg-gray-500", transactionCount: 0, totalAmount: 0 },
];

const TEST_EXPENSE_CATEGORIES = [
  { id: 6, name: "Food & Dining", color: "bg-red-500", transactionCount: 4, totalAmount: 40500 },
  { id: 7, name: "Transportation", color: "bg-orange-500", transactionCount: 2, totalAmount: 11000 },
  { id: 8, name: "Utilities", color: "bg-yellow-500", transactionCount: 2, totalAmount: 19500 },
  { id: 9, name: "Entertainment", color: "bg-indigo-500", transactionCount: 2, totalAmount: 4500 },
  { id: 10, name: "Shopping", color: "bg-teal-500", transactionCount: 0, totalAmount: 0 },
  { id: 11, name: "Healthcare", color: "bg-cyan-500", transactionCount: 0, totalAmount: 0 },
  { id: 12, name: "Education", color: "bg-violet-500", transactionCount: 1, totalAmount: 25000 },
  { id: 13, name: "Other Expense", color: "bg-slate-500", transactionCount: 0, totalAmount: 0 },
];

export default function Categories() {
  const [incomeCategories] = useState(TEST_INCOME_CATEGORIES);
  const [expenseCategories] = useState(TEST_EXPENSE_CATEGORIES);

  const handleEdit = (categoryId: number) => {
    toast.info("Edit category functionality");
  };

  const handleDelete = (categoryId: number) => {
    toast.success("Category deleted successfully");
  };

  const handleAddCategory = (type: string) => {
    toast.info(`Add ${type} category functionality`);
  };

  const totalIncomeCategories = incomeCategories.length;
  const totalExpenseCategories = expenseCategories.length;
  const totalIncome = incomeCategories.reduce((sum, cat) => sum + cat.totalAmount, 0);
  const totalExpense = expenseCategories.reduce((sum, cat) => sum + cat.totalAmount, 0);

  const renderCategoriesTable = (categories: typeof incomeCategories, type: "income" | "expense") => (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Category</TableHead>
            <TableHead>Transactions</TableHead>
            <TableHead>Total Amount</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {categories.map((category) => (
            <TableRow key={category.id} className="hover:bg-accent/50">
              <TableCell>
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${category.color}`} />
                  <div>
                    <p className="font-medium">{category.name}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline">{category.transactionCount} transactions</Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  {type === "income" ? (
                    <ArrowUpRight className="h-4 w-4 text-green-600" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4 text-red-600" />
                  )}
                  <span className={`font-medium ${
                    type === "income" ? 'text-green-600' : 'text-red-600'
                  }`}>
                    LKR {category.totalAmount.toLocaleString()}
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(category.id)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(category.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );

  return (
    <div className="space-y-6 max-w-full overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Categories</h1>
          <p className="text-muted-foreground">
            Organize your transactions into income and expense categories
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card className="shadow-card hover:shadow-elevated transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Income Categories</CardTitle>
            <Tag className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {totalIncomeCategories}
            </div>
            <p className="text-xs text-muted-foreground">
              Active categories
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card hover:shadow-elevated transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expense Categories</CardTitle>
            <Tag className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {totalExpenseCategories}
            </div>
            <p className="text-xs text-muted-foreground">
              Active categories
            </p>
          </CardContent>
        </Card>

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
              This month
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
              This month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Categories Tables */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Manage Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="income" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="income">Income Categories</TabsTrigger>
              <TabsTrigger value="expense">Expense Categories</TabsTrigger>
            </TabsList>
            <TabsContent value="income" className="space-y-4">
              <div className="flex justify-end">
                <Button onClick={() => handleAddCategory("income")} size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Income Category
                </Button>
              </div>
              {renderCategoriesTable(incomeCategories, "income")}
            </TabsContent>
            <TabsContent value="expense" className="space-y-4">
              <div className="flex justify-end">
                <Button onClick={() => handleAddCategory("expense")} size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Expense Category
                </Button>
              </div>
              {renderCategoriesTable(expenseCategories, "expense")}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
