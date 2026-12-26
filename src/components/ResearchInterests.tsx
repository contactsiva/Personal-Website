import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { ResearchData } from '@/lib/content';

interface Props {
  data: ResearchData;
}

export default function ResearchInterests({ data }: Props) {
  const [activeId, setActiveId] = useState<string>(data.interests[0].id);
  const active = data.interests.find((item) => item.id === activeId) || data.interests[0];

  return (
    <div>
      <div className="interests-layout">
        <div className="interests-list" role="tablist" aria-label="Research interests">
          {data.interests.map((item) => {
            const isActive = item.id === active.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`interest-tab ${isActive ? 'is-active' : ''}`}
                onClick={() => setActiveId(item.id)}
              >
                <span className="interest-tab__idx">{item.index}</span>
                <span className="interest-tab__title">{item.title}</span>
                <ArrowRight size={18} className="interest-tab__arrow" aria-hidden="true" />
              </button>
            );
          })}
        </div>

        <div className="interest-detail" role="tabpanel" aria-live="polite">
          <div>
            <span className="interest-detail__idx">Domain {active.index} / 06</span>
            <h3 className="interest-detail__title">{active.title}</h3>
            <p className="interest-detail__summary">{active.summary}</p>
          </div>

          <div className="interest-detail__groups">
            <div className="subjects-wrap">
              <span className="subjects-label">Primary Methods</span>
              <div className="chip-row">
                {active.methods.map((method) => (
                  <span key={method} className="chip chip--accent">
                    {method}
                  </span>
                ))}
              </div>
            </div>

            <div className="subjects-wrap">
              <span className="subjects-label">Software &amp; Instruments</span>
              <div className="chip-row">
                {active.tools.map((tool) => (
                  <span key={tool} className="chip">
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="skills-grid" aria-label="Technical, statistical, and clinical toolkit">
        {data.skills.map((group) => (
          <div key={group.category} className="surface-card skill-group">
            <span className="skill-group__title">{group.category}</span>
            <div className="chip-row">
              {group.items.map((skill) => (
                <span key={skill} className="chip">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
