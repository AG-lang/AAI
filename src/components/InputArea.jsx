import { useState, useRef, useEffect } from 'react';
import { characters } from '../config/characters';

export default function InputArea({ onSend, isLoading, atTargets, onToggleAt, mode }) {
  const [text, setText] = useState('');
  const textareaRef = useRef(null);

  const [debateCount, setDebateCount] = useState(1);

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = 'auto';
      ta.style.height = Math.min(ta.scrollHeight, 120) + 'px';
    }
  }, [text]);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed, debateCount);
    setText('');
    setDebateCount(1); // Reset to 1 after send
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const placeholderText = mode === 'group'
    ? '发消息给兄弟们… (Enter 发送)'
    : atTargets.length > 0
      ? `@${atTargets.map(id => characters[id]?.name).join(' @')} … (Enter 发送)`
      : '先在左边选择要@的角色…';

  return (
    <div className="input-area" id="input-area">
      {mode === 'at' && (
        <div className="at-bar">
          {Object.values(characters).map(char => (
            <button
              key={char.id}
              className={`at-btn ${atTargets.includes(char.id) ? 'active' : ''}`}
              onClick={() => onToggleAt(char.id)}
              style={{
                '--char-color': char.color,
                '--char-rgb': char.colorRgb
              }}
            >
              @{char.name}
            </button>
          ))}
        </div>
      )}

      {mode === 'group' && (
        <div className="debate-control">
          <label title="设置一次请求生成的回复数量，最高300句">
            🍿 吃瓜互聊连发: 
            <input 
              type="number" 
              min="1" 
              max="300" 
              value={debateCount}
              onChange={e => setDebateCount(Math.max(1, Math.min(300, parseInt(e.target.value) || 1)))}
              className="debate-input"
            />
            句
          </label>
        </div>
      )}

      <div className="input-row">
        <textarea
          ref={textareaRef}
          className="input-field"
          placeholder={placeholderText}
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          disabled={isLoading}
          id="chat-input"
        />
        <button
          className={`send-btn ${text.trim() && !isLoading ? 'active' : ''}`}
          onClick={handleSend}
          disabled={!text.trim() || isLoading}
          id="send-btn"
        >
          {isLoading ? <span className="send-loading" /> : '发送'}
        </button>
      </div>
    </div>
  );
}
