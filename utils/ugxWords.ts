const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];

const TENS = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

const SCALES = ["", "Thousand", "Million", "Billion", "Trillion"];

function convertChunk(num: number): string {
  const parts: string[] = [];
  const hundreds = Math.floor(num / 100);
  const remainder = num % 100;

  if (hundreds > 0) {
    parts.push(`${ONES[hundreds]} Hundred`);
  }

  if (remainder >= 20) {
    const ten = Math.floor(remainder / 10);
    const one = remainder % 10;
    parts.push(one > 0 ? `${TENS[ten]} ${ONES[one]}` : TENS[ten]);
  } else if (remainder > 0) {
    parts.push(ONES[remainder]);
  }

  return parts.join(" ");
}

/**
 * Strips non-digit characters and parses a safe non-negative integer.
 */
export function parseNumericAmount(value: string): number {
  const digits = value.replace(/[^\d]/g, "");
  if (!digits) return 0;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

/**
 * Formats an integer amount with comma separators for readable UGX display.
 */
export function formatUgxInput(rawValue: string): string {
  const digits = rawValue.replace(/[^\d]/g, "");
  if (!digits) return "";
  const normalized = digits.replace(/^0+(?=\d)/, "");
  return normalized.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/**
 * Converts a UGX integer amount into clean English words.
 * Example: 500000 -> "Five Hundred Thousand Shillings Only"
 */
export function amountToUgxWords(rawValue: string): string {
  const amount = parseNumericAmount(rawValue);
  if (amount <= 0) return "";
  if (amount > 999_999_999_999) return "";

  const chunks: string[] = [];
  let remaining = amount;
  let scaleIndex = 0;

  while (remaining > 0) {
    const chunk = remaining % 1000;
    if (chunk > 0) {
      const words = convertChunk(chunk);
      const scale = SCALES[scaleIndex];
      chunks.unshift(scale ? `${words} ${scale}` : words);
    }
    remaining = Math.floor(remaining / 1000);
    scaleIndex += 1;
  }

  const unit = amount === 1 ? "Shilling" : "Shillings";
  return `${chunks.join(" ")} ${unit} Only`;
}

/**
 * Returns local today's date in YYYY-MM-DD format for <input type="date">.
 */
export function getLocalTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Adds a number of calendar days to an ISO date string (YYYY-MM-DD).
 */
export function addDaysToIsoDate(isoDate: string, days: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return "";
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day);
  date.setDate(date.getDate() + days);

  const nextYear = date.getFullYear();
  const nextMonth = String(date.getMonth() + 1).padStart(2, "0");
  const nextDay = String(date.getDate()).padStart(2, "0");
  return `${nextYear}-${nextMonth}-${nextDay}`;
}
