interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      {icon && (
        <div className="mb-4 text-surface-500">
          {icon}
        </div>
      )}
      <h3 className="text-xl font-semibold text-surface-100 mb-2">{title}</h3>
      {description && (
        <p className="text-surface-400 max-w-md mb-6">{description}</p>
      )}
      {action}
    </div>
  );
}

// Default search icon for empty search results
export function SearchEmptyIcon() {
  return (
    <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
      />
    </svg>
  );
}
