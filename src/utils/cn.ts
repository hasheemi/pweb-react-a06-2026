export type ClassValue = string | false | null | undefined;

/** Gabungkan className dengan membuang nilai falsy. */
export function cn(...values: ClassValue[]): string {
  return values.filter((value): value is string => Boolean(value)).join(' ');
}
