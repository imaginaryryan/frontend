// resources/js/components/ui/toast.tsx
import React from 'react';
import { X, AlertCircle, CheckCircle, Info } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export function ToastContainer() {
  const { toasts, dismiss } = useToast();

  if (!toasts.length) return null;

  return (
    <div className="fixed top-4 right-4 z-50 w-full max-w-md space-y-4">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            'pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-4 pr-8 shadow-lg transition-all',
            {
              'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700': toast.variant === 'default',
              'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-900/30': toast.variant === 'destructive',
            }
          )}
        >
          <div className="flex items-center gap-3">
            {toast.variant === 'default' ? (
              <CheckCircle className="h-5 w-5 text-green-500 dark:text-green-400" />
            ) : (
              <AlertCircle className="h-5 w-5 text-red-500 dark:text-red-400" />
            )}
            <div>
              <div className="text-sm font-medium">
                {toast.title}
              </div>
              {toast.description && (
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  {toast.description}
                </div>
              )}
            </div>
          </div>
          <button
            onClick={() => dismiss(toast.id)}
            className="absolute top-2 right-2 rounded-md p-1 text-gray-400 hover:text-gray-900 dark:hover:text-gray-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}