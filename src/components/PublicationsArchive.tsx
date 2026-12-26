import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Copy, Search } from 'lucide-react';
import type { Publication } from '@/lib/content';

interface Props {
  publications: Publication[];
}

export default function PublicationsArchive({ publications }: Props) {
  const [query, setQuery] = useState('');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [firstAuthorOnly, setFirstAuthorOnly] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const years = useMemo(
    () => Array.from(new Set(publications.map((p) => String(p.year)))).sort((a, b) => Number(b) - Number(a)),
    [publications]
  );

  const types = useMemo(
    () => Array.from(new Set(publications.map((p) => p.type))),
    [publications]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publications.filter((pub) => {
      if (yearFilter !== 'all' && String(pub.year) !== yearFilter) return false;
      if (typeFilter !== 'all' && pub.type !== typeFilter) return false;
      if (firstAuthorOnly && !pub.leadAuthor) return false;
      if (!q) return true;
      const haystack = `${pub.title} ${pub.authors} ${pub.journal} ${pub.publisher} ${pub.topics.join(' ')} ${pub.doi}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [publications, query, yearFilter, typeFilter, firstAuthorOnly]);

  const copyCitation = async (pub: Publication) => {
    try {
      await navigator.clipboard.writeText(pub.citation);
      setCopiedId(pub.id);
      (window as unknown as { showPortfolioToast?: (msg: string) => void }).showPortfolioToast?.(
        'Citation copied to clipboard'
      );
      window.setTimeout(() => setCopiedId((curr) => (curr === pub.id ? null : curr)), 2000);
    } catch {
      // Fallback ignored safely
    }
  };

  return (
    <div>
      <div className="pub-toolbar">
        <div className="pub-toolbar__row">
          <div className="search-box">
            <Search size={16} className="search-box__icon" aria-hidden="true" />
            <input
              type="search"
              className="search-box__input"
              placeholder="Search title, journal, author, topic, or DOI..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search publications"
            />
          </div>

          <button
            type="button"
            className={`filter-pill ${firstAuthorOnly ? 'is-active' : ''}`}
            onClick={() => setFirstAuthorOnly((prev) => !prev)}
            aria-pressed={firstAuthorOnly}
          >
            First Author Only
          </button>

          <span className="pub-count" aria-live="polite">
            Showing {filtered.length} of {publications.length}
          </span>
        </div>

        <div className="pub-toolbar__row">
          <div className="filter-bar" aria-label="Filter by year">
            <button
              type="button"
              className={`filter-pill ${yearFilter === 'all' ? 'is-active' : ''}`}
              onClick={() => setYearFilter('all')}
            >
              All Years
            </button>
            {years.map((year) => (
              <button
                key={year}
                type="button"
                className={`filter-pill ${yearFilter === year ? 'is-active' : ''}`}
                onClick={() => setYearFilter(year)}
              >
                {year}
              </button>
            ))}
          </div>

          <div className="filter-bar" aria-label="Filter by study type">
            <button
              type="button"
              className={`filter-pill ${typeFilter === 'all' ? 'is-active' : ''}`}
              onClick={() => setTypeFilter('all')}
            >
              All Types
            </button>
            {types.map((type) => (
              <button
                key={type}
                type="button"
                className={`filter-pill ${typeFilter === type ? 'is-active' : ''}`}
                onClick={() => setTypeFilter(type)}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="pub-empty">
          <p>No publications match the current search or filters.</p>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            style={{ marginTop: '1rem' }}
            onClick={() => {
              setQuery('');
              setYearFilter('all');
              setTypeFilter('all');
              setFirstAuthorOnly(false);
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="pub-list">
          {filtered.map((pub) => {
            const isCopied = copiedId === pub.id;
            return (
              <article key={pub.id} className="pub-row">
                <div className="pub-row__year">{pub.year}</div>

                <div className="pub-row__body">
                  <div className="pub-row__badges">
                    <span className="badge-mono badge-mono--cyan">{pub.type}</span>
                    {pub.leadAuthor && <span className="badge-mono">First Author</span>}
                    {pub.topics.map((topic) => (
                      <span key={topic} className="chip">
                        {topic}
                      </span>
                    ))}
                  </div>

                  <h3 className="pub-row__title">{pub.title}</h3>
                  <p className="pub-row__authors">{pub.authors}</p>
                  <p className="pub-row__venue">
                    <em>{pub.journal}</em>
                    {pub.publisher ? ` · ${pub.publisher}` : ''}
                    {pub.volume ? `, ${pub.volume}` : ''}
                    {pub.pages ? `, pp. ${pub.pages}` : ''}
                  </p>
                  {pub.doi && (
                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      DOI: {pub.doi}
                    </p>
                  )}
                </div>

                <div className="pub-row__actions">
                  {pub.doiUrl && (
                    <a
                      href={pub.doiUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--primary btn--sm"
                    >
                      Open DOI <ArrowUpRight size={14} />
                    </a>
                  )}
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => copyCitation(pub)}
                    aria-label={`Copy citation for ${pub.title}`}
                  >
                    {isCopied ? (
                      <>
                        <Check size={14} /> Copied
                      </>
                    ) : (
                      <>
                        <Copy size={14} /> Copy Citation
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
