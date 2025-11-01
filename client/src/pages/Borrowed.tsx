import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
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
  Users,
  ArrowUpRight,
  ArrowDownRight,
  User,
  Building2,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  History,
} from "lucide-react";
import { format } from "date-fns";

interface Payment {
  id: number;
  amount: number;
  date: string;
  note?: string;
}

interface Contact {
  id: number;
  name: string;
  type: "debtor" | "creditor";
  totalAmount: number;
  paidAmount: number;
  reason: string;
  date: string;
  dueDate: string;
  status: "pending" | "overdue" | "settled";
  contactType: "person" | "company";
  payments: Payment[];
}

// Sample data with payment history
const TEST_BORROWED: Contact[] = [
  {
    id: 1,
    name: "John Doe",
    type: "debtor",
    totalAmount: 50000,
    paidAmount: 20000,
    reason: "Emergency loan",
    date: "2025-09-15",
    dueDate: "2025-12-15",
    status: "pending",
    contactType: "person",
    payments: [
      { id: 1, amount: 10000, date: "2025-10-01", note: "First installment" },
      { id: 2, amount: 10000, date: "2025-10-15", note: "Second installment" },
    ],
  },
  {
    id: 2,
    name: "Jane Smith",
    type: "creditor",
    totalAmount: 75000,
    paidAmount: 25000,
    reason: "Car repair loan",
    date: "2025-10-01",
    dueDate: "2025-11-30",
    status: "pending",
    contactType: "person",
    payments: [
      { id: 1, amount: 25000, date: "2025-10-10", note: "Partial payment" },
    ],
  },
  {
    id: 3,
    name: "ABC Company",
    type: "debtor",
    totalAmount: 120000,
    paidAmount: 0,
    reason: "Invoice #1234 - Web Development",
    date: "2025-10-10",
    dueDate: "2025-11-10",
    status: "overdue",
    contactType: "company",
    payments: [],
  },
  {
    id: 4,
    name: "Mike Johnson",
    type: "debtor",
    totalAmount: 25000,
    paidAmount: 25000,
    reason: "Travel expenses shared",
    date: "2025-09-20",
    dueDate: "2025-10-20",
    status: "settled",
    contactType: "person",
    payments: [
      { id: 1, amount: 25000, date: "2025-10-18", note: "Full payment" },
    ],
  },
  {
    id: 5,
    name: "Sarah Williams",
    type: "creditor",
    totalAmount: 40000,
    paidAmount: 15000,
    reason: "Birthday party expenses",
    date: "2025-10-15",
    dueDate: "2025-12-01",
    status: "pending",
    contactType: "person",
    payments: [
      { id: 1, amount: 10000, date: "2025-10-20", note: "First payment" },
      { id: 2, amount: 5000, date: "2025-10-25", note: "Second payment" },
    ],
  },
  {
    id: 6,
    name: "Tom Brown",
    type: "debtor",
    totalAmount: 15000,
    paidAmount: 5000,
    reason: "Lunch expenses",
    date: "2025-10-20",
    dueDate: "2025-11-05",
    status: "pending",
    contactType: "person",
    payments: [
      { id: 1, amount: 5000, date: "2025-10-22", note: "Partial payment" },
    ],
  },
  {
    id: 7,
    name: "XYZ Services",
    type: "creditor",
    totalAmount: 200000,
    paidAmount: 50000,
    reason: "Equipment purchase loan",
    date: "2025-08-01",
    dueDate: "2026-02-01",
    status: "pending",
    contactType: "company",
    payments: [
      { id: 1, amount: 50000, date: "2025-09-01", note: "Monthly installment" },
    ],
  },
  {
    id: 8,
    name: "Emily Davis",
    type: "debtor",
    totalAmount: 30000,
    paidAmount: 30000,
    reason: "Concert tickets",
    date: "2025-10-05",
    dueDate: "2025-10-25",
    status: "settled",
    contactType: "person",
    payments: [
      { id: 1, amount: 15000, date: "2025-10-12", note: "First half" },
      { id: 2, amount: 15000, date: "2025-10-24", note: "Final payment" },
    ],
  },
];

