import React, { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { JourneyData } from '@/lib/content';

interface Props {
  data: JourneyData;
}

type FilterKind = 'all' | 'experience' | 'education';

export default function AcademicTimeline({ data }: Props) {
  const [filter, setFilter] = useState<FilterKind>('all');
  const [openIds, setOpenIds] = useState<string[]>(['exp-tncmrg', 'edu-phd']);

  const items = useMemo(() => {
    const combined = [...data.experience, ...data.education].sort((a, b) => b.sortYear - a.sortYear);
    if (filter === 'all') return combined;
    return combined.filter((item) => item.kind === filter);
  }, [data, filter]);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  return (
    <div>
      <div className="journey-controls">
        <div className="filter-bar" role="tablist" aria-label="Filter academic timeline">
          {(
            [
              { id: 'all', label: `All Milestones (${data.experience.length + data.education.length})` },
              { id: 'experience', label: `Experience (${data.experience.length})` },
              { id: 'education', label: `Education (${data.education.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              className={`filter-pill ${filter === tab.id ? 'is-active' : ''}`}
              onClick={() => setFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <span className="pub-count">Click any milestone to inspect responsibilities &amp; courses</span>
      </div>

      <div className="timeline">
        {items.map((item) => {
          const isOpen = openIds.includes(item.id);
          const isCurrent = item.period.toLowerCase().includes('present');
          const subjects = 'subjects' in item ? item.subjects : undefined;

          return (
            <article
              key={item.id}
              className={`timeline-item ${isOpen ? 'is-open' : ''} ${
                item.kind === 'education' ? 'is-education' : ''
              } ${isCurrent ? 'is-current' : ''}`}
            >
              <span className="timeline-item__node" aria-hidden="true" />
              <button
                type="button"
                className="timeline-item__trigger"
                aria-expanded={isOpen}
                onClick={() => toggleItem(item.id)}
              >
                <div className="timeline-item__period">{item.period}</div>
                <div className="timeline-item__meta">
                  <div className="timeline-item__tags">
                    <span className={`badge-mono ${isCurrent ? 'badge-mono--cyan' : ''}`}>
                      {item.kind === 'education' ? 'Education' : 'Experience'}
                    </span>
                    <span className="badge-mono">{item.status}</span>
                  </div>
                  <h3 className="timeline-item__title">{item.title}</h3>
                  <p className="timeline-item__org">{item.organization}</p>
                </div>
                <span className="timeline-item__chevron" aria-hidden="true">
                  <ChevronDown size={16} />
                </span>
              </button>

              <div className="timeline-item__panel">
                <div className="timeline-item__panel-inner">
                  <div className="timeline-item__content">
                    <p>{item.summary}</p>
                    <ul className="timeline-item__list">
                      {item.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                    {subjects && subjects.length > 0 && (
                      <div className="subjects-wrap">
                        <span className="subjects-label">Subjects Handled</span>
                        <div className="chip-row">
                          {subjects.map((subj) => (
                            <span key={subj} className="chip chip--accent">
                              {subj}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
