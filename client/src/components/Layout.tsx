import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Home,
  Plus,
  ArrowLeftRight,
  Wallet,
  Tag,
  LogOut,
  User,
  Menu,
  X,
  Calendar as CalendarIcon,
  Repeat,
  Users,
  Target,
  BarChart3,
  TrendingUp,
  Moon,
  Sun,
  Languages,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
import { toast } from "sonner";

const navigation = [
  { name: "Dashboard", href: "/", icon: Home },
  { name: "Transactions", href: "/transactions", icon: ArrowLeftRight },
  { name: "Accounts", href: "/accounts", icon: Wallet },
  { name: "Categories", href: "/categories", icon: Tag },
  { name: "Budgets", href: "/budgets", icon: Target },
  { name: "Goals", href: "/goals", icon: TrendingUp },
  { name: "Reports", href: "/reports", icon: BarChart3 },
  { name: "Recurring", href: "/recurring", icon: Repeat },
  { name: "Borrowed", href: "/borrowed", icon: Users },
];

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isNewTransactionOpen, setIsNewTransactionOpen] = useState(false);
  const [date, setDate] = useState<Date>(new Date());
  const [type, setType] = useState<string>("expense");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [language, setLanguage] = useState<string>("en");
  const [formData, setFormData] = useState({
    description: "",
    amount: "",
    category: "",
    account: "",
    notes: "",
  });
  const location = useLocation();
  const { logout, user } = useAuth();

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
    toast.success(`Switched to ${theme === "light" ? "dark" : "light"} mode`);
  };

  const languages = [
    { code: "en", name: "English", flag: "🇬🇧" },
    { code: "si", name: "සිංහල", flag: "🇱🇰" },
    { code: "ta", name: "தமிழ்", flag: "🇱🇰" },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Transaction added successfully");
    setIsNewTransactionOpen(false);
    // Reset form
    setFormData({
      description: "",
      amount: "",
      category: "",
      account: "",
      notes: "",
    });
    setDate(new Date());
    setType("expense");
  };

  const categories = {
    income: ["Salary", "Freelance", "Investment", "Gift", "Other Income"],
    expense: ["Food & Dining", "Transportation", "Utilities", "Entertainment", "Shopping", "Healthcare", "Education", "Other Expense"],
  };

  const accounts = ["Current Account", "Main Savings", "Emergency Fund", "Credit Card"];

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 sm:w-72 transform bg-gradient-glass backdrop-blur-glass border-r border-white/10 transition-smooth md:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo/Header */}
          <div className="flex h-16 sm:h-20 items-center justify-between px-4 sm:px-6 border-b border-white/10 bg-gradient-hero">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="h-8 sm:h-12 w-8 sm:w-12 rounded-xl bg-gradient-to-br from-brand-gold to-brand-dark flex items-center justify-center shadow-lg">
                <Wallet className="h-4 sm:h-6 w-4 sm:w-6 text-white" />
              </div>
              <div>
                <h1 className="text-sm sm:text-lg font-bold text-white">
                  COINSTORY
                </h1>
                <p className="text-xs text-white/70">Finance Tracker</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden text-white hover:bg-white/10"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 p-3 sm:p-6">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    "flex items-center gap-2 sm:gap-3 rounded-xl px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-medium transition-smooth group",
                    isActive
                      ? "bg-gradient-primary text-white shadow-glow"
                      : "text-brand-dark hover:bg-white/50 hover:text-brand-dark hover:shadow-card"
                  )}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon
                    className={cn(
                      "h-4 w-4 sm:h-5 sm:w-5 transition-smooth",
                      isActive
                        ? "text-white"
                        : "text-brand-gold group-hover:text-brand-dark"
                    )}
                  />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-3 sm:p-6 border-t border-white/10">
            <div className="text-center flex flex-row items-center justify-between">
              <div className="flex items-center justify-center gap-1 sm:gap-2">
                <div className="h-4 sm:h-6 w-4 sm:w-6 rounded-lg bg-gradient-to-br from-brand-gold to-brand-dark flex items-center justify-center opacity-80">
                  <Wallet className="h-2 sm:h-3 w-2 sm:w-3 text-white" />
                </div>
                <p className="text-xs font-medium text-brand-dark/80">
                  The Money Story
                </p>
              </div>
              <p className="text-xs text-brand-dark/50">v1.0 • Finance</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="sm:md:ml-64 md:ml-72">
        {/* Top header - visible on all screens */}
        <div className="sticky top-0 z-30 flex h-14 md:h-16 items-center justify-between border-b border-white/10 bg-gradient-glass backdrop-blur-glass px-3 md:px-6">
          {/* Left side - Menu (mobile) or empty (desktop) */}
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(true)}
              className="md:hidden"
            >
              <Menu className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2 md:hidden">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-brand-gold to-brand-dark flex items-center justify-center">
                <Wallet className="h-4 w-4 text-white" />
              </div>
              <h1 className="text-base font-semibold text-brand-dark">
                The Money Story
              </h1>
            </div>
          </div>

          {/* Right side - Controls */}
          <div className="flex items-center gap-2 md:gap-4">
            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              className="h-9 w-9 rounded-full hover:bg-white/50"
            >
              {theme === "light" ? (
                <Moon className="h-4 w-4 text-brand-dark" />
              ) : (
                <Sun className="h-4 w-4 text-brand-dark" />
              )}
            </Button>

            {/* Language Selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-9 gap-1 md:gap-2 hover:bg-white/50"
                >
                  <Languages className="h-4 w-4 text-brand-dark" />
                  <span className="hidden md:inline text-sm text-brand-dark">
                    {languages.find((lang) => lang.code === language)?.name}
                  </span>
                  <ChevronDown className="h-3 w-3 text-brand-dark" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {languages.map((lang) => (
                  <DropdownMenuItem
                    key={lang.code}
                    onClick={() => {
                      setLanguage(lang.code);
                      toast.success(`Language changed to ${lang.name}`);
                    }}
                    className={cn(
                      "cursor-pointer",
                      language === lang.code && "bg-brand-light"
                    )}
                  >
                    <span className="mr-2">{lang.flag}</span>
                    {lang.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-9 gap-2 hover:bg-white/50"
                >
                  <div className="relative">
                    <div className="h-7 w-7 rounded-full bg-gradient-to-br from-brand-gold to-brand-dark flex items-center justify-center shadow-lg">
                      <User className="h-4 w-4 text-white" />
                    </div>
                    <div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 bg-green-500 rounded-full border-2 border-white shadow-sm"></div>
                  </div>
                  <span className="hidden md:inline text-sm text-brand-dark font-medium max-w-[150px] truncate">
                    {user?.email}
                  </span>
                  <ChevronDown className="h-3 w-3 text-brand-dark hidden md:inline" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-2 py-1.5">
                  <p className="text-sm font-medium text-brand-dark">
                    {user?.email}
                  </p>
                  <p className="text-xs text-brand-dark/60 capitalize">
                    {user?.role}
                  </p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={logout}
                  className="cursor-pointer text-red-600 focus:text-red-700 focus:bg-red-50"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Page content */}
        <main className="min-h-screen bg-white p-3 sm:p-4 md:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>

      {/* Floating Action Button */}
      <Button
        onClick={() => setIsNewTransactionOpen(true)}
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-all z-40 bg-gradient-to-br from-brand-gold to-brand-dark hover:scale-110"
        size="icon"
      >
        <Plus className="h-6 w-6 text-white" />
      </Button>

      {/* New Transaction Modal */}
      <Dialog open={isNewTransactionOpen} onOpenChange={setIsNewTransactionOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>New Transaction</DialogTitle>
            <DialogDescription>
              Add a new financial transaction
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6 mt-4">
            {/* Transaction Type */}
            <div className="space-y-2">
              <Label>Transaction Type</Label>
              <RadioGroup value={type} onValueChange={setType} className="flex gap-4">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="income" id="income" />
                  <Label htmlFor="income" className="cursor-pointer">Income</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="expense" id="expense" />
                  <Label htmlFor="expense" className="cursor-pointer">Expense</Label>
                </div>
              </RadioGroup>
            </div>

            {/* Date */}
            <div className="space-y-2">
              <Label>Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={(newDate) => newDate && setDate(newDate)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                placeholder="Enter transaction description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                required
              />
            </div>

            {/* Amount */}
            <div className="space-y-2">
              <Label htmlFor="amount">Amount (LKR)</Label>
              <Input
                id="amount"
                type="number"
                placeholder="0.00"
                value={formData.amount}
                onChange={(e) =>
                  setFormData({ ...formData, amount: e.target.value })
                }
                required
              />
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) =>
                  setFormData({ ...formData, category: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories[type as keyof typeof categories].map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Account */}
            <div className="space-y-2">
              <Label htmlFor="account">Account</Label>
              <Select
                value={formData.account}
                onValueChange={(value) =>
                  setFormData({ ...formData, account: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select account" />
                </SelectTrigger>
                <SelectContent>
                  {accounts.map((account) => (
                    <SelectItem key={account} value={account}>
                      {account}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="Add any additional notes"
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
                rows={3}
              />
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setIsNewTransactionOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" className="flex-1">
                Add Transaction
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
