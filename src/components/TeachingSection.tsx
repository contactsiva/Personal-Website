import React, { useMemo, useState } from 'react';
import type { TeachingData } from '@/lib/content';

interface Props {
  data: TeachingData;
}

type ConfFilter = 'all' | 'presented' | 'International' | 'National' | 'State';

export default function TeachingSection({ data }: Props) {
  const [confFilter, setConfFilter] = useState<ConfFilter>('all');

  const filteredConferences = useMemo(() => {
    if (confFilter === 'all') return data.conferences;
    if (confFilter === 'presented') {
      return data.conferences.filter((c) => c.kind !== 'Participation');
    }
    return data.conferences.filter((c) => c.level === confFilter);
  }, [data.conferences, confFilter]);

  return (
    <div>
      {/* University Teaching Appointments */}
      <div className="teaching-grid">
        {data.teaching.map((role) => (
          <article key={role.id} className="surface-card teaching-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span className="badge-mono badge-mono--cyan">{role.period}</span>
              <span className="badge-mono">{role.program}</span>
            </div>
            <div>
              <h3 className="teaching-card__role">{role.role}</h3>
              <p className="teaching-card__inst">{role.institution}</p>
            </div>
            <div className="subjects-wrap">
              <span className="subjects-label">Subjects Handled</span>
              <div className="chip-row">
                {role.subjects.map((subject) => (
                  <span key={subject} className="chip">
                    {subject}
                  </span>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Invited Talks & Workshops Conducted */}
      <div className="subsection-heading">
        <h3>Invited Talks &amp; Workshops Conducted</h3>
        <span className="pub-count">{data.talks.length} Sessions</span>
      </div>

      <div className="talks-grid">
        {data.talks.map((talk) => (
          <article key={talk.id} className="surface-card talk-card">
            <div className="talk-card__top">
              <span className="badge-mono badge-mono--cyan">{talk.role}</span>
              <span className="talk-card__date">{talk.date}</span>
            </div>
            <h4 className="talk-card__title">{talk.title}</h4>
            <p className="talk-card__venue">{talk.venue}</p>
          </article>
        ))}
      </div>

      {/* Filterable Conference Archive */}
      <div className="subsection-heading">
        <h3>Conferences &amp; Paper Presentations</h3>
        <div className="filter-bar" role="tablist" aria-label="Filter conferences">
          {(
            [
              { id: 'all', label: `All (${data.conferences.length})` },
              { id: 'presented', label: 'Presented' },
              { id: 'International', label: 'International' },
              { id: 'National', label: 'National' },
              { id: 'State', label: 'State' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={confFilter === tab.id}
              className={`filter-pill ${confFilter === tab.id ? 'is-active' : ''}`}
              onClick={() => setConfFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="conf-list">
        {filteredConferences.map((conf) => (
          <article key={conf.id} className="conf-row">
            <div className="conf-row__date">{conf.date}</div>
            <div>
              <h4 className="conf-row__title">{conf.title}</h4>
              <p className="conf-row__event">
                {conf.event} &mdash; <span style={{ color: 'var(--text-muted)' }}>{conf.organizer}</span>
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <span className={`badge-mono ${conf.kind !== 'Participation' ? 'badge-mono--cyan' : ''}`}>
                {conf.kind}
              </span>
              <span className="badge-mono">{conf.level}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
