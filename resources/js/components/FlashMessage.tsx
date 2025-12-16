import React, { useEffect, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

interface FlashProps {
  success?: string;
  error?: string;
  info?: string;
  warning?: string;
}

export default function FlashMessage({ flash }: { flash: FlashProps }) {
  const [visible, setVisible] = useState(true);
  
  // Reset visibility when flash messages change
  useEffect(() => {
    const hasMessage = flash?.success || flash?.error || flash?.info || flash?.warning;
    if (hasMessage) {
      setVisible(true);
      
      // Auto hide after 5 seconds
      const timer = setTimeout(() => {
        setVisible(false);
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [flash]);
  
  if (!visible || !flash) {
    return null;
  }
  
  // Determine which flash message to display (prioritize in this order)
  let message = '';
  let type: 'success' | 'error' | 'info' | 'warning' = 'info';
  let title = '';
  let icon = null;
  
  if (flash.success) {
    message = flash.success;
    type = 'success';
    title = 'Success';
    icon = <CheckCircle className="h-4 w-4" />;
  } else if (flash.error) {
    message = flash.error;
    type = 'error';
    title = 'Error';
    icon = <AlertCircle className="h-4 w-4" />;
  } else if (flash.warning) {
    message = flash.warning;
    type = 'warning';
    title = 'Warning';
    icon = <AlertCircle className="h-4 w-4" />;
  } else if (flash.info) {
    message = flash.info;
    type = 'info';
    title = 'Information';
    icon = <Info className="h-4 w-4" />;
  } else {
    return null;
  }
  
  return (
    <div className="fixed top-4 right-4 z-50 max-w-md">
      <Alert 
        variant={type === 'error' ? 'destructive' : 'default'} 
        className={`
          ${type === 'success' ? 'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-900/30 dark:text-green-200' : ''}
          ${type === 'info' ? 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/20 dark:border-blue-900/30 dark:text-blue-200' : ''}
          ${type === 'warning' ? 'bg-yellow-50 border-yellow-200 text-yellow-800 dark:bg-yellow-900/20 dark:border-yellow-900/30 dark:text-yellow-200' : ''}
          shadow-md pr-8
        `}
      >
        {icon}
        <AlertTitle>{title}</AlertTitle>
        <AlertDescription>{message}</AlertDescription>
        <button 
          onClick={() => setVisible(false)}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-500"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </Alert>
    </div>
  );
}