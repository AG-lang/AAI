import { characters } from '../config/characters';

export default function CharacterPanel({ atTargets, onToggleAt, mode, onModeChange }) {
  return (
    <aside className="character-panel" id="character-panel">
      <div className="mode-switch">
        <button
          className={mode === 'group' ? 'active' : ''}
          onClick={() => onModeChange('group')}
        >
          👥 群聊
        </button>
        <button
          className={mode === 'at' ? 'active' : ''}
          onClick={() => onModeChange('at')}
        >
          📌 @指定
        </button>
      </div>

      <div className="panel-label">角色列表</div>

      <div className="character-list">
        {Object.values(characters).map(char => (
          <div
            key={char.id}
            className={`character-card ${mode === 'at' && atTargets.includes(char.id) ? 'active' : ''}`}
            onClick={() => mode === 'at' && onToggleAt(char.id)}
            style={{
              '--char-color': char.color,
              '--char-rgb': char.colorRgb,
              cursor: mode === 'at' ? 'pointer' : 'default'
            }}
          >
            <div
              className="character-avatar"
              style={{ background: char.color }}
            >
              {char.avatar}
            </div>
            <div className="character-info">
              <span className="character-name">{char.name}</span>
              <span className="character-tag">{char.tag}</span>
            </div>
            <div className="character-status">
              <span
                className="status-dot"
                style={{ background: char.color, color: char.color }}
              />
              <span>在线</span>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
