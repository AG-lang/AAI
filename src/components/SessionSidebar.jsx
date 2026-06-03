import React from 'react';

export default function SessionSidebar({ sessions, currentSessionId, onSelectSession, onNewSession, onDeleteSession }) {
  return (
    <div className="session-sidebar">
      <button className="new-chat-btn" onClick={onNewSession}>
        <span className="new-chat-icon">＋</span> 新建对局
      </button>

      <div className="session-list">
        {sessions.map(session => (
          <div
            key={session.id}
            className={`session-item ${session.id === currentSessionId ? 'active' : ''}`}
            onClick={() => onSelectSession(session.id)}
          >
            <span className="session-name" title={session.name}>
              {session.name}
            </span>
            <button
              className="session-delete-btn"
              onClick={(e) => {
                e.stopPropagation();
                onDeleteSession(session.id);
              }}
              title="删除会话"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
