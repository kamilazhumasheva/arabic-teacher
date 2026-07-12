import { cn } from '@/shared/lib/utils';

interface FormMessageProps {
  type?: 'error' | 'success';
  children?: React.ReactNode;
}

/**
 * Баннер для вывода ошибки или успешного статуса формы.
 * Ничего не рендерит, если children пустой — компонент можно
 * безопасно вставлять с "state.error" даже когда он null.
 */
export function FormMessage({ type = 'error', children }: FormMessageProps) {
  if (!children) return null;

  return (
    <p
      role={type === 'error' ? 'alert' : 'status'}
      className={cn(
        'rounded-md px-3 py-2 text-sm',
        type === 'error' && 'bg-red-50 text-red-700',
        type === 'success' && 'bg-brand-50 text-brand-700',
      )}
    >
      {children}
    </p>
  );
}
