import React, { useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronUp } from 'lucide-react';
import type { ProjectsData } from '@/lib/content';

interface Props {
  data: ProjectsData;
}

export default function ResearchProjects({ data }: Props) {
  const [openIds, setOpenIds] = useState<string[]>(['tncmrg', 'psynexus']);

  const toggleProject = (id: string) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  return (
    <div className="projects-grid">
      {data.projects.map((project) => {
        const isOpen = openIds.includes(project.id);
        return (
          <article
            key={project.id}
            className={`project-card ${project.featured ? 'project-card--featured' : ''} ${
              isOpen ? 'is-open' : ''
            }`}
          >
            <div className="project-card__top">
              <span className={`badge-mono ${project.featured ? 'badge-mono--cyan' : ''}`}>
                {project.category}
              </span>
              <span className="project-card__status">{project.status}</span>
            </div>

            <h3 className="project-card__title">{project.title}</h3>
            <p className="project-card__subtitle">{project.subtitle}</p>
            <p className="project-card__summary">{project.summary}</p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center' }}>
              <button
                type="button"
                className="project-card__expand-btn"
                aria-expanded={isOpen}
                onClick={() => toggleProject(project.id)}
              >
                {isOpen ? (
                  <>
                    Hide Details <ChevronUp size={15} />
                  </>
                ) : (
                  <>
                    Expand Case Study <ChevronDown size={15} />
                  </>
                )}
              </button>

              {project.link && (
                <a
                  href={project.link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-card__expand-btn"
                  style={{ borderColor: 'rgba(94, 212, 245, 0.3)', color: 'var(--accent-cyan)' }}
                >
                  {project.link.label}
                  <ArrowUpRight size={14} />
                </a>
              )}
            </div>

            <div className="project-card__panel">
              <div className="project-card__panel-inner">
                <div className="project-card__details">
                  <div className="project-card__meta-grid">
                    <div className="project-card__meta-box">
                      <span>Role</span>
                      <strong>{project.role}</strong>
                    </div>
                    <div className="project-card__meta-box">
                      <span>Timeline</span>
                      <strong>{project.period}</strong>
                    </div>
                    <div className="project-card__meta-box" style={{ gridColumn: '1 / -1' }}>
                      <span>Institution / Context</span>
                      <strong>{project.institution}</strong>
                    </div>
                  </div>

                  <ul className="timeline-item__list">
                    {project.details.map((detail) => (
                      <li key={detail}>{detail}</li>
                    ))}
                  </ul>

                  <div className="subjects-wrap">
                    <span className="subjects-label">Methods &amp; Focus</span>
                    <div className="chip-row">
                      {project.methods.map((method) => (
                        <span key={method} className="chip chip--accent">
                          {method}
                        </span>
                      ))}
                      {project.tools.map((tool) => (
                        <span key={tool} className="chip">
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
