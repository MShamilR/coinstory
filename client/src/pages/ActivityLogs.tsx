import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Activity,
  Search,
  Filter,
  Download,
  RefreshCw,
  Calendar as CalendarIcon,
  User,
  Package,
  Shield,
  FileText,
  Clock,
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface ActivityLog {
  id: string;
  timestamp: string;
  user: string;
  module: string;
  action: string;
  description: string;
  status: "success" | "warning" | "error";
  details: Record<string, string | number>;
  ipAddress: string;
}

const mockLogs: ActivityLog[] = [
  {
    id: "1",
    timestamp: "2024-01-28T10:30:00Z",
    user: "john@livingkitchen.com",
    module: "Orders",
    action: "Order Confirmed",
    description: "Order #ORD-2024-001 confirmed for delivery",
    status: "success",
    details: { orderId: "ORD-2024-001", amount: "$125.50" },
    ipAddress: "192.168.1.100",
  },
  {
    id: "2",
    timestamp: "2024-01-28T10:25:00Z",
    user: "sarah@livingkitchen.com",
    module: "Orders",
    action: "Order Created",
    description: "New order created by customer Sarah Johnson",
    status: "success",
    details: { orderId: "ORD-2024-002", customer: "Sarah Johnson" },
    ipAddress: "192.168.1.101",
  },
  {
    id: "3",
    timestamp: "2024-01-28T10:20:00Z",
    user: "mike@livingkitchen.com",
    module: "Authentication",
    action: "Login Failed",
    description: "Failed login attempt with incorrect password",
    status: "warning",
    details: { attempts: 3 },
    ipAddress: "192.168.1.102",
  },
  {
    id: "4",
    timestamp: "2024-01-28T10:15:00Z",
    user: "john@livingkitchen.com",
    module: "Users",
    action: "User Created",
    description: "New user account created for Lisa Wang",
    status: "success",
    details: { newUser: "lisa@livingkitchen.com", role: "operator" },
    ipAddress: "192.168.1.100",
  },
  {
    id: "5",
    timestamp: "2024-01-28T10:10:00Z",
    user: "system",
    module: "Orders",
    action: "Order Cancelled",
    description: "Order #ORD-2024-003 cancelled due to payment failure",
    status: "error",
    details: { orderId: "ORD-2024-003", reason: "Payment declined" },
    ipAddress: "system",
  },
  {
    id: "6",
    timestamp: "2024-01-28T10:05:00Z",
    user: "sarah@livingkitchen.com",
    module: "Exports",
    action: "Report Generated",
    description: "Monthly sales report exported to PDF",
    status: "success",
    details: { reportType: "Monthly Sales", format: "PDF" },
    ipAddress: "192.168.1.101",
  },
];

const modules = [
  "All Modules",
  "Orders",
  "Users",
  "Authentication",
  "Analytics",
  "Exports",
  "System",
];

const actions = [
  "All Actions",
  "Order Created",
  "Order Confirmed",
  "Order Cancelled",
  "User Created",
  "User Updated",
  "Login",
  "Login Failed",
  "Report Generated",
];

