(async function () {
  const scriptTag = document.currentScript || document.querySelector('script[data-bot-id]');
  if (!scriptTag) return;

  const botId = scriptTag.getAttribute('data-bot-id');
  if (!botId) return;

  const currentScriptUrl = new URL(scriptTag.src);
  const origin = currentScriptUrl.origin;

  let config = {
    botName: 'AI Assistant',
    welcomeMessage: 'Hello! How can I help you today?',
    primaryColor: '#7c3aed',
    theme: 'dark',
    launcherIcon: '💬',
    launcherShape: 'circle',
    position: 'bottom-right',
  };

  try {
    const cfgRes = await fetch(`${origin}/api/widget-config/${botId}`);
    if (cfgRes.ok) {
      const remoteCfg = await cfgRes.json();
      config = { ...config, ...remoteCfg };
    }
  } catch {}

  const isLight = config.theme === 'light';
  const bgWin = isLight ? '#ffffff' : '#0d0c14';
  const borderCol = isLight ? '#e5e7eb' : 'rgba(255,255,255,0.1)';
  const botBubbleBg = isLight ? '#f3f4f6' : 'rgba(255,255,255,0.1)';
  const botBubbleText = isLight ? '#111827' : 'rgba(255,255,255,0.9)';
  const inputBg = isLight ? '#f9fafb' : 'rgba(255,255,255,0.05)';
  const inputText = isLight ? '#111827' : '#ffffff';
  const footerBg = isLight ? '#f9fafb' : 'rgba(0,0,0,0.4)';

  const isLeft = config.position === 'bottom-left';
  const posCss = isLeft ? 'left: 24px;' : 'right: 24px;';

  const shapeRadius =
    config.launcherShape === 'rounded' ? '16px' : '9999px';
  const shapeSize =
    config.launcherShape === 'pill'
      ? 'padding: 0 18px; height: 48px; font-size: 15px; gap: 8px;'
      : 'width: 56px; height: 56px; font-size: 24px;';
  const closedBtnHtml =
    config.launcherShape === 'pill'
      ? `<span>${escapeHtml(config.launcherIcon)}</span><span>Chat</span>`
      : `${escapeHtml(config.launcherIcon)}`;

  const container = document.createElement('div');
  container.id = 'yourbot-widget-container';
  container.style.cssText = `position: fixed; bottom: 24px; ${posCss} z-index: 999999; font-family: system-ui, sans-serif;`;

  container.innerHTML = `
    <div id="yb-chat-window" style="display: none; width: 380px; max-width: calc(100vw - 32px); height: 520px; max-height: 80vh; background: ${bgWin}; border: 1px solid ${borderCol}; border-radius: 24px; box-shadow: 0 20px 40px rgba(0,0,0,0.35); flex-direction: column; overflow: hidden; margin-bottom: 16px;">
      <div style="padding: 16px 20px; background: ${config.primaryColor}; color: white; display: flex; align-items: center; justify-content: space-between;">
        <span style="font-weight: 600; font-size: 14px; display: flex; align-items: center; gap: 8px;">
          ${escapeHtml(config.launcherIcon)} ${escapeHtml(config.botName)}
        </span>
        <button id="yb-close-btn" style="background: none; border: none; color: white; cursor: pointer; font-size: 16px; opacity: 0.85; padding: 4px;">✕</button>
      </div>
      <div id="yb-messages" style="flex: 1; padding: 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; font-size: 13px;">
        <div style="align-self: flex-start; background: ${botBubbleBg}; color: ${botBubbleText}; padding: 10px 14px; border-radius: 16px; border-bottom-left-radius: 4px; max-width: 85%; line-height: 1.4;">
          ${escapeHtml(config.welcomeMessage)}
        </div>
      </div>
      <form id="yb-form" style="padding: 12px; background: ${footerBg}; border-top: 1px solid ${borderCol}; display: flex; gap: 8px;">
        <input id="yb-input" type="text" placeholder="Type a message..." style="flex: 1; background: ${inputBg}; border: 1px solid ${borderCol}; border-radius: 12px; padding: 10px 14px; color: ${inputText}; font-size: 13px; outline: none;" />
        <button type="submit" style="background: ${config.primaryColor}; border: none; color: white; padding: 0 16px; border-radius: 12px; font-weight: 600; font-size: 13px; cursor: pointer;">Send</button>
      </form>
    </div>
    <button id="yb-toggle-btn" style="${shapeSize} border-radius: ${shapeRadius}; background: ${config.primaryColor}; border: none; color: white; font-weight: 600; cursor: pointer; box-shadow: 0 10px 25px rgba(0,0,0,0.35); display: flex; align-items: center; justify-content: center; ${isLeft ? 'margin-right: auto;' : 'margin-left: auto;'}">
      ${closedBtnHtml}
    </button>
  `;

  document.body.appendChild(container);

  const chatWindow = document.getElementById('yb-chat-window');
  const toggleBtn = document.getElementById('yb-toggle-btn');
  const closeBtn = document.getElementById('yb-close-btn');
  const form = document.getElementById('yb-form');
  const input = document.getElementById('yb-input');
  const messagesContainer = document.getElementById('yb-messages');

  let isOpen = false;
  let history = [{ role: 'assistant', content: config.welcomeMessage }];

  function toggleChat() {
    isOpen = !isOpen;
    chatWindow.style.display = isOpen ? 'flex' : 'none';
    toggleBtn.innerHTML = isOpen ? '✕' : closedBtnHtml;
  }

  toggleBtn.onclick = toggleChat;
  closeBtn.onclick = toggleChat;

  form.onsubmit = async function (e) {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    input.value = '';
    history.push({ role: 'user', content: text });

    messagesContainer.innerHTML += `
      <div style="align-self: flex-end; background: ${config.primaryColor}; color: white; padding: 10px 14px; border-radius: 16px; border-bottom-right-radius: 4px; max-width: 85%; line-height: 1.4;">
        ${escapeHtml(text)}
      </div>
    `;
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    const loadingId = 'yb-loading-' + Date.now();
    messagesContainer.innerHTML += `
      <div id="${loadingId}" style="align-self: flex-start; color: ${isLight ? '#6b7280' : 'rgba(255,255,255,0.4)'}; font-size: 12px; padding: 4px 8px;">
        Typing...
      </div>
    `;
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    try {
      const res = await fetch(`${origin}/api/relay/${botId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: history }),
      });
      const data = await res.json();

      document.getElementById(loadingId)?.remove();

      const reply = data.reply || data.error || 'Sorry, failed to get a response.';
      history.push({ role: 'assistant', content: reply });

      messagesContainer.innerHTML += `
        <div style="align-self: flex-start; background: ${botBubbleBg}; color: ${botBubbleText}; padding: 10px 14px; border-radius: 16px; border-bottom-left-radius: 4px; max-width: 85%; line-height: 1.4;">
          ${escapeHtml(reply)}
        </div>
      `;
    } catch (err) {
      document.getElementById(loadingId)?.remove();
      messagesContainer.innerHTML += `
        <div style="align-self: flex-start; background: rgba(239,68,68,0.2); color: #ef4444; padding: 10px 14px; border-radius: 16px; max-width: 85%;">
          Connection error.
        </div>
      `;
    }
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  };

  function escapeHtml(text) {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
    return String(text).replace(/[&<>"']/g, function (m) { return map[m]; });
  }
})();