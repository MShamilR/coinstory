import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface CODPaymentSelectProps {
  currentStatus: string;
  onStatusChange: (status: string) => void;
  disabled?: boolean;
}

const statusOptions = [
  {
    value: "PENDING",
    label: "Pending",
    color: "bg-yellow-500",
  },
  { 
    value: "PAID", 
    label: "Paid", 
    color: "bg-green-500" 
  },
];

export function CODPaymentSelect({
  currentStatus,
  onStatusChange,
  disabled,
}: CODPaymentSelectProps) {
  const currentOption = statusOptions.find(
    (option) => option.value === currentStatus
  );

  const handleValueChange = (value: string) => {
    onStatusChange(value);
  };

  return (
    <div
      onMouseDown={(e) => e.stopPropagation()}
      onMouseUp={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <Select
        value={currentStatus}
        onValueChange={handleValueChange}
        disabled={disabled}
      >
      <SelectTrigger 
        className="w-32"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <SelectValue>
          {currentOption && (
            <Badge className={`${currentOption.color} text-white text-xs`}>
              {currentOption.label}
            </Badge>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
      >
        {statusOptions.map((option) => (
          <SelectItem 
            key={option.value} 
            value={option.value}
            onClick={(e) => e.stopPropagation()}
          >
            <Badge className={`${option.color} text-white text-xs`}>
              {option.label}
            </Badge>
          </SelectItem>
        ))}
      </SelectContent>
      </Select>
    </div>
  );
}