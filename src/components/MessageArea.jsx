import { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { characters, userConfig } from '../config/characters';

export default function MessageArea({ messages: rawMessages, isLoading }) {
  const messages = Array.isArray(rawMessages) ? rawMessages : [];
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (messages.length === 0 && !isLoading) {
    return (
      <div className="message-area" id="message-area">
        <div className="welcome-screen">
          <div className="welcome-logo">🏴</div>
          <h2>CYBER BROTHER</h2>
          <p>赛博兄弟连 — 你的AI兄弟群</p>
          <div className="welcome-chars">
            {Object.values(characters).map(char => (
              <div
                key={char.id}
                className="welcome-char"
                style={{ '--char-rgb': char.colorRgb }}
              >
                <div
                  className="welcome-char-avatar"
                  style={{ background: char.color }}
                >
                  {char.avatar}
                </div>
                <span className="welcome-char-name" style={{ color: char.color }}>
                  {char.name}
                </span>
                <span className="welcome-char-tag">{char.tag}</span>
              </div>
            ))}
          </div>
          <span className="welcome-hint">💬 输入消息开始聊天，兄弟们会回复你</span>
        </div>
      </div>
    );
  }

  return (
    <div className="message-area" id="message-area">
      {messages.map(msg => {
        if (msg.role === 'user') {
          return (
            <div key={msg.id} className="message-row user-row">
              <div className="message-bubble user-bubble">
                <div className="message-text markdown-body">
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
                <div className="message-time">{msg.timestamp}</div>
              </div>
              <div
                className="message-avatar user-avatar"
                style={{ background: userConfig.color }}
              >
                我
              </div>
            </div>
          );
        }

        const char = characters[msg.char];
        if (!char) return null;

        return (
          <div
            key={msg.id}
            className="message-row char-row"
            style={{
              '--char-color': char.color,
              '--char-rgb': char.colorRgb
            }}
          >
            <div
              className="message-avatar"
              style={{ background: char.color }}
            >
              {char.avatar}
            </div>
            <div className="message-bubble char-bubble">
              <div className="message-char-badge" style={{ color: char.color }}>
                {char.emoji} {char.name}
                <span className="char-badge-tag">{char.tag}</span>
              </div>
              <div className="message-text markdown-body">
                <ReactMarkdown>{msg.text}</ReactMarkdown>
              </div>
              <div className="message-time">{msg.timestamp}</div>
            </div>
          </div>
        );
      })}

      {isLoading && (
        <div className="message-row char-row">
          <div className="typing-indicator">
            <span /><span /><span />
          </div>
        </div>
      )}

      <div ref={endRef} />
    </div>
  );
}
