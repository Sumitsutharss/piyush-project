import React from 'react';
import { PROJECT_CONFIG } from '../config/projectConfig';

export const TeamPanel: React.FC = () => {
  return (
    <div className="panel-box team-panel">
      <div className="panel-header team-header">
        <span className="panel-title">PROJECT &amp; TEAM CREDITS</span>
        <span className="team-org-tag">{PROJECT_CONFIG.org}</span>
      </div>

      <div className="team-body">
        <div className="team-meta-row">
          <span className="team-meta-label">PROJECT</span>
          <span className="team-meta-val highlight-green">{PROJECT_CONFIG.name}</span>
        </div>
        <div className="team-meta-row">
          <span className="team-meta-label">DEVELOPED BY</span>
          <span className="team-meta-val">{PROJECT_CONFIG.division}</span>
        </div>

        <div className="team-divider"></div>

        <div className="team-members-header">CREW MANIFEST</div>
        <div className="team-grid">
          {PROJECT_CONFIG.team.map((member, idx) => (
            <div key={idx} className="member-card">
              <div className="member-top">
                <span className="member-name">{member.name}</span>
                {member.callsign && <span className="member-callsign">[{member.callsign}]</span>}
              </div>
              <span className="member-role">{member.role}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
