import { characters } from '../config/characters';

export async function fetchModels(endpoint, apiKey) {
  try {
    const url = endpoint.replace(/\/+$/, '') + '/models';
    const res = await fetch(url, {
      headers: { 'Authorization': `Bearer ${apiKey}` }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return (data.data || []).map(m => m.id).sort();
  } catch (err) {
    console.error('Failed to fetch models:', err);
    throw err;
  }
}

export const DEFAULT_SYSTEM_PROMPT = `你是"赛博兄弟连"群聊模拟器。你需要扮演以下角色回复用户的消息：

{{CHAR_DESCRIPTIONS}}

## 规则：
1. 每个角色的回复要符合其人设和说话风格
2. 回复要自然、口语化，像真实的微信群聊
3. 支持 Markdown 语法（可以返回加粗、代码块等）
4. 必须严格按照以下JSON格式返回，不要添加任何其他前缀或后缀（不要用markdown代码块包裹整个JSON）
{{DEBATE_PROMPT}}

## 返回格式示例：
{"replies":[{"char":"old_a","text":"回复内容"},{"char":"old_b","text":"回复内容"}]}

角色id对应关系：老A=old_a, 老B=old_b, 老C=old_c
参与回复的角色：{{CHAR_NAMES}}`;

export function buildMessages(userMessage, targetChars, chatHistory, config, customPersonalities = {}, contextSize = 20, debateCount = 1) {
  const charDescriptions = targetChars
    .map(id => {
      const c = characters[id];
      const personality = customPersonalities[id]?.trim() || c.personality;
      return `- ${c.name}(${c.tag}): ${personality}`;
    })
    .join('\n');

  const charNames = targetChars.map(id => characters[id].name).join('、');
  
  const debatePrompt = debateCount > 1 
    ? `5. 【特别指令：吃瓜互聊模式】用户开启了互聊模式。请你根据当前话题，自动推演他们三人的群聊互动。请一次性生成刚好 ${debateCount} 条连续的互相接话、反驳或吐槽。必须严格生成 ${debateCount} 条 JSON 回复对象！`
    : `5. 【智能字数与深度】请根据用户的发言性质，自动调整回复长度：
   - 若是日常短句闲聊，请用 1-3 句话简短回复。
   - 若用户提出复杂问题、哲学探讨或要求长文，请进行长篇大论的深度解答（可输出长达数千字的 Markdown 格式）。
   - 不同角色可根据人设给出不同长度的回答（如学者长篇大论，情绪大兄弟简短吐槽）。`;

  const template = config.systemPromptTemplate || DEFAULT_SYSTEM_PROMPT;
  const systemPrompt = template
    .replace('{{CHAR_DESCRIPTIONS}}', charDescriptions)
    .replace('{{DEBATE_PROMPT}}', debatePrompt)
    .replace('{{CHAR_NAMES}}', charNames);

  const cSize = contextSize === 0 ? chatHistory.length : (contextSize || 20);
  const contextMessages = chatHistory.slice(-cSize).map(msg => {
    if (msg.role === 'user') {
      return { role: 'user', content: msg.text };
    } else {
      const repliesJson = JSON.stringify({
        replies: msg.replies || [{ char: msg.char, text: msg.text }]
      });
      return { role: 'assistant', content: repliesJson };
    }
  });

  return [
    { role: 'system', content: systemPrompt },
    ...contextMessages,
    { role: 'user', content: userMessage }
  ];
}

export async function callChat(messages, config) {
  const url = config.apiEndpoint.replace(/\/+$/, '') + '/chat/completions';

  const body = {
    model: config.model,
    messages,
    max_tokens: config.maxTokens,
    temperature: config.temperature,
  };

  // Only add response_format if not using models that don't support it
  if (!config.model?.includes('o1') && !config.model?.includes('o3')) {
    body.response_format = { type: 'json_object' };
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`API ${res.status}: ${err.slice(0, 200)}`);
  }

  const data = await res.json();
  const content = data.choices?.[0]?.message?.content || '{}';
  const usage = data.usage || {};

  return { content, usage };
}

export function parseReplies(content) {
  try {
    let jsonStr = content;
    // Try to extract JSON from possible markdown code blocks
    const codeBlockMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (codeBlockMatch) jsonStr = codeBlockMatch[1].trim();
    
    const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
    if (jsonMatch) jsonStr = jsonMatch[0];

    const parsed = JSON.parse(jsonStr);
    const replies = parsed.replies || [];

    return replies.filter(r => r.char && r.text).map(r => ({
      char: r.char,
      text: r.text
    }));
  } catch {
    return [{ char: 'old_a', text: content }];
  }
}

export function estimateCost(usage, model) {
  const totalTokens = (usage.prompt_tokens || 0) + (usage.completion_tokens || 0);
  const rate = model?.includes('gpt-4') ? 0.01 : 0.001;
  return (totalTokens / 1000) * rate;
}
