import { Site } from '@sitealike/shared';
import { SiteCard } from './SiteCard';
import { EmptyState, SearchEmptyIcon } from '../common/EmptyState';
import { PageLoader } from '../common/LoadingSpinner';

interface SiteGridProps {
  sites: Site[];
  isLoading?: boolean;
  onTagClick?: (tagSlug: string) => void;
  emptyMessage?: string;
}

export function SiteGrid({
  sites,
  isLoading = false,
  onTagClick,
  emptyMessage = 'No sites found',
}: SiteGridProps) {
  if (isLoading) {
    return <PageLoader />;
  }

  if (sites.length === 0) {
    return (
      <EmptyState
        title={emptyMessage}
        description="Try adjusting your search or browse all tags"
        icon={<SearchEmptyIcon />}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {sites.map((site) => (
        <SiteCard key={site.id} site={site} onTagClick={onTagClick} />
      ))}
    </div>
  );
}
