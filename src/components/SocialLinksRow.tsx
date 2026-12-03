import { ExternalLink } from 'lucide-react';
import { THEAN_SOCIAL_LINKS } from '../data/malwareEngine';

interface SocialLinksRowProps {
  compact?: boolean;
}

export function SocialLinksRow({ compact = false }: SocialLinksRowProps) {
  return (
    <div className={`grid gap-3 ${compact ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1 md:grid-cols-3'}`}>
      {THEAN_SOCIAL_LINKS.map((item) => (
        <a
          key={item.id}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:border-blue-600 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <div className="min-w-0">
            <div className="text-xs font-semibold tracking-tight text-slate-900 truncate">
              {item.label}
            </div>
            <div className="text-xs text-slate-500 truncate mt-0.5">{item.handle}</div>
          </div>
          <ExternalLink className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-blue-600" />
        </a>
      ))}
    </div>
  );
}
