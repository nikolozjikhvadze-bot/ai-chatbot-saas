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
  } catch (e) {}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = String(text);
    return div.innerHTML.replace(/"/g, String.fromCharCode(38) + 'quot;');
  }

  const isLight = config.theme === 'light';
  const bgWin = isLight ? '#ffffff' : '#0b0b12';
  const borderCol = isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.12)';
  const botBubbleBg = isLight ? '#f3f4f6' : 'rgba(255,255,255,0.08)';
  const botBubbleText = isLight ? '#111827' : '#f3f4f6';
  const inputBg = isLight ? '#f9fafb' : 'rgba(255,255,255,0.06)';
  const inputText = isLight ? '#111827' : '#ffffff';
  const footerBg = isLight ? '#ffffff' : '#0f0f18';
  const mutedText = isLight ? '#6b7280' : 'rgba(255,255,255,0.45)';

  const isLeft = config.position === 'bottom-left';
  const posCss = isLeft ? 'left: 24px;' : 'right: 24px;';
  const shapeRadius = config.launcherShape === 'rounded' ? '18px' : '9999px';
  const shapeSize =
    config.launcherShape === 'pill'
      ? 'padding: 0 20px; height: 50px; font-size: 15px; gap: 8px;'
      : 'width: 58px; height: 58px; font-size: 24px;';
  const closedBtnHtml =
    config.launcherShape === 'pill'
      ? `<span>${escapeHtml(config.launcherIcon)}</span><span>Chat</span>`
      : `${escapeHtml(config.launcherIcon)}`;

  const style = document.createElement('style');
  style.textContent = `
    @keyframes ybSlideUp { from { opacity: 0; transform: translateY(14px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
    @keyframes ybDot { 0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; } 40% { transform: scale(1); opacity: 1; } }
    #yb-chat-window.yb-open { display: flex !important; animation: ybSlideUp 0.24s cubic-bezier(0.16, 1, 0.3, 1); }
    #yb-toggle-btn:hover { transform: translateY(-2px) scale(1.04); }
    .yb-dot { width: 6px; height: 6px; border-radius: 50%; background: ${mutedText}; display: inline-block; animation: ybDot 1.2s infinite ease-in-out; }
    .yb-dot:nth-child(2) { animation-delay: 0.2s; }
    .yb-dot:nth-child(3) { animation-delay: 0.4s; }
  `;
  document.head.appendChild(style);

  const container = document.createElement('div');
  container.id = 'yourbot-widget-container';
  container.style.cssText = `position: fixed; bottom: 24px; ${posCss} z-index: 999999; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;`;

  container.innerHTML = `
    <div id="yb-chat-window" style="display: none; width: 380px; max-width: calc(100vw - 32px); height: 540px; max-height: 80vh; background: ${bgWin}; border: 1px solid ${borderCol}; border-radius: 22px; box-shadow: 0 24px 60px rgba(0,0,0,0.28); flex-direction: column; overflow: hidden; margin-bottom: 14px;">
      <div style="padding: 16px 18px; background: linear-gradient(135deg, ${config.primaryColor}, ${config.primaryColor}dd); color: white; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 4px 16px rgba(0,0,0,0.12);">
        <div style="display: flex; align-items: center; gap: 10px;">
          <div style="width: 36px; height: 36px; border-radius: 12px; background: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; font-size: 18px;">
            ${escapeHtml(config.launcherIcon)}
          </div>
          <div>
            <div style="font-weight: 700; font-size: 14px; line-height: 1.2;">${escapeHtml(config.botName)}</div>
            <div style="font-size: 11px; opacity: 0.9; display: flex; align-items: center; gap: 5px; margin-top: 2px;">
              <span style="width: 7px; height: 7px; border-radius: 50%; background: #4ade80; display: inline-block;"></span> Online • Replies instantly
            </div>
          </div>
        </div>
        <button id="yb-close-btn" style="background: rgba(255,255,255,0.15); border: none; color: white; cursor: pointer; font-size: 14px; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center;">✕</button>
      </div>

      <div id="yb-messages" style="flex: 1; padding: 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; font-size: 13.5px;">
        <div style="align-self: flex-start; background: ${botBubbleBg}; color: ${botBubbleText}; padding: 11px 15px; border-radius: 18px; border-bottom-left-radius: 4px; max-width: 85%; line-height: 1.45;">
          ${escapeHtml(config.welcomeMessage)}
        </div>
      </div>

      <div style="background: ${footerBg}; border-top: 1px solid ${borderCol}; padding: 10px 12px 8px;">
        <form id="yb-form" style="display: flex; gap: 8px; align-items: center;">
          <input id="yb-input" type="text" placeholder="Ask anything..." style="flex: 1; background: ${inputBg}; border: 1px solid ${borderCol}; border-radius: 14px; padding: 11px 14px; color: ${inputText}; font-size: 13.5px; outline: none;" />
          <button type="submit" style="background: ${config.primaryColor}; border: none; color: white; width: 40px; height: 40px; border-radius: 14px; font-weight: 700; font-size: 16px; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">↑</button>
        </form>
        <div style="text-align: center; margin-top: 6px; font-size: 10.5px; color: ${mutedText};">
          Powered by <a href="https://yourbot.site" target="_blank" style="color: ${config.primaryColor}; font-weight: 600; text-decoration: none;">YourBot.site</a>
        </div>
      </div>
    </div>

    <button id="yb-toggle-btn" style="${shapeSize} border-radius: ${shapeRadius}; background: ${config.primaryColor}; border: none; color: white; font-weight: 600; cursor: pointer; box-shadow: 0 12px 28px rgba(0,0,0,0.32); display: flex; align-items: center; justify-content: center; transition: transform 0.2s ease; ${isLeft ? 'margin-right: auto;' : 'margin-left: auto;'}">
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
    if (isOpen) {
      chatWindow.classList.add('yb-open');
      setTimeout(() => input.focus(), 50);
    } else {
      chatWindow.classList.remove('yb-open');
    }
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
      <div style="align-self: flex-end; background: ${config.primaryColor}; color: white; padding: 11px 15px; border-radius: 18px; border-bottom-right-radius: 4px; max-width: 85%; line-height: 1.45;">
        ${escapeHtml(text)}
      </div>
    `;
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    const loadingId = 'yb-loading-' + Date.now();
    messagesContainer.innerHTML += `
      <div id="${loadingId}" style="align-self: flex-start; background: ${botBubbleBg}; padding: 12px 16px; border-radius: 18px; border-bottom-left-radius: 4px; display: flex; gap: 5px; align-items: center;">
        <span class="yb-dot"></span><span class="yb-dot"></span><span class="yb-dot"></span>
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
        <div style="align-self: flex-start; background: ${botBubbleBg}; color: ${botBubbleText}; padding: 11px 15px; border-radius: 18px; border-bottom-left-radius: 4px; max-width: 85%; line-height: 1.45;">
          ${escapeHtml(reply)}
        </div>
      `;
    } catch (err) {
      document.getElementById(loadingId)?.remove();
      messagesContainer.innerHTML += `
        <div style="align-self: flex-start; background: rgba(239,68,68,0.15); color: #ef4444; padding: 10px 14px; border-radius: 16px; max-width: 85%;">
          Connection error. Please try again.
        </div>
      `;
    }
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  };
})();