export default function ActivityLogs() {
  const [logs, setLogs] = useState<ActivityLog[]>(mockLogs);
  const [filteredLogs, setFilteredLogs] = useState<ActivityLog[]>(mockLogs);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedModule, setSelectedModule] = useState("All Modules");
  const [selectedAction, setSelectedAction] = useState("All Actions");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});
  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    applyFilters(
      value,
      selectedModule,
      selectedAction,
      selectedStatus,
      dateRange
    );
  };

  const handleModuleFilter = (module: string) => {
    setSelectedModule(module);
    applyFilters(searchTerm, module, selectedAction, selectedStatus, dateRange);
  };

  const handleActionFilter = (action: string) => {
    setSelectedAction(action);
    applyFilters(searchTerm, selectedModule, action, selectedStatus, dateRange);
  };

  const handleStatusFilter = (status: string) => {
    setSelectedStatus(status);
    applyFilters(searchTerm, selectedModule, selectedAction, status, dateRange);
  };

  const applyFilters = (
    search: string,
    module: string,
    action: string,
    status: string,
    dateRange: { from?: Date; to?: Date }
  ) => {
    let filtered = logs;

    // Search filter
    if (search) {
      filtered = filtered.filter(
        (log) =>
          log.user.toLowerCase().includes(search.toLowerCase()) ||
          log.description.toLowerCase().includes(search.toLowerCase()) ||
          log.action.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Module filter
    if (module !== "All Modules") {
      filtered = filtered.filter((log) => log.module === module);
    }

    // Action filter
    if (action !== "All Actions") {
      filtered = filtered.filter((log) => log.action === action);
    }

    // Status filter
    if (status !== "all") {
      filtered = filtered.filter((log) => log.status === status);
    }

    // Date range filter
    if (dateRange.from || dateRange.to) {
      filtered = filtered.filter((log) => {
        const logDate = new Date(log.timestamp);
        if (dateRange.from && logDate < dateRange.from) return false;
        if (dateRange.to && logDate > dateRange.to) return false;
        return true;
      });
    }

    setFilteredLogs(filtered);
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "success":
        return "default";
      case "warning":
        return "secondary";
      case "error":
        return "destructive";
      default:
        return "outline";
    }
  };

  const getModuleIcon = (module: string) => {
    switch (module) {
      case "Orders":
        return Package;
      case "Users":
        return User;
      case "Authentication":
        return Shield;
      case "Exports":
        return FileText;
      default:
        return Activity;
    }
  };

  const refreshLogs = () => {
    // In a real app, this would fetch fresh data from the API
    setLogs([...mockLogs]);
    setFilteredLogs([...mockLogs]);
  };

  const exportLogs = () => {
    // In a real app, this would export the filtered logs
    const dataStr = JSON.stringify(filteredLogs, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `activity-logs-${format(new Date(), "yyyy-MM-dd")}.json`;
    link.click();
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Activity Logs</h1>
          <p className="text-muted-foreground">
            Monitor all system activities and user actions
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={refreshLogs} className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Button onClick={exportLogs} className="gap-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              <CardTitle>Filters</CardTitle>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              {showFilters ? "Hide" : "Show"} Filters
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search logs by user, action, or description..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>Module</Label>
                <Select
                  value={selectedModule}
                  onValueChange={handleModuleFilter}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {modules.map((module) => (
                      <SelectItem key={module} value={module}>
                        {module}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Action</Label>
                <Select
                  value={selectedAction}
                  onValueChange={handleActionFilter}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {actions.map((action) => (
                      <SelectItem key={action} value={action}>
                        {action}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Status</Label>
                <div className="flex flex-col gap-2">
                  {["all", "success", "warning", "error"].map((status) => (
                    <div key={status} className="flex items-center space-x-2">
                      <Checkbox
                        id={status}
                        checked={selectedStatus === status}
                        onCheckedChange={() => handleStatusFilter(status)}
                      />
                      <Label htmlFor={status} className="text-sm capitalize">
                        {status === "all" ? "All Statuses" : status}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Date Range</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !dateRange.from && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateRange.from ? (
                        dateRange.to ? (
                          <>
                            {format(dateRange.from, "LLL dd, y")} -{" "}
                            {format(dateRange.to, "LLL dd, y")}
                          </>
                        ) : (
                          format(dateRange.from, "LLL dd, y")
                        )
                      ) : (
                        <span>Pick a date range</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      initialFocus
                      mode="range"
                      defaultMonth={dateRange.from}
                      selected={{ from: dateRange.from, to: dateRange.to }}
                      onSelect={(range) => {
                        setDateRange(range || {});
                        applyFilters(
                          searchTerm,
                          selectedModule,
                          selectedAction,
                          selectedStatus,
                          range || {}
                        );
                      }}
                      numberOfMonths={2}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Logs Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Activity Logs
            <Badge variant="secondary" className="ml-2">
              {filteredLogs.length} records
            </Badge>
          </CardTitle>
          <CardDescription>
            Real-time activity tracking across all system modules
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Module</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>IP Address</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map((log) => {
                const ModuleIcon = getModuleIcon(log.module);
                return (
                  <TableRow key={log.id}>
                    <TableCell>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-3 w-3 text-muted-foreground" />
                        <div>
                          <div>
                            {format(new Date(log.timestamp), "MMM dd, yyyy")}
                          </div>
                          <div className="text-muted-foreground">
                            {format(new Date(log.timestamp), "HH:mm:ss")}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{log.user}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <ModuleIcon className="h-4 w-4 text-muted-foreground" />
                        <span>{log.module}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{log.action}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="max-w-xs">
                        <p className="text-sm">{log.description}</p>
                        {Object.keys(log.details).length > 0 && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {Object.entries(log.details)
                              .map(([key, value]) => `${key}: ${value}`)
                              .join(", ")}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(log.status)}>
                        {log.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {log.ipAddress}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
