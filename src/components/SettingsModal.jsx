import { useState, useEffect } from 'react';
import { fetchModels, DEFAULT_SYSTEM_PROMPT } from '../utils/api';
import { characters } from '../config/characters';


const TOKEN_PRESETS = [1024, 2048, 4096, 8192, 16384, 32768, 65536, 128000];

export default function SettingsModal({ isOpen, onClose, config, onSave }) {
  const [form, setForm] = useState({ ...config });
  const [models, setModels] = useState([]);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [fetchingModels, setFetchingModels] = useState(false);
  const [showPersonality, setShowPersonality] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm({ ...config });
      setTestResult(null);
    }
  }, [isOpen, config]);

  const handleFetchModels = async () => {
    setFetchingModels(true);
    setTestResult(null);
    try {
      const list = await fetchModels(form.apiEndpoint, form.apiKey);
      setModels(list);
      if (list.length > 0) {
        setTestResult({ ok: true, msg: `✅ 获取到 ${list.length} 个模型` });
      } else {
        setTestResult({ ok: false, msg: '⚠️ 未获取到任何模型' });
      }
    } catch (err) {
      setTestResult({ ok: false, msg: `❌ ${err.message}` });
    }
    setFetchingModels(false);
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const url = form.apiEndpoint.replace(/\/+$/, '') + '/chat/completions';
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${form.apiKey}`
        },
        body: JSON.stringify({
          model: form.model,
          messages: [{ role: 'user', content: 'Hi' }],
          max_tokens: 5
        })
      });
      if (res.ok) {
        setTestResult({ ok: true, msg: '✅ 连接成功！模型可用' });
      } else {
        const err = await res.text();
        setTestResult({ ok: false, msg: `❌ HTTP ${res.status}: ${err.slice(0, 120)}` });
      }
    } catch (err) {
      setTestResult({ ok: false, msg: `❌ 连接失败: ${err.message}` });
    }
    setTesting(false);
  };

  const handleSave = () => {
    onSave(form);
    onClose();
  };

  const updatePersonality = (charId, value) => {
    setForm(prev => ({
      ...prev,
      customPersonalities: {
        ...prev.customPersonalities,
        [charId]: value
      }
    }));
  };

  const resetPersonality = (charId) => {
    setForm(prev => {
      const next = { ...prev.customPersonalities };
      delete next[charId];
      return { ...prev, customPersonalities: next };
    });
  };

  // Close on Escape
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && isOpen) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="settings-overlay" onClick={onClose} id="settings-overlay">
      <div className="settings-modal" onClick={e => e.stopPropagation()} id="settings-modal">
        <div className="settings-header">
          <h2>⚙️ SETTINGS</h2>
          <button className="settings-close" onClick={onClose}>✕</button>
        </div>

        <div className="settings-body">
          {/* API Endpoint */}
          <div className="settings-group">
            <label>API 端点</label>
            <input
              type="text"
              value={form.apiEndpoint}
              onChange={e => setForm({ ...form, apiEndpoint: e.target.value })}
              placeholder="https://api.deepseek.com/v1"
              id="api-endpoint-input"
            />
          </div>

          {/* API Key */}
          <div className="settings-group">
            <label>API Key</label>
            <input
              type="password"
              value={form.apiKey}
              onChange={e => setForm({ ...form, apiKey: e.target.value })}
              placeholder="sk-..."
              id="api-key-input"
            />
          </div>

          {/* Model Selection */}
          <div className="settings-group">
            <label>模型选择</label>
            {(form.savedModels || []).length > 0 && (
              <div className="preset-chips">
                {(form.savedModels || []).map(m => (
                  <div
                    key={m}
                    className={`preset-chip ${form.model === m ? 'active' : ''}`}
                    onClick={() => setForm({ ...form, model: m })}
                  >
                    <span>{m}</span>
                    <span 
                      className="preset-chip-delete" 
                      title="移除收藏"
                      onClick={(e) => {
                        e.stopPropagation();
                        setForm(prev => ({ ...prev, savedModels: prev.savedModels.filter(x => x !== m) }));
                      }}
                    >
                      ×
                    </span>
                  </div>
                ))}
              </div>
            )}
            <div className="model-select-row">
              <input
                type="text"
                value={form.model}
                onChange={e => setForm({ ...form, model: e.target.value })}
                placeholder="输入模型名称"
                id="model-manual-input"
                style={{ flex: 1 }}
              />
              <button
                className="fetch-models-btn"
                onClick={() => {
                  if (form.model && !(form.savedModels || []).includes(form.model)) {
                    setForm(prev => ({ ...prev, savedModels: [...(prev.savedModels || []), form.model] }));
                  }
                }}
                disabled={!form.model || (form.savedModels || []).includes(form.model)}
              >
                ⭐ 收藏
              </button>
              <button
                className="fetch-models-btn"
                onClick={handleFetchModels}
                disabled={fetchingModels || !form.apiEndpoint || !form.apiKey}
                id="fetch-models-btn"
              >
                {fetchingModels ? '⏳ 获取中…' : '📡 获取列表'}
              </button>
            </div>
            {models.length > 0 && (
              <select
                value={form.model}
                onChange={e => setForm({ ...form, model: e.target.value })}
                id="model-select"
                style={{ marginTop: '6px' }}
              >
                <option value="" disabled>-- 从获取到的列表中选择 --</option>
                {models.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            )}
            {models.length === 0 && (
              <span className="settings-hint">填写 API 端点和 Key 后，点击「获取列表」加载，然后选中心仪的模型点击「⭐ 收藏」</span>
            )}
          </div>

          {/* Max Tokens */}
          <div className="settings-group">
            <label>最大 Token: {form.maxTokens.toLocaleString()}</label>
            <div className="token-presets">
              {TOKEN_PRESETS.map(t => (
                <button
                  key={t}
                  className={`token-chip ${form.maxTokens === t ? 'active' : ''}`}
                  onClick={() => setForm({ ...form, maxTokens: t })}
                >
                  {t >= 1000 ? `${t / 1000}K` : t}
                </button>
              ))}
            </div>
            <input
              type="range"
              min="256"
              max="128000"
              step="256"
              value={form.maxTokens}
              onChange={e => setForm({ ...form, maxTokens: parseInt(e.target.value) })}
              id="max-tokens-slider"
            />
          </div>

          {/* Temperature */}
          <div className="settings-group">
            <label>温度: {form.temperature.toFixed(1)}</label>
            <input
              type="range"
              min="0"
              max="2"
              step="0.1"
              value={form.temperature}
              onChange={e => setForm({ ...form, temperature: parseFloat(e.target.value) })}
              id="temperature-slider"
            />
          </div>

          {/* Context Size */}
          <div className="settings-group">
            <label>上下文消息数: {form.contextSize === 0 ? '无限 (全部历史)' : `${form.contextSize} 条`}</label>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={form.contextSize ?? 20}
              onChange={e => setForm({ ...form, contextSize: parseInt(e.target.value) })}
              id="context-size-slider"
            />
            <span className="settings-hint">
              {form.contextSize === 0 ? '将发送所有历史消息，请注意 Token 消耗' : '发送给AI的历史消息数量，越多则角色越了解上下文（消耗更多Token）'}
            </span>
          </div>

          {/* System Prompt Template */}
          <div className="settings-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label style={{ margin: 0 }}>全局系统提示词 (System Prompt)</label>
              <button
                className="personality-reset"
                onClick={() => setForm({ ...form, systemPromptTemplate: DEFAULT_SYSTEM_PROMPT })}
                title="恢复默认提示词"
              >
                ↺ 恢复默认
              </button>
            </div>
            <textarea
              className="personality-textarea"
              style={{ minHeight: '120px', fontFamily: 'monospace', fontSize: '11px' }}
              value={form.systemPromptTemplate || DEFAULT_SYSTEM_PROMPT}
              onChange={(e) => setForm({ ...form, systemPromptTemplate: e.target.value })}
              placeholder="输入系统提示词模板..."
            />
            <span className="settings-hint">
              使用 {'{{CHAR_DESCRIPTIONS}}'}、{'{{DEBATE_PROMPT}}'} 和 {'{{CHAR_NAMES}}'} 作为变量占位符。修改此项可彻底改变 AI 的底层行为规则。
            </span>
          </div>

          {/* Character Personalities */}
          <div className="settings-group">
            <button
              className="personality-toggle"
              onClick={() => setShowPersonality(!showPersonality)}
            >
              🎭 角色人设编辑 {showPersonality ? '▲' : '▼'}
            </button>

            {showPersonality && (
              <div className="personality-editors">
                {Object.values(characters).map(char => {
                  const customText = form.customPersonalities?.[char.id] || '';
                  const isCustom = customText.trim().length > 0;
                  return (
                    <div
                      key={char.id}
                      className="personality-card"
                      style={{ '--char-color': char.color, '--char-rgb': char.colorRgb }}
                    >
                      <div className="personality-card-header">
                        <div
                          className="personality-avatar"
                          style={{ background: char.color }}
                        >
                          {char.avatar}
                        </div>
                        <div className="personality-card-info">
                          <span style={{ color: char.color, fontWeight: 600 }}>{char.name}</span>
                          <span className="personality-card-tag">{char.tag}</span>
                        </div>
                        {isCustom && (
                          <button
                            className="personality-reset"
                            onClick={() => resetPersonality(char.id)}
                            title="恢复默认"
                          >
                            ↩️
                          </button>
                        )}
                      </div>
                      <textarea
                        className="personality-textarea"
                        value={isCustom ? customText : char.personality}
                        onChange={e => updatePersonality(char.id, e.target.value)}
                        placeholder={char.personality}
                        rows={3}
                        style={{ borderColor: isCustom ? char.color : undefined }}
                      />
                      {isCustom && (
                        <span className="personality-custom-badge" style={{ color: char.color }}>
                          已自定义
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Test Result */}
          {testResult && (
            <div className={`test-result ${testResult.ok ? 'success' : 'error'}`}>
              {testResult.msg}
            </div>
          )}
        </div>

        <div className="settings-footer">
          <button
            className="test-btn"
            onClick={handleTest}
            disabled={testing || !form.apiEndpoint || !form.apiKey || !form.model}
            id="test-connection-btn"
          >
            {testing ? '⏳ 测试中…' : '🔌 测试连接'}
          </button>
          <button className="save-btn" onClick={handleSave} id="save-config-btn">
            💾 保存配置
          </button>
        </div>
      </div>
    </div>
  );
}
