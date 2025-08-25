import { useState, useCallback } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import { useSearchProducts, type ProductSuggestion } from '@/hooks/api-hooks/order/use-search-products.api';

interface UseProductSearchReturn {
  suggestions: ProductSuggestion[];
  loading: boolean;
  error: string | null;
  searchProducts: (query: string) => void;
  clearSuggestions: () => void;
}

export const useProductSearch = (debounceMs = 300): UseProductSearchReturn => {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, debounceMs);
  
  const { data: suggestions = [], isLoading, error } = useSearchProducts(debouncedQuery);

  const searchProducts = useCallback((searchQuery: string) => {
    setQuery(searchQuery);
  }, []);

  const clearSuggestions = useCallback(() => {
    setQuery('');
  }, []);

  return {
    suggestions,
    loading: isLoading,
    error: error?.message || null,
    searchProducts,
    clearSuggestions,
  };
};