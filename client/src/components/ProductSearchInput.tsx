import { useState, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { useProductSearch } from '@/hooks/action-hooks/order/use-product-search.action';
import { type ProductSuggestion } from '@/hooks/api-hooks/order/use-search-products.api';
import { cn } from '@/lib/utils';

interface ProductSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onProductSelect: (product: ProductSuggestion) => void;
  placeholder?: string;
  className?: string;
}

export const ProductSearchInput = ({
  value,
  onChange,
  onProductSelect,
  placeholder = "Enter product name",
  className
}: ProductSearchInputProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [lastSelectedValue, setLastSelectedValue] = useState<string>('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { suggestions, loading, searchProducts } = useProductSearch();

  useEffect(() => {
    searchProducts(value);
  }, [value, searchProducts]);

  useEffect(() => {
    // Only show suggestions if user is manually typing (not from a selection)
    const shouldShow = suggestions.length > 0 && 
                      value.length >= 2 && 
                      value !== lastSelectedValue;
    setIsOpen(shouldShow);
    setSelectedIndex(-1);
  }, [suggestions, value, lastSelectedValue]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    // Reset lastSelectedValue when user manually types
    if (newValue !== lastSelectedValue) {
      setLastSelectedValue('');
    }
    onChange(newValue);
  };

  const handleSuggestionClick = (product: ProductSuggestion) => {
    onChange(product.name);
    onProductSelect(product);
    setIsOpen(false);
    setSelectedIndex(-1);
    // Remember this value so dropdown stays closed until user manually types
    setLastSelectedValue(product.name);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          handleSuggestionClick(suggestions[selectedIndex]);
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
    // Don't close if focus is moving to a suggestion button
    if (e.relatedTarget && (e.relatedTarget as HTMLElement).closest('.suggestion-list')) {
      return;
    }
    // Delay closing to allow clicking on suggestions
    setTimeout(() => setIsOpen(false), 200);
  };

  const handleInputFocus = () => {
    // Only show suggestions if user is manually typing (not from a selection)
    if (suggestions.length > 0 && value.length >= 2 && value !== lastSelectedValue) {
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
        {loading && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          </div>
        )}
      </div>

      {isOpen && suggestions.length > 0 && (
        <Card className="absolute top-full left-0 right-0 z-50 mt-1 max-h-60 overflow-auto shadow-md">
          <div className="p-1 suggestion-list">
            {suggestions.map((product, index) => (
              <Button
                key={`${product.name}-${product.internalCode}`}
                variant="ghost"
                className={cn(
                  "w-full justify-start text-left h-auto p-3 hover:bg-accent",
                  selectedIndex === index && "bg-accent"
                )}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleSuggestionClick(product)}
              >
                <div className="flex flex-col items-start gap-1 w-full">
                  <div className="flex items-center justify-between w-full">
                    <span className="font-medium">{product.name}</span>
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">
                      {product.internalCode}
                    </span>
                  </div>
                  <div className="flex gap-4 text-xs text-muted-foreground">
                    <span>Sale: LKR {parseFloat(product.unitPriceAtSale || '0').toLocaleString()}</span>
                    <span>Cost: LKR {parseFloat(product.unitPriceAtPurchase || '0').toLocaleString()}</span>
                  </div>
                </div>
              </Button>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};