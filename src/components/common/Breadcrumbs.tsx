import React from 'react';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  onNavigate?: (path: string) => void;
}

export function Breadcrumbs({ items, onNavigate }: BreadcrumbsProps) {
  return (
    <nav className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mb-4" aria-label="Breadcrumb">
      <button
        type="button"
        onClick={() => onNavigate && onNavigate('profile')}
        className="hover:text-emerald-700 transition-colors flex items-center gap-1 cursor-pointer"
      >
        <Home className="w-3.5 h-3.5" />
        <span>Portal</span>
      </button>

      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <React.Fragment key={`${item.label}-${index}`}>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            {item.href && !isLast && onNavigate ? (
              <button
                type="button"
                onClick={() => onNavigate(item.href!)}
                className="hover:text-emerald-700 transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ) : (
              <span className={isLast ? 'text-slate-800 font-semibold' : ''}>{item.label}</span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
