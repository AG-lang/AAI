export default function Header({ currentModel, savedModels = [], onChangeModel, onOpenSettings, onClearChat }) {
  return (
    <header className="header" id="app-header">
      <div className="header-logo">
        <span className="header-icon">🏴</span>
        <h1 className="header-title">CYBER BROTHER</h1>
        <span className="header-subtitle">赛博兄弟连</span>
      </div>
      <div className="header-actions">
        {savedModels.length > 0 ? (
          <select 
            className="header-model-select" 
            value={currentModel} 
            onChange={(e) => onChangeModel(e.target.value)}
            title="切换收藏的模型"
          >
            {!savedModels.includes(currentModel) && <option value={currentModel}>{currentModel}</option>}
            {savedModels.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        ) : (
          <span className="header-model-badge" title="当前模型">{currentModel || '未配置模型'}</span>
        )}
        <button
          className="header-btn danger"
          onClick={onClearChat}
          title="清空聊天记录"
          id="clear-chat-btn"
        >
          🗑️
        </button>
        <button
          className="header-btn"
          onClick={onOpenSettings}
          title="设置"
          id="settings-btn"
        >
          ⚙️
        </button>
      </div>
    </header>
  );
}
