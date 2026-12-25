export interface RawInputs {
  salary: string;
  hoursPerDay: string;
  workingDays: string;
  price: string;
}

export interface ParsedInputs {
  salary: number;
  hoursPerDay: number;
  workingDays: number;
  price: number;
}

export interface ValidationErrors {
  salary?: string;
  hoursPerDay?: string;
  workingDays?: string;
  price?: string;
}

export interface EffortResult {
  hourlyEarning: number;
  effortHours: number;
  effortDays: number;
  effortMonths: number;
  totalMinutes: number;
  displayHours: number;
  displayMinutes: number;
  isOverOneMonth: boolean;
  heroText: string;
  sentenceText: string;
  supportingDaysText: string;
  supportingHourlyText: string;
  supportingMonthsText?: string;
}

/**
 * Removes everything except digits and optionally a single decimal point.
 */
export function sanitizeNumericString(raw: string, allowDecimal: boolean): string {
  const cleaned = allowDecimal
    ? raw.replace(/[^0-9.]/g, '')
    : raw.replace(/[^0-9]/g, '');

  if (!allowDecimal) {
    return cleaned;
  }

  const firstDotIndex = cleaned.indexOf('.');
  if (firstDotIndex === -1) {
    return cleaned;
  }

  const integerPart = cleaned.slice(0, firstDotIndex);
  const fractionalPart = cleaned.slice(firstDotIndex + 1).replace(/\./g, '');
  return `${integerPart}.${fractionalPart}`;
}

/**
 * Formats a digit string (no commas) using Indian digit grouping (e.g. 125000 -> 1,25,000).
 * Preserves an optional decimal suffix while typing.
 */
