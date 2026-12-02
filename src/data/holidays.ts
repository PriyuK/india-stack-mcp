/**
 * Gazetted holidays for Central Government offices in Delhi / New Delhi, as notified by DoPT.
 * Other states and offices may differ; regional holidays are not included.
 * 2026 source: DoPT list, mirrored at https://niepvd.nic.in/gazetted-holiday-2026/
 * 2027 source: DoPT memorandum (July 2026), as reported by Mint.
 */
export interface Holiday { date: string; name: string }

export const GAZETTED_HOLIDAYS: Record<number, Holiday[]> = {
  2026: [
    { date: "2026-01-26", name: "Republic Day" },
    { date: "2026-03-04", name: "Holi" },
    { date: "2026-03-21", name: "Id-ul-Fitr" },
    { date: "2026-03-26", name: "Ram Navami" },
    { date: "2026-03-31", name: "Mahavir Jayanti" },
    { date: "2026-04-03", name: "Good Friday" },
    { date: "2026-05-01", name: "Buddha Purnima" },
    { date: "2026-05-27", name: "Id-ul-Zuha (Bakrid)" },
    { date: "2026-06-26", name: "Muharram" },
    { date: "2026-08-15", name: "Independence Day" },
    { date: "2026-08-26", name: "Milad-un-Nabi (Id-e-Milad)" },
    { date: "2026-09-04", name: "Janmashtami (Vaishnav)" },
    { date: "2026-10-02", name: "Mahatma Gandhi's Birthday" },
    { date: "2026-10-20", name: "Dussehra" },
    { date: "2026-11-08", name: "Diwali (Deepavali)" },
    { date: "2026-11-24", name: "Guru Nanak's Birthday" },
    { date: "2026-12-25", name: "Christmas Day" },
  ],
  2027: [
    { date: "2027-01-26", name: "Republic Day" },
    { date: "2027-03-10", name: "Id-ul-Fitr" },
    { date: "2027-03-23", name: "Holi" },
    { date: "2027-03-26", name: "Good Friday" },
    { date: "2027-04-15", name: "Ram Navami" },
    { date: "2027-04-19", name: "Mahavir Jayanti" },
    { date: "2027-05-17", name: "Id-ul-Zuha (Bakrid)" },
    { date: "2027-05-20", name: "Buddha Purnima" },
    { date: "2027-06-16", name: "Muharram" },
    { date: "2027-08-15", name: "Independence Day" },
    { date: "2027-08-15", name: "Milad-un-Nabi (Id-e-Milad)" },
    { date: "2027-08-25", name: "Janmashtami (Vaishnav)" },
    { date: "2027-10-02", name: "Mahatma Gandhi's Birthday" },
    { date: "2027-10-09", name: "Dussehra (Vijaya Dashmi)" },
    { date: "2027-10-29", name: "Diwali (Deepavali)" },
    { date: "2027-11-14", name: "Guru Nanak's Birthday" },
    { date: "2027-12-25", name: "Christmas Day" },
  ],
};

export const HOLIDAY_SCOPE =
  "Gazetted holidays for Central Government offices in Delhi/New Delhi (DoPT). State and bank holidays differ.";

export function holidaysFor(year: number): Holiday[] | undefined {
  return GAZETTED_HOLIDAYS[year];
}

export function holidayOn(date: string): Holiday[] {
  const year = Number(date.slice(0, 4));
  return (GAZETTED_HOLIDAYS[year] ?? []).filter((h) => h.date === date);
}

export function nextHolidays(fromDate: string, count: number): Holiday[] {
  return Object.values(GAZETTED_HOLIDAYS).flat()
    .filter((h) => h.date >= fromDate)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, count);
}
