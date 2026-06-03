import { useState, useCallback } from 'react';
import Header from './components/Header';
import CharacterPanel from './components/CharacterPanel';
import MessageArea from './components/MessageArea';
import InputArea from './components/InputArea';
import CostBar from './components/CostBar';
import SettingsModal from './components/SettingsModal';
import { characters } from './config/characters';
import { buildMessages, callChat, parseReplies, estimateCost } from './utils/api';
import './App.css';

/* ── Persistence helpers ── */
const STORAGE_KEYS = {
  config: 'cyber-brother-config',
  messages: 'cyber-brother-messages', // legacy
  sessions: 'cyber-brother-sessions',
  currentSessionId: 'cyber-brother-current-session-id',
  stats: 'cyber-brother-stats',
};

const DEFAULT_CONFIG = {
  apiEndpoint: 'https://api.deepseek.com/v1',
  apiKey: '',
  model: 'deepseek-chat',
  maxTokens: 4096,
  temperature: 0.8,
  contextSize: 20,
  customPersonalities: {},
  savedModels: [],
};

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback)) return Array.isArray(parsed) ? parsed : fallback;
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function timestamp() {
  return new Date().toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

import SessionSidebar from './components/SessionSidebar';

/* ── App ── */
export default function App() {
  const [config, setConfig]         = useState(() => load(STORAGE_KEYS.config, DEFAULT_CONFIG));
  
  const [sessions, setSessions] = useState(() => {
    const loaded = load(STORAGE_KEYS.sessions, null);
    if (loaded && loaded.length > 0) return loaded;
    
    // Legacy migration
    const oldMessages = load(STORAGE_KEYS.messages, []);
    const initialSession = {
      id: Date.now().toString(),
      name: oldMessages.length > 0 ? '旧对话记录' : '新的群聊',
      messages: oldMessages
    };
    return [initialSession];
  });

  const [currentSessionId, setCurrentSessionId] = useState(() => {
    return load(STORAGE_KEYS.currentSessionId, sessions[0]?.id || null);
  });

  // Derived state for current messages
  const currentSession = sessions.find(s => s.id === currentSessionId) || sessions[0] || { messages: [] };
  const messages = currentSession.messages;

  const [stats, setStats]           = useState(() => load(STORAGE_KEYS.stats, { calls: 0, cost: 0, totalTokens: 0 }));
  const [mode, setMode]             = useState('group');
  const [atTargets, setAtTargets]   = useState([]);
  const [isLoading, setIsLoading]   = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  /* ── Save Sessions ── */
  const saveSessions = useCallback((newSessions, newSessionId) => {
    setSessions(newSessions);
    save(STORAGE_KEYS.sessions, newSessions);
    if (newSessionId) {
      setCurrentSessionId(newSessionId);
      save(STORAGE_KEYS.currentSessionId, newSessionId);
    }
  }, []);

  /* ── Config ── */
  const handleSaveConfig = useCallback((next) => {
    setConfig(next);
    save(STORAGE_KEYS.config, next);
  }, []);

  /* ── Mode / AT ── */
  const handleModeChange = useCallback((m) => {
    setMode(m);
    if (m === 'group') setAtTargets([]);
  }, []);

  const handleToggleAt = useCallback((id) => {
    setAtTargets((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }, []);

  /* ── Session Management ── */
  const handleNewSession = useCallback(() => {
    const newSession = {
      id: Date.now().toString(),
      name: `新对话 ${new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`,
      messages: []
    };
    saveSessions([newSession, ...sessions], newSession.id);
  }, [sessions, saveSessions]);

  const handleDeleteSession = useCallback((id) => {
    if (!window.confirm('确定删除该对话？')) return;
    const nextSessions = sessions.filter(s => s.id !== id);
    if (nextSessions.length === 0) {
      const newSession = { id: Date.now().toString(), name: '新的群聊', messages: [] };
      saveSessions([newSession], newSession.id);
    } else {
      saveSessions(nextSessions, nextSessions[0].id);
    }
  }, [sessions, saveSessions]);


  /* ── Send ── */
  const handleSend = useCallback(
    async (text, debateCount = 1) => {
      if (!config.apiKey) {
        setShowSettings(true);
        return;
      }

      const ts = timestamp();
      const userMsg = { id: Date.now(), role: 'user', text, timestamp: ts };

      // Optimistic update
      saveSessions(
        sessions.map(s => 
          s.id === currentSessionId ? { ...s, messages: [...s.messages, userMsg], name: s.messages.length === 0 ? text.slice(0, 15) : s.name } : s
        ),
        currentSessionId
      );

      setIsLoading(true);

      try {
        const targets = mode === 'at' && atTargets.length > 0 ? atTargets : Object.keys(characters);
        const apiMessages = buildMessages(text, targets, messages, config, config.customPersonalities, config.contextSize, debateCount);
        
        const { content, usage } = await callChat(apiMessages, config);
        const replies = parseReplies(content);
        const cost = estimateCost(usage, config.model);

        // Calculate staggered rendering for debate mode
        const now = timestamp();
        
        if (replies.length > 0) {
          // Add them sequentially to simulate real-time debate typing
          let currentDelay = 0;
          
          replies.forEach((r, i) => {
            setTimeout(() => {
              saveSessions(
                sessions => sessions.map(s => {
                  if (s.id !== currentSessionId) return s;
                  const replyMsg = {
                    id: Date.now() + i + 1,
                    role: 'assistant',
                    char: r.char,
                    text: r.text,
                    timestamp: timestamp(),
                  };
                  return { ...s, messages: [...s.messages, replyMsg] };
                }),
                currentSessionId
              );
            }, currentDelay);
            
            // Stagger by 300ms per message to look like typing
            currentDelay += (debateCount > 1 ? 500 : 0);
          });
        }

        setStats((prev) => {
          const next = {
            calls: prev.calls + 1,
            cost: prev.cost + cost,
            totalTokens: prev.totalTokens + (usage.total_tokens || 0),
          };
          save(STORAGE_KEYS.stats, next);
          return next;
        });
      } catch (err) {
        const errMsg = {
          id: Date.now() + 999,
          role: 'assistant',
          char: 'old_a',
          text: `⚠️ 调用出错: ${err.message}\n\n请检查设置面板中的 API 配置是否正确。`,
          timestamp: timestamp(),
        };
        saveSessions(
          sessions.map(s => s.id === currentSessionId ? { ...s, messages: [...s.messages, errMsg] } : s),
          currentSessionId
        );
      }

      setIsLoading(false);
    },
    [config, messages, mode, atTargets, sessions, currentSessionId, saveSessions],
  );

  /* ── Render ── */
  return (
    <div className="app">
      <Header
        currentModel={config.model}
        savedModels={config.savedModels}
        onChangeModel={(model) => handleSaveConfig({ ...config, model })}
        onOpenSettings={() => setShowSettings(true)}
        onClearChat={handleNewSession}
      />

      <div className="app-body">
        <SessionSidebar
          sessions={sessions}
          currentSessionId={currentSessionId}
          onSelectSession={(id) => saveSessions(sessions, id)}
          onNewSession={handleNewSession}
          onDeleteSession={handleDeleteSession}
        />
        
        <CharacterPanel
          atTargets={atTargets}
          onToggleAt={handleToggleAt}
          mode={mode}
          onModeChange={handleModeChange}
        />

        <div className="chat-container">
          <MessageArea messages={messages} isLoading={isLoading} />
          <InputArea
            onSend={handleSend}
            isLoading={isLoading}
            atTargets={atTargets}
            onToggleAt={handleToggleAt}
            mode={mode}
          />
        </div>
      </div>

      <CostBar stats={stats} currentModel={config.model} />

      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        config={config}
        onSave={handleSaveConfig}
      />
    </div>
  );
}
