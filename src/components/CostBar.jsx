export default function CostBar({ stats, currentModel }) {
  return (
    <div className="cost-bar" id="cost-bar">
      <div className="cost-item">
        <span className="cost-icon">🔥</span>
        <span className="cost-label">API调用</span>
        <span className="cost-value">{stats.calls}次</span>
      </div>
      <div className="cost-item">
        <span className="cost-icon">💰</span>
        <span className="cost-label">预估成本</span>
        <span className="cost-value">¥{stats.cost.toFixed(4)}</span>
      </div>
      <div className="cost-item">
        <span className="cost-icon">🔗</span>
        <span className="cost-label">Tokens</span>
        <span className="cost-value">{stats.totalTokens.toLocaleString()}</span>
      </div>
      <div className="cost-item">
        <span className="cost-icon">⚡</span>
        <span className="cost-label">模型</span>
        <span className="cost-value model-name">{currentModel || '未配置'}</span>
      </div>
    </div>
  );
}
