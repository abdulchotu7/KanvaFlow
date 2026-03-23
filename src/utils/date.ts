export const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const startOfDay = (input: Date): Date => {
  const next = new Date(input);
  next.setHours(0, 0, 0, 0);
  return next;
};

export const endOfDay = (input: Date): Date => {
  const next = new Date(input);
  next.setHours(23, 59, 59, 999);
  return next;
};

export const addDays = (input: Date, days: number): Date => {
  const next = new Date(input);
  next.setDate(next.getDate() + days);
  return next;
};

export const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max);
};

export const parseISODate = (value: string): Date => {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Invalid ISO date: ${value}`);
  }
  return parsed;
};

export const daysBetweenInclusive = (start: Date, end: Date): number => {
  const safeStart = startOfDay(start).getTime();
  const safeEnd = startOfDay(end).getTime();
  return Math.floor((safeEnd - safeStart) / MS_PER_DAY) + 1;
};

export const formatDateISO = (value: Date): string => {
  return value.toISOString().slice(0, 10);
};
