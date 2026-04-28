import type { ReactNode } from 'react';

type AdminHelpDisclosureProps = {
  title: string;
  children: ReactNode;
  variant?: 'page' | 'floating';
  summaryLabel?: string;
  className?: string;
};

export function AdminHelpDisclosure({
  title,
  children,
  variant = 'page',
  summaryLabel = 'Ver ayuda breve',
  className = '',
}: AdminHelpDisclosureProps) {
  if (variant === 'floating') {
    return (
      <div className={className}>
        <details className="group relative inline-block">
          <summary
            aria-label={summaryLabel}
            title={summaryLabel}
            className="list-none inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white text-[11px] font-semibold text-gray-500 shadow-sm transition hover:border-blue-300 hover:text-blue-700"
          >
            i
          </summary>
          <div className="absolute right-0 top-full z-20 mt-2 w-64 rounded-lg border border-gray-200 bg-white p-3 shadow-lg">
            <p className="text-sm font-semibold text-gray-900">{title}</p>
            <div className="mt-1 text-xs leading-5 text-gray-600">{children}</div>
          </div>
        </details>
      </div>
    );
  }

  return (
    <details className={`rounded-xl border border-gray-200 bg-white ${className}`}>
      <summary className="cursor-pointer list-none px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50">
        {title}
      </summary>
      <div className="border-t border-gray-100 px-4 py-3 text-sm leading-6 text-gray-600">
        {children}
      </div>
    </details>
  );
}
