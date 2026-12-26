import React, { useMemo, useState } from 'react';
import { Award } from 'lucide-react';
import type { AchievementsData } from '@/lib/content';

interface Props {
  data: AchievementsData;
}

export function AchievementsGrid({ data }: Props) {
  const [activeId, setActiveId] = useState<string>(data.awards[0].id);

  return (
    <div className="awards-grid">
      {data.awards.map((award) => {
        const isActive = activeId === award.id;
        return (
          <button
            key={award.id}
            type="button"
            className={`award-card ${isActive ? 'is-active' : ''}`}
            onClick={() => setActiveId(award.id)}
            aria-pressed={isActive}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <span className="badge-mono badge-mono--cyan">{award.category}</span>
              <Award size={18} style={{ color: isActive ? 'var(--accent-cyan)' : 'var(--text-muted)' }} aria-hidden="true" />
            </div>
            <div className="award-card__badge">{award.badge}</div>
            <h3 className="award-card__title">{award.title}</h3>
            <p className="award-card__issuer">{award.issuer}</p>
            <div className="chip-row">
              {award.dates.map((d) => (
                <span key={d} className="chip chip--accent">
                  {d}
                </span>
              ))}
            </div>
            <p className="award-card__summary">{award.summary}</p>
          </button>
        );
      })}
    </div>
  );
}

export function ContributionsGrid({ data }: Props) {
  const [certFilter, setCertFilter] = useState<string>('all');

  const certTypes = useMemo(() => {
    const unique = new Set(data.certifications.map((c) => c.type));
    return ['all', ...Array.from(unique)];
  }, [data.certifications]);

  const filteredCerts = useMemo(() => {
    if (certFilter === 'all') return data.certifications;
    return data.certifications.filter((c) => c.type === certFilter);
  }, [data.certifications, certFilter]);

  return (
    <div>
      {/* Q1 Reviewing & Professional Memberships */}
      <div className="contrib-top-grid">
        <div>
          <div className="subsection-heading" style={{ marginBottom: '1.1rem' }}>
            <h3>Peer Review &amp; Editorial Service</h3>
            <span className="pub-count">Scopus Q1</span>
          </div>
          <div className="reviewer-list">
            {data.reviewing.map((rev) => (
              <article key={rev.id} className="surface-card reviewer-card">
                <div>
                  <h4 className="reviewer-card__journal">{rev.journal}</h4>
                  <p className="reviewer-card__pub">
                    {rev.publisher} · {rev.indexing}
                  </p>
                </div>
                <span className="badge-mono badge-mono--cyan">{rev.role}</span>
              </article>
            ))}
          </div>
        </div>

        <div>
          <div className="subsection-heading" style={{ marginBottom: '1.1rem' }}>
            <h3>Memberships</h3>
            <span className="pub-count">{data.memberships.length} Bodies</span>
          </div>
          <div className="memberships-stack">
            {data.memberships.map((mem) => (
              <article key={mem.id} className="surface-card membership-card">
                <div>
                  <div className="membership-card__acr">{mem.acronym}</div>
                  <p className="membership-card__name" style={{ marginTop: '0.3rem' }}>
                    {mem.name}
                  </p>
                </div>
                <span className="badge-mono badge-mono--cyan">{mem.status}</span>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Specialized Clinical & Technical Training */}
      <div className="subsection-heading">
        <h3>Specialized Courses &amp; Clinical Training</h3>
        <span className="pub-count">{data.courses.length} Completed</span>
      </div>
      <div className="courses-grid">
        {data.courses.map((course) => (
          <article key={course.id} className="surface-card course-card">
            <span className="badge-mono badge-mono--cyan" style={{ width: 'fit-content' }}>
              {course.date}
            </span>
            <h4 className="course-card__title">{course.title}</h4>
            <p className="course-card__issuer">{course.issuer}</p>
            <p className="course-card__summary">{course.summary}</p>
          </article>
        ))}
      </div>

      {/* Filterable Certifications & Symposia */}
      <div className="subsection-heading">
        <h3>Certifications, Workshops &amp; Symposia</h3>
        <div className="filter-bar" role="tablist" aria-label="Filter certifications">
          {certTypes.map((type) => (
            <button
              key={type}
              type="button"
              role="tab"
              aria-selected={certFilter === type}
              className={`filter-pill ${certFilter === type ? 'is-active' : ''}`}
              onClick={() => setCertFilter(type)}
            >
              {type === 'all' ? `All (${data.certifications.length})` : type}
            </button>
          ))}
        </div>
      </div>
      <div className="cert-grid">
        {filteredCerts.map((cert) => (
          <article key={cert.id} className="surface-card cert-card">
            <span className="badge-mono" style={{ width: 'fit-content' }}>
              {cert.type}
            </span>
            <h4 className="cert-card__title">{cert.title}</h4>
            <p className="cert-card__issuer">{cert.issuer}</p>
            <span className="cert-card__date">{cert.date}</span>
          </article>
        ))}
      </div>
    </div>
  );
}
