// Timezone utility functions
// Configurable timezone handling for application and server timezones

/**
 * Get timezone configuration from environment variables
 */
function getTimezoneConfig() {
  const serverOffset = parseInt(process.env.SERVER_TIMEZONE_OFFSET || "0", 10);
  const appOffset = parseInt(process.env.APP_TIMEZONE_OFFSET || "330", 10); // Default to Colombo UTC+5:30

  return {
    serverOffsetMs: serverOffset * 60 * 1000,
    appOffsetMs: appOffset * 60 * 1000,
  };
}

/**
 * Converts a date string from client (app timezone) to server timezone for database storage
 * Client sends dates in app timezone (e.g., Colombo), we store in server timezone (e.g., UTC)
 * @param dateStr - Date string in YYYY-MM-DD format from client (in app timezone)
 * @returns Date object for database storage (in server timezone)
 */
export function parseDateAsColombo(dateStr: string): Date {
  const { serverOffsetMs, appOffsetMs } = getTimezoneConfig();
  const [year, month, day] = dateStr.split("-").map(Number);

  // Create date as if it's in UTC (neutral starting point)
  const utcDate = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));

  // The client sent this date thinking it's in app timezone (e.g., Colombo)
  // We need to convert it to server timezone (e.g., UTC)
  // Conversion: subtract app offset, add server offset
  const serverDate = new Date(utcDate.getTime() - appOffsetMs + serverOffsetMs);

  return serverDate;
}

/**
 * Gets the end of day for a date string from client
 * @param dateStr - Date string in YYYY-MM-DD format from client (in app timezone)
 * @returns Date object representing 23:59:59.999 in server timezone
 */
export function getEndOfDayColombo(dateStr: string): Date {
  const { serverOffsetMs, appOffsetMs } = getTimezoneConfig();
  const [year, month, day] = dateStr.split("-").map(Number);

  // Create end of day in UTC
  const utcDate = new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 999));

  // Convert from app timezone to server timezone
  const serverDate = new Date(utcDate.getTime() - appOffsetMs + serverOffsetMs);

  return serverDate;
}

/**
 * Formats a date from server timezone to app timezone (YYYY-MM-DD)
 * @param date - Date object from database (in server timezone)
 * @returns Formatted date string in app timezone
 */
export function formatDateColombo(date: Date): string {
  const { serverOffsetMs, appOffsetMs } = getTimezoneConfig();

  // Convert from server timezone to app timezone
  const appTime = new Date(date.getTime() - serverOffsetMs + appOffsetMs);

  const year = appTime.getUTCFullYear();
  const month = String(appTime.getUTCMonth() + 1).padStart(2, "0");
  const day = String(appTime.getUTCDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/**
 * Formats a timestamp from server timezone to app timezone (ISO string)
 * @param timestamp - Date object or string from database (in server timezone)
 * @returns ISO string in app timezone
 */
export function formatTimestampColombo(timestamp: Date | string): string {
  const { serverOffsetMs, appOffsetMs } = getTimezoneConfig();
  const date = typeof timestamp === "string" ? new Date(timestamp) : timestamp;

  // Convert from server timezone to app timezone
  const appTime = new Date(date.getTime() - serverOffsetMs + appOffsetMs);

  return appTime.toISOString();
}

/**
 * Gets current date/time in app timezone
 * @returns Date object representing current app time
 */
export function nowInColombo(): Date {
  const { appOffsetMs } = getTimezoneConfig();
  const now = new Date();
  return new Date(now.getTime() + appOffsetMs);
}

/**
 * Gets current timestamp for database storage in server timezone
 * Takes current time and converts it to server timezone for storage
 * @returns Date object for database storage in server timezone
 */
export function getColomboTimestamp(): Date {
  const { serverOffsetMs } = getTimezoneConfig();
  const now = new Date();

  // If server is UTC (offset 0), this just returns current time
  // If server has an offset, adjust accordingly
  return new Date(now.getTime() + serverOffsetMs);
}
