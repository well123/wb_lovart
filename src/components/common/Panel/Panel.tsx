import React from 'react';
import { cn } from '@/utils/cn';

interface PanelProps {
  children: React.ReactNode;
  title?: string;
  className?: string;
  headerClassName?: string;
  bodyClassName?: string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  onToggle?: (collapsed: boolean) => void;
}

export const Panel: React.FC<PanelProps> = ({
  children,
  title,
  className,
  headerClassName,
  bodyClassName,
  collapsible = false,
  defaultCollapsed = false,
  onToggle,
}) => {
  const [collapsed, setCollapsed] = React.useState(defaultCollapsed);

  const handleToggle = () => {
    if (collapsible) {
      const newCollapsed = !collapsed;
      setCollapsed(newCollapsed);
      onToggle?.(newCollapsed);
    }
  };

  return (
    <div className={cn('bg-white border border-gray-200 rounded-lg shadow-sm', className)}>
      {title && (
        <div
          className={cn(
            'px-4 py-3 border-b border-gray-200 bg-gray-50 rounded-t-lg',
            collapsible && 'cursor-pointer hover:bg-gray-100',
            headerClassName
          )}
          onClick={collapsible ? handleToggle : undefined}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-900">{title}</h3>
            {collapsible && (
              <svg
                className={cn(
                  'w-4 h-4 text-gray-500 transition-transform',
                  collapsed && 'rotate-180'
                )}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            )}
          </div>
        </div>
      )}
      
      {(!collapsible || !collapsed) && (
        <div className={cn('p-4', bodyClassName)}>
          {children}
        </div>
      )}
    </div>
  );
};

Panel.displayName = 'Panel';
