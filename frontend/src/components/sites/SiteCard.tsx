import { Link } from 'react-router-dom';
import { Site } from '@sitealike/shared';
import { TagChip } from '../tags/TagChip';

interface SiteCardProps {
  site: Site;
  onTagClick?: (tagSlug: string) => void;
}

export function SiteCard({ site, onTagClick }: SiteCardProps) {
  const thumbnailUrl = site.screenshots?.thumbnail || site.thumbnailUrl || '/placeholder-site.png';

  return (
    <article className="site-card group">
      {/* Thumbnail */}
      <Link to={`/sites/${site.id}`} className="block relative aspect-video overflow-hidden">
        <img
          src={thumbnailUrl}
          alt={`Screenshot of ${site.title}`}
          className="w-full h-full object-cover transition-transform group-hover:scale-105"
          loading="lazy"
        />
        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      </Link>

      {/* Content */}
      <div className="p-4">
        {/* Title and URL */}
        <div className="mb-2">
          <Link to={`/sites/${site.id}`} className="block">
            <h3 className="text-lg font-semibold text-surface-100 truncate group-hover:text-primary-400 transition-colors">
              {site.title}
            </h3>
          </Link>
          <a
            href={site.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-surface-400 hover:text-primary-400 truncate block"
          >
            {new URL(site.url).hostname}
          </a>
        </div>

        {/* Description */}
        {site.description && (
          <p className="text-sm text-surface-400 line-clamp-2 mb-3">
            {site.description}
          </p>
        )}

        {/* Tags */}
        <div className="flex flex-wrap gap-1">
          {site.tags.slice(0, 5).map((tag) => (
            <TagChip
              key={tag.id}
              name={tag.name}
              category={tag.category}
              size="sm"
              onClick={() => tag.slug && onTagClick?.(tag.slug)}
            />
          ))}
          {site.tags.length > 5 && (
            <span className="text-xs text-surface-500 self-center">
              +{site.tags.length - 5} more
            </span>
          )}
        </div>

        {/* Stats - hidden for now, out of scope
        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-surface-700 text-xs text-surface-500">
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            {site.stats?.views ?? 0}
          </span>
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            {site.stats?.favorites ?? 0}
          </span>
        </div>
        */}
      </div>
    </article>
  );
}
