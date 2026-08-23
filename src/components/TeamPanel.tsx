import React from 'react';
import { PROJECT_CONFIG } from '../config/projectConfig';

export const TeamPanel: React.FC = () => {
  return (
    <div className="panel-box team-panel-bottom">
      <div className="team-bar-header">
        <div className="team-badge-group">
          <span className="team-tag-label">MISSION TEAM:</span>
          <span className="team-tag-name highlight-green">{PROJECT_CONFIG.name}</span>
        </div>
        <div className="team-division-tag">
          {PROJECT_CONFIG.division}
        </div>
      </div>

      <div className="team-bar-members">
        {PROJECT_CONFIG.team.map((member, idx) => (
          <div key={idx} className="member-bar-card">
            <div className="member-avatar-box">
              <span className="member-icon">👤</span>
            </div>
            <div className="member-info">
              <div className="member-header-line">
                <span className="member-fullname">{member.name}</span>
                {member.callsign && <span className="member-callsign-tag">[{member.callsign}]</span>}
              </div>
              <span className="member-role-desc">{member.role}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
