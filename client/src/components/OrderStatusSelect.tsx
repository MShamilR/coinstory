import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface OrderStatusSelectProps {
  currentStatus: string;
  onStatusChange: (status: string) => void;
  disabled?: boolean;
}

const statusOptions = [
  {
    value: "UNCONFIRMED",
    label: "Unconfirmed",
    color: "bg-status-unconfirmed",
  },
  { value: "CONFIRMED", label: "Confirmed", color: "bg-status-confirmed" },
  {
    value: "SHIPPED",
    label: "Ready to Ship",
    color: "bg-status-pending",
  },
  { value: "RETURNED", label: "Shipped", color: "bg-status-shipped" },
  { value: "FAKE_ORDER", label: "Fake Order", color: "bg-status-fake" },
];

export function OrderStatusSelect({
  currentStatus,
  onStatusChange,
  disabled,
}: OrderStatusSelectProps) {
  const currentOption = statusOptions.find(
    (option) => option.value === currentStatus
  );

  return (
    <Select
      value={currentStatus}
      onValueChange={onStatusChange}
      disabled={disabled}
    >
      <SelectTrigger className="w-40">
        <SelectValue>
          {currentOption && (
            <Badge className={`${currentOption.color} text-white text-xs`}>
              {currentOption.label}
            </Badge>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {statusOptions.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            <Badge className={`${option.color} text-white text-xs`}>
              {option.label}
            </Badge>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
