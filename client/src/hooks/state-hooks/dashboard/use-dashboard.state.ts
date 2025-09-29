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
    const now = new Date();
    const selectedMonthEnd = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() + 1, 0);

    // If selected month is current month, use today as end date
    // Otherwise, use the last day of the selected month
    const end = selectedMonth.getMonth() === now.getMonth() &&
                selectedMonth.getFullYear() === now.getFullYear()
                ? endOfDay(now)
                : endOfDay(selectedMonthEnd);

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