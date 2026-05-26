/**
 * Standard utility to conditionally combine Tailwind class names.
 * Operates like clsx or classnames without external dependencies.
 */
export function cn(...classes: (string | undefined | null | boolean | Record<string, boolean>)[]) {
  const result: string[] = [];

  classes.forEach((item) => {
    if (!item) return;

    if (typeof item === 'string') {
      result.push(item.trim());
    } else if (typeof item === 'object') {
      Object.keys(item).forEach((key) => {
        if (item[key]) {
          result.push(key.trim());
        }
      });
    }
  });

  return result.filter(Boolean).join(' ');
}

/**
 * Standard date formatter for beautiful dashboard lists.
 */
export function formatDate(dateString: string | null): string {
  if (!dateString) return 'No due date';
  
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'Invalid date';

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