export default function Borrowed() {
  const [contacts, setContacts] = useState<Contact[]>(TEST_BORROWED);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentNote, setPaymentNote] = useState("");

  const debtors = contacts.filter((c) => c.type === "debtor");
  const creditors = contacts.filter((c) => c.type === "creditor");

  const activeDebtors = debtors.filter((c) => c.status !== "settled");
  const activeCreditors = creditors.filter((c) => c.status !== "settled");

  const totalToReceive = activeDebtors.reduce((sum, d) => sum + (d.totalAmount - d.paidAmount), 0);
  const totalToPay = activeCreditors.reduce((sum, c) => sum + (c.totalAmount - c.paidAmount), 0);
  const netPosition = totalToReceive - totalToPay;

  const handleAddPayment = () => {
    if (!selectedContact || !paymentAmount) return;

    const amount = parseFloat(paymentAmount);
    const newPayment: Payment = {
      id: selectedContact.payments.length + 1,
      amount,
      date: new Date().toISOString().split("T")[0],
      note: paymentNote,
    };

    const updatedContacts = contacts.map((contact) => {
      if (contact.id === selectedContact.id) {
        const newPaidAmount = contact.paidAmount + amount;
        const isFullyPaid = newPaidAmount >= contact.totalAmount;
        return {
          ...contact,
          paidAmount: newPaidAmount,
          payments: [...contact.payments, newPayment],
          status: isFullyPaid ? ("settled" as const) : contact.status,
        };
      }
      return contact;
    });

    setContacts(updatedContacts);
    setSelectedContact(null);
    setIsPaymentModalOpen(false);
    setPaymentAmount("");
    setPaymentNote("");
  };

  const openPaymentModal = (contact: Contact) => {
    setSelectedContact(contact);
    setIsPaymentModalOpen(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
      case "overdue":
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-300">
            <AlertCircle className="h-3 w-3 mr-1" />
            Overdue
          </Badge>
        );
      case "settled":
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Settled
          </Badge>
        );
      default:
        return null;
    }
  };

  const renderContactCard = (contact: Contact) => {
    const remainingAmount = contact.totalAmount - contact.paidAmount;
    const progressPercentage = (contact.paidAmount / contact.totalAmount) * 100;
    const isDebtor = contact.type === "debtor";

    return (
      <Card
        key={contact.id}
        className={`shadow-card hover:shadow-elevated transition-shadow ${
          contact.status === "overdue" ? "border-red-300 border-2" : ""
        }`}
      >
        <CardContent className="p-4">
          <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    contact.contactType === "person"
                      ? isDebtor
                        ? "bg-green-100"
                        : "bg-red-100"
                      : isDebtor
                      ? "bg-green-200"
                      : "bg-red-200"
                  }`}
                >
                  {contact.contactType === "person" ? (
                    <User className={`h-6 w-6 ${isDebtor ? "text-green-600" : "text-red-600"}`} />
                  ) : (
                    <Building2 className={`h-6 w-6 ${isDebtor ? "text-green-600" : "text-red-600"}`} />
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{contact.name}</h3>
                  <p className="text-sm text-muted-foreground">{contact.reason}</p>
                </div>
              </div>
              <div className="text-right">
                <p className={`font-bold text-xl ${isDebtor ? "text-green-600" : "text-red-600"}`}>
                  {isDebtor ? "+" : "-"}LKR {contact.totalAmount.toLocaleString()}
                </p>
                <div className="flex items-center gap-1 mt-1">
                  {getStatusBadge(contact.status)}
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            {contact.status !== "settled" && (
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">
                    Paid: LKR {contact.paidAmount.toLocaleString()}
                  </span>
                  <span className="font-medium text-foreground">
                    Remaining: LKR {remainingAmount.toLocaleString()}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      isDebtor ? "bg-green-600" : "bg-red-600"
                    }`}
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
              </div>
            )}

            {/* Payment History */}
            {contact.payments.length > 0 && (
              <div className="border-t pt-3">
                <div className="flex items-center gap-2 mb-2">
                  <History className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Payment History</span>
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {contact.payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex justify-between items-center text-sm bg-gray-50 p-2 rounded"
                    >
                      <div>
                        <p className="font-medium">LKR {payment.amount.toLocaleString()}</p>
                        {payment.note && (
                          <p className="text-xs text-muted-foreground">{payment.note}</p>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(payment.date), "MMM dd, yyyy")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 border-t pt-3">
              <span className="text-xs text-muted-foreground flex items-center">
                Due: {format(new Date(contact.dueDate), "MMM dd, yyyy")}
              </span>
              <div className="ml-auto flex gap-2">
                {contact.status !== "settled" && (
                  <Button size="sm" onClick={() => openPaymentModal(contact)}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add Payment
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Borrowed Money</h1>
        <p className="text-muted-foreground">
          Track money you've lent and borrowed with installment payments
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">To Receive</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              +LKR {totalToReceive.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {activeDebtors.length} people owe you
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">To Pay</CardTitle>
            <ArrowDownRight className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              -LKR {totalToPay.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">You owe {activeCreditors.length} people</p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Position</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                netPosition >= 0 ? "text-green-600" : "text-red-600"
              }`}
            >
              {netPosition >= 0 ? "+" : ""}LKR {netPosition.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Overall balance</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="receive" className="space-y-4">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="receive" className="flex items-center gap-2">
            <ArrowUpRight className="h-4 w-4" />
            To Receive
          </TabsTrigger>
          <TabsTrigger value="pay" className="flex items-center gap-2">
            <ArrowDownRight className="h-4 w-4" />
            To Pay
          </TabsTrigger>
        </TabsList>

        {/* To Receive Tab */}
        <TabsContent value="receive" className="space-y-4">
          {debtors.filter((c) => c.status !== "settled").length > 0 ? (
            <div className="space-y-3">
              {debtors
                .filter((c) => c.status !== "settled")
                .map((contact) => renderContactCard(contact))}
            </div>
          ) : (
            <Card className="shadow-card">
              <CardContent className="p-8 text-center text-muted-foreground">
                No one owes you money
              </CardContent>
            </Card>
          )}

          {/* Settled */}
          {debtors.filter((c) => c.status === "settled").length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-gray-600" />
                Settled
              </h3>
              <div className="space-y-3 opacity-75">
                {debtors
                  .filter((c) => c.status === "settled")
                  .map((contact) => renderContactCard(contact))}
              </div>
            </div>
          )}
        </TabsContent>

        {/* To Pay Tab */}
        <TabsContent value="pay" className="space-y-4">
          {creditors.filter((c) => c.status !== "settled").length > 0 ? (
            <div className="space-y-3">
              {creditors
                .filter((c) => c.status !== "settled")
                .map((contact) => renderContactCard(contact))}
            </div>
          ) : (
            <Card className="shadow-card">
              <CardContent className="p-8 text-center text-muted-foreground">
                You don't owe anyone money
              </CardContent>
            </Card>
          )}

          {/* Settled */}
          {creditors.filter((c) => c.status === "settled").length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-gray-600" />
                Settled
              </h3>
              <div className="space-y-3 opacity-75">
                {creditors
                  .filter((c) => c.status === "settled")
                  .map((contact) => renderContactCard(contact))}
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Add Payment Modal */}
      <Dialog open={isPaymentModalOpen} onOpenChange={setIsPaymentModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Payment</DialogTitle>
            <DialogDescription>
              Record a payment {selectedContact?.type === "debtor" ? "received from" : "made to"}{" "}
              {selectedContact?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            {selectedContact && (
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Total Amount:</span>
                  <span className="font-semibold">
                    LKR {selectedContact.totalAmount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Already Paid:</span>
                  <span className="font-semibold">
                    LKR {selectedContact.paidAmount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span className="text-sm font-medium">Remaining:</span>
                  <span className="font-bold text-lg">
                    LKR {(selectedContact.totalAmount - selectedContact.paidAmount).toLocaleString()}
                  </span>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="payment-amount">Payment Amount (LKR)</Label>
              <Input
                id="payment-amount"
                type="number"
                placeholder="0.00"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment-note">Note (Optional)</Label>
              <Input
                id="payment-note"
                placeholder="e.g., Monthly installment"
                value={paymentNote}
                onChange={(e) => setPaymentNote(e.target.value)}
              />
            </div>

            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setIsPaymentModalOpen(false);
                  setPaymentAmount("");
                  setPaymentNote("");
                }}
              >
                Cancel
              </Button>
              <Button className="flex-1" onClick={handleAddPayment}>
                Add Payment
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
