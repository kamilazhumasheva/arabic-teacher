import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Стандартный shadcn/ui хелпер: объединяет классы и корректно разрешает
 * конфликты Tailwind-утилит (например, "p-2 p-4" -> "p-4").
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