export function formatIndianGrouping(raw: string): string {
  const sanitized = sanitizeNumericString(raw, false);
  if (!sanitized) {
    return '';
  }

  // Strip leading zeros unless the entire value is just "0"
  const normalized = sanitized.replace(/^0+(?=\d)/, '');

  if (normalized.length <= 3) {
    return normalized;
  }

  const lastThree = normalized.slice(-3);
  const rest = normalized.slice(0, -3);
  const groupedRest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${groupedRest},${lastThree}`;
}

/**
 * Formats a rounded integer amount in Indian digit grouping for display.
 */
export function formatIndianNumber(value: number): string {
  const rounded = Math.round(value);
  const isNegative = rounded < 0;
  const formatted = formatIndianGrouping(String(Math.abs(rounded)));
  return isNegative ? `-${formatted}` : formatted;
}

/**
 * Parses a numeric input string (with optional commas) into a finite number or null if empty/invalid.
 */
export function parseNumericValue(raw: string): number | null {
  const stripped = raw.replace(/,/g, '').trim();
  if (!stripped || stripped === '.') {
    return null;
  }

  const value = Number(stripped);
  if (!Number.isFinite(value)) {
    return null;
  }

  return value;
}

/**
 * Validates raw inputs and returns actionable inline error messages.
 * Empty fields are only flagged as errors if touched or if we want to keep empty state calm.
 */
export function validateInputs(
  raw: RawInputs,
  touched: Partial<Record<keyof RawInputs, boolean>> = {}
): { errors: ValidationErrors; parsed: ParsedInputs | null; isEmpty: boolean } {
  const errors: ValidationErrors = {};

  const salaryTrimmed = raw.salary.replace(/,/g, '').trim();
  const hoursTrimmed = raw.hoursPerDay.replace(/,/g, '').trim();
  const daysTrimmed = raw.workingDays.replace(/,/g, '').trim();
  const priceTrimmed = raw.price.replace(/,/g, '').trim();

  const isEmpty = salaryTrimmed === '' && priceTrimmed === '';

  const salary = parseNumericValue(raw.salary);
  const hoursPerDay = parseNumericValue(raw.hoursPerDay);
  const workingDays = parseNumericValue(raw.workingDays);
  const price = parseNumericValue(raw.price);

  if (salaryTrimmed === '') {
    if (touched.salary) {
      errors.salary = 'Enter your monthly salary to calculate your hourly rate.';
    }
  } else if (salary === null || salary <= 0) {
    errors.salary = 'Enter a salary greater than 0.';
  }

  if (hoursTrimmed === '') {
    if (touched.hoursPerDay) {
      errors.hoursPerDay = 'Enter hours between 1 and 24.';
    }
  } else if (hoursPerDay === null || hoursPerDay < 1 || hoursPerDay > 24) {
    errors.hoursPerDay = 'Enter a number from 1 to 24.';
  }

  if (daysTrimmed === '') {
    if (touched.workingDays) {
      errors.workingDays = 'Enter days between 1 and 31.';
    }
  } else if (
    workingDays === null ||
    !Number.isInteger(workingDays) ||
    workingDays < 1 ||
    workingDays > 31
  ) {
    errors.workingDays = 'Enter a whole number from 1 to 31.';
  }

  if (priceTrimmed === '') {
    if (touched.price) {
      errors.price = 'Enter a product price to see its effort.';
    }
  } else if (price === null || price <= 0) {
    errors.price = 'Enter a price greater than 0.';
  }

  const hasAllValues =
    salary !== null &&
    salary > 0 &&
    hoursPerDay !== null &&
    hoursPerDay >= 1 &&
    hoursPerDay <= 24 &&
    workingDays !== null &&
    Number.isInteger(workingDays) &&
    workingDays >= 1 &&
    workingDays <= 31 &&
    price !== null &&
    price > 0;

  if (!hasAllValues || Object.keys(errors).length > 0) {
    return { errors, parsed: null, isEmpty };
  }

  return {
    errors,
    parsed: { salary, hoursPerDay, workingDays, price },
    isEmpty: false,
  };
}

function pluralize(count: number, singular: string, plural: string): string {
  return count === 1 ? singular : plural;
}

/**
 * Computes work effort from validated positive inputs.
 * Rounds only for display: converts to total minutes first, rounds, then splits into hours and minutes.
 */
export function calculateEffort(inputs: ParsedInputs): EffortResult {
  const { salary, hoursPerDay, workingDays, price } = inputs;

  const monthlyHours = workingDays * hoursPerDay;
  const hourlyEarning = salary / monthlyHours;
  const effortHours = price / hourlyEarning;
  const effortDays = effortHours / hoursPerDay;
  const effortMonths = effortDays / workingDays;

  // Round total minutes first so minutes is always in 0..59 (never 60 min)
  const totalMinutes = Math.round(effortHours * 60);
  const displayHours = Math.floor(totalMinutes / 60);
  const displayMinutes = totalMinutes % 60;

  const isOverOneMonth = effortDays > workingDays;

  let heroText: string;
  if (displayHours > 0 && displayMinutes > 0) {
    heroText = `${displayHours} h ${displayMinutes} min`;
  } else if (displayHours > 0) {
    heroText = `${displayHours} h`;
  } else {
    heroText = `${displayMinutes} min`;
  }

  let sentenceDuration: string;
  if (displayHours > 0 && displayMinutes > 0) {
    sentenceDuration = `${displayHours} ${pluralize(displayHours, 'hour', 'hours')} ${displayMinutes} ${pluralize(displayMinutes, 'minute', 'minutes')}`;
  } else if (displayHours > 0) {
    sentenceDuration = `${displayHours} ${pluralize(displayHours, 'hour', 'hours')}`;
  } else if (displayMinutes > 0) {
    sentenceDuration = `${displayMinutes} ${pluralize(displayMinutes, 'minute', 'minutes')}`;
  } else {
    sentenceDuration = 'less than a minute';
  }

  const sentenceText = `This purchase costs you ${sentenceDuration} of work.`;

  const roundedDays = Number(effortDays.toFixed(1));
  const daysLabel = pluralize(roundedDays, 'work day', 'work days');
  const supportingDaysText = `about ${effortDays.toFixed(1)} ${daysLabel}`;

  const roundedHourly = Math.round(hourlyEarning);
  const supportingHourlyText = `you earn ₹${formatIndianNumber(roundedHourly)} per hour`;

  const roundedMonths = Number(effortMonths.toFixed(1));
  const monthsLabel = pluralize(roundedMonths, 'month', 'months');
  const supportingMonthsText = isOverOneMonth
    ? `about ${effortMonths.toFixed(1)} ${monthsLabel}`
    : undefined;

  return {
    hourlyEarning,
    effortHours,
    effortDays,
    effortMonths,
    totalMinutes,
    displayHours,
    displayMinutes,
    isOverOneMonth,
    heroText,
    sentenceText,
    supportingDaysText,
    supportingHourlyText,
    supportingMonthsText,
  };
}
