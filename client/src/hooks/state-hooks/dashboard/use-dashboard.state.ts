import { useState, useMemo } from "react";
import { format, startOfMonth, endOfDay } from "date-fns";

export type TDateRange = {
  startDate: string;
  endDate: string;
};

export const useDashboardState = () => {
  // Default to current month up to today
  const [selectedMonth, setSelectedMonth] = useState<Date>(new Date());

  const dateRange = useMemo((): TDateRange => {
    const start = startOfMonth(selectedMonth);
    const end = endOfDay(new Date()); // Up to today
    
    return {
      startDate: format(start, "yyyy-MM-dd"),
      endDate: format(end, "yyyy-MM-dd"),
    };
  }, [selectedMonth]);

  const handleMonthChange = (month: Date) => {
    setSelectedMonth(month);
  };

  const getDisplayMonth = () => {
    return format(selectedMonth, "MMMM yyyy");
  };

  return {
    selectedMonth,
    dateRange,
    handleMonthChange,
    getDisplayMonth,
  };
};