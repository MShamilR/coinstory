import { useState, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCosts } from '@/hooks/api-hooks/cost/use-costs-list.api';
import type { TCost } from '@/types/cost.d';

interface CostSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onCostSelect: (cost: TCost) => void;
  placeholder?: string;
  className?: string;
  excludeCostIds?: number[];
}

export const CostSearchInput = ({
  value,
  onChange,
  onCostSelect,
  placeholder = "Search costs by description...",
  className,
  excludeCostIds = [],
}: CostSearchInputProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [lastSelectedValue, setLastSelectedValue] = useState<string>('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Fetch all costs matching search
  const { data: costsData, isLoading } = useCosts({
    pagination: { page: 1, limit: 100 },
    filters: { search: value.length >= 1 ? value : undefined },
  });

  // Separate costs into assignable and already assigned
  const allCosts = costsData?.data || [];
  const assignableCosts = allCosts.filter(
    (cost) => !cost.orderId && !excludeCostIds.includes(cost.id)
  );
  const assignedCosts = allCosts.filter(
    (cost) => cost.orderId || excludeCostIds.includes(cost.id)
  );

  useEffect(() => {
    const shouldShow = value.length >= 1 && value !== lastSelectedValue;
    setIsOpen(shouldShow);
    setSelectedIndex(-1);
  }, [value, lastSelectedValue]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    if (newValue !== lastSelectedValue) {
      setLastSelectedValue('');
    }
    onChange(newValue);
  };

  const handleSuggestionClick = (cost: TCost) => {
    onChange('');
    onCostSelect(cost);
    setIsOpen(false);
    setSelectedIndex(-1);
    setLastSelectedValue('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev =>
          prev < assignableCosts.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < assignableCosts.length) {
          handleSuggestionClick(assignableCosts[selectedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setSelectedIndex(-1);
        inputRef.current?.blur();
        break;
    }
  };

  const handleInputBlur = (e: React.FocusEvent) => {
    if (e.relatedTarget && (e.relatedTarget as HTMLElement).closest('.cost-suggestion-list')) {
      return;
    }
    setTimeout(() => setIsOpen(false), 200);
  };

  const handleInputFocus = () => {
    if (value.length >= 1 && value !== lastSelectedValue) {
      setIsOpen(true);
    }
  };

  return (
    <div className="relative">
      <div className="relative">
        <Input
          ref={inputRef}
          value={value}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onBlur={handleInputBlur}
          onFocus={handleInputFocus}
          placeholder={placeholder}
          className={className}
        />
        {isLoading && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          </div>
        )}
      </div>

      {isOpen && (
        <Card className="absolute top-full left-0 right-0 z-50 mt-1 max-h-60 overflow-auto shadow-md">
          <div className="p-1 cost-suggestion-list">
            {assignableCosts.length > 0 || assignedCosts.length > 0 ? (
              <>
                {/* Assignable costs */}
                {assignableCosts.map((cost, index) => (
                  <Button
                    key={cost.id}
                    variant="ghost"
                    className={cn(
                      "w-full justify-start text-left h-auto p-3 hover:bg-accent",
                      selectedIndex === index && "bg-accent"
                    )}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleSuggestionClick(cost)}
                  >
                    <div className="flex flex-col items-start gap-1 w-full">
                      <div className="flex items-center justify-between w-full">
                        <span className="font-medium truncate">{cost.description}</span>
                        <span className="text-sm font-semibold text-primary ml-2">
                          LKR {cost.amount.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex gap-4 text-xs text-muted-foreground">
                        <span>{cost.category}</span>
                        <span>{new Date(cost.date).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </Button>
                ))}

                {/* Already assigned costs - grayed out */}
                {assignedCosts.map((cost) => (
                  <div
                    key={cost.id}
                    className="w-full text-left h-auto p-3 opacity-50 cursor-not-allowed"
                  >
                    <div className="flex flex-col items-start gap-1 w-full">
                      <div className="flex items-center justify-between w-full">
                        <span className="font-medium truncate text-muted-foreground">
                          {cost.description}
                        </span>
                        <span className="text-sm font-semibold text-muted-foreground ml-2">
                          LKR {cost.amount.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex gap-4 text-xs text-muted-foreground">
                        <span>{cost.category}</span>
                        <span>{new Date(cost.date).toLocaleDateString()}</span>
                        <span className="text-orange-600 font-medium">Already assigned</span>
                      </div>
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <div className="p-4 text-center text-sm text-muted-foreground">
                {isLoading ? "Searching..." : "No costs found"}
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
};
