(async function () {
  const script = document.currentScript;
  if (!script) return;
  const botId = script.getAttribute('data-bot-id');
  if (!botId) return;

  const origin = new URL(script.src).origin;
  const visitorKey = 'yb_vid_' + botId;
  let visitorId = localStorage.getItem(visitorKey);
  if (!visitorId) {
    visitorId = 'v_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem(visitorKey, visitorId);
  }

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
  const mutedText = isLight ? '#6b7280' : 'rgba(255,255,255,0.5)';

  const isLeft = config.position === 'bottom-left';
  const sideCss = isLeft ? 'left: 20px;' : 'right: 20px;';

  const shapeRadius =
    config.launcherShape === 'pill'
      ? '9999px'
      : config.launcherShape === 'rounded'
        ? '16px'
        : '50%';
  const btnPadding = config.launcherShape === 'pill' ? '0 20px' : '0';
  const btnWidth = config.launcherShape === 'pill' ? 'auto' : '58px';

  const style = document.createElement('style');
  style.textContent = `
    @keyframes yb-pop { from { opacity: 0; transform: translateY(12px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
    @keyframes yb-dot { 0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; } 40% { transform: scale(1); opacity: 1; } }
    #yb-window { animation: yb-pop 0.22s ease-out; }
    .yb-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: currentColor; margin: 0 2px; animation: yb-dot 1.2s infinite ease-in-out; }
    .yb-dot:nth-child(2) { animation-delay: 0.2s; }
    .yb-dot:nth-child(3) { animation-delay: 0.4s; }
    #yb-messages::-webkit-scrollbar { width: 5px; }
    #yb-messages::-webkit-scrollbar-thumb { background: rgba(156,163,175,0.3); border-radius: 99px; }
  `;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.id = 'yourbot-widget-root';
  root.style.cssText = `position: fixed; bottom: 20px; ${sideCss} z-index: 2147483647; font-family: system-ui, -apple-system, sans-serif;`;

  const launcherContent =
    config.launcherShape === 'pill'
      ? `<span style="font-size:20px;line-height:1;">${escapeHtml(config.launcherIcon)}</span><span style="font-size:14px;font-weight:600;margin-left:8px;">Chat</span>`
      : `<span style="font-size:24px;line-height:1;">${escapeHtml(config.launcherIcon)}</span>`;

  root.innerHTML = `
    <div id="yb-window" style="display:none; width:360px; max-width:calc(100vw - 32px); height:520px; max-height:calc(100vh - 100px); background:${bgWin}; border:1px solid ${borderCol}; border-radius:20px; box-shadow:0 24px 60px rgba(0,0,0,0.4); flex-direction:column; overflow:hidden; margin-bottom:14px;">
      <div style="background:${config.primaryColor}; padding:14px 16px; display:flex; align-items:center; justify-content:space-between; color:#fff;">
        <div style="display:flex; align-items:center; gap:10px; min-width:0;">
          <div style="width:36px; height:36px; border-radius:12px; background:rgba(255,255,255,0.2); display:flex; align-items:center; justify-content:center; font-size:18px; flex-shrink:0;">
            ${escapeHtml(config.launcherIcon)}
          </div>
          <div style="min-width:0;">
            <div style="font-weight:700; font-size:14px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(config.botName)}</div>
            <div style="font-size:11px; opacity:0.88; display:flex; align-items:center; gap:5px; margin-top:2px;">
              <span style="width:7px; height:7px; border-radius:50%; background:#4ade80; display:inline-block;"></span>
              Online • Replies instantly
            </div>
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:6px;">
          <button id="yb-lead-toggle" title="Leave Contact" style="background:rgba(255,255,255,0.18); border:none; color:#fff; height:28px; padding:0 9px; border-radius:99px; cursor:pointer; font-size:11px; font-weight:600;">📞 Contact</button>
          <button id="yb-close" style="background:rgba(255,255,255,0.18); border:none; color:#fff; width:28px; height:28px; border-radius:50%; cursor:pointer; font-size:16px; display:flex; align-items:center; justify-content:center;">✕</button>
        </div>
      </div>

      <div id="yb-lead-panel" style="display:none; padding:14px; background:${footerBg}; border-bottom:1px solid ${borderCol}; flex-direction:column; gap:8px;">
        <div style="font-size:12px; font-weight:700; color:${inputText};">Request a callback or reply</div>
        <input id="yb-lead-name" type="text" placeholder="Your Name *" style="padding:8px 10px; border-radius:10px; border:1px solid ${borderCol}; background:${inputBg}; color:${inputText}; font-size:12px; outline:none;" />
        <input id="yb-lead-contact" type="text" placeholder="Phone or Email *" style="padding:8px 10px; border-radius:10px; border:1px solid ${borderCol}; background:${inputBg}; color:${inputText}; font-size:12px; outline:none;" />
        <input id="yb-lead-note" type="text" placeholder="Short note (optional)" style="padding:8px 10px; border-radius:10px; border:1px solid ${borderCol}; background:${inputBg}; color:${inputText}; font-size:12px; outline:none;" />
        <div style="display:flex; gap:6px; align-items:center;">
          <button id="yb-lead-submit" style="flex:1; background:${config.primaryColor}; color:#fff; border:none; border-radius:10px; padding:8px; font-size:12px; font-weight:600; cursor:pointer;">Send Contact</button>
          <button id="yb-lead-cancel" style="background:transparent; color:${mutedText}; border:1px solid ${borderCol}; border-radius:10px; padding:8px 10px; font-size:12px; cursor:pointer;">Back</button>
        </div>
        <div id="yb-lead-status" style="font-size:11px; color:${mutedText}; display:none;"></div>
      </div>

      <div id="yb-messages" style="flex:1; padding:16px; overflow-y:auto; display:flex; flex-direction:column; gap:10px; font-size:13.5px; line-height:1.45;">
        <div style="align-self:flex-start; max-width:82%; background:${botBubbleBg}; color:${botBubbleText}; padding:10px 14px; border-radius:16px; border-bottom-left-radius:4px;">
          ${escapeHtml(config.welcomeMessage)}
        </div>
      </div>

      <div style="padding:10px 12px 6px; border-top:1px solid ${borderCol}; background:${footerBg};">
        <div style="display:flex; gap:8px; align-items:center;">
          <input id="yb-input" type="text" placeholder="Ask anything..." style="flex:1; background:${inputBg}; border:1px solid ${borderCol}; border-radius:99px; padding:10px 14px; color:${inputText}; font-size:13px; outline:none;" />
          <button id="yb-send" style="background:${config.primaryColor}; border:none; color:#fff; width:38px; height:38px; border-radius:50%; cursor:pointer; font-size:16px; display:flex; align-items:center; justify-content:center; flex-shrink:0;">↑</button>
        </div>
        <div style="text-align:center; padding:6px 0 2px; font-size:10.5px; color:${mutedText};">
          Powered by <a href="https://yourbot.site" target="_blank" rel="noopener noreferrer" style="color:${config.primaryColor}; text-decoration:none; font-weight:600;">YourBot.site</a>
        </div>
      </div>
    </div>

    <button id="yb-launcher" style="height:58px; min-width:58px; width:${btnWidth}; padding:${btnPadding}; border-radius:${shapeRadius}; background:${config.primaryColor}; border:none; color:#fff; cursor:pointer; box-shadow:0 10px 28px rgba(0,0,0,0.32); display:flex; align-items:center; justify-content:center; margin-left:auto; transition:transform 0.18s ease;">
      ${launcherContent}
    </button>
  `;

  document.body.appendChild(root);

  const win = document.getElementById('yb-window');
  const launcher = document.getElementById('yb-launcher');
  const closeBtn = document.getElementById('yb-close');
  const input = document.getElementById('yb-input');
  const sendBtn = document.getElementById('yb-send');
  const msgs = document.getElementById('yb-messages');

  const leadToggle = document.getElementById('yb-lead-toggle');
  const leadPanel = document.getElementById('yb-lead-panel');
  const leadCancel = document.getElementById('yb-lead-cancel');
  const leadSubmit = document.getElementById('yb-lead-submit');
  const leadName = document.getElementById('yb-lead-name');
  const leadContact = document.getElementById('yb-lead-contact');
  const leadNote = document.getElementById('yb-lead-note');
  const leadStatus = document.getElementById('yb-lead-status');

  const history = [];

  function toggleChat(open) {
    const show = typeof open === 'boolean' ? open : win.style.display === 'none';
    win.style.display = show ? 'flex' : 'none';
    launcher.innerHTML = show ? '<span style="font-size:20px;">✕</span>' : launcherContent;
    if (show) input.focus();
  }

  launcher.addEventListener('click', () => toggleChat());
  closeBtn.addEventListener('click', () => toggleChat(false));

  leadToggle.addEventListener('click', () => {
    const open = leadPanel.style.display === 'none';
    leadPanel.style.display = open ? 'flex' : 'none';
  });
  leadCancel.addEventListener('click', () => {
    leadPanel.style.display = 'none';
  });

  leadSubmit.addEventListener('click', async () => {
    const name = leadName.value.trim();
    const contact = leadContact.value.trim();
    const note = leadNote.value.trim();
    if (!name || !contact) {
      leadStatus.style.display = 'block';
      leadStatus.textContent = 'Please fill in your name and phone or email.';
      return;
    }

    leadSubmit.disabled = true;
    leadStatus.style.display = 'block';
    leadStatus.textContent = 'Sending...';

    try {
      const res = await fetch(`${origin}/api/lead/${botId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, contact, note, visitorId }),
      });
      if (!res.ok) throw new Error('Failed');
      leadStatus.textContent = 'Sent! We will reach out shortly.';
      leadName.value = '';
      leadContact.value = '';
      leadNote.value = '';
      setTimeout(() => {
        leadPanel.style.display = 'none';
        leadStatus.style.display = 'none';
      }, 1500);
    } catch {
      leadStatus.textContent = 'Could not send right now. Please try again.';
    } finally {
      leadSubmit.disabled = false;
    }
  });

  function appendBubble(text, role) {
    const div = document.createElement('div');
    div.style.cssText =
      role === 'user'
        ? `align-self:flex-end; max-width:82%; background:${config.primaryColor}; color:#fff; padding:10px 14px; border-radius:16px; border-bottom-right-radius:4px; word-break:break-word;`
        : `align-self:flex-start; max-width:82%; background:${botBubbleBg}; color:${botBubbleText}; padding:10px 14px; border-radius:16px; border-bottom-left-radius:4px; word-break:break-word;`;
    div.textContent = text;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
    return div;
  }

  async function sendMessage() {
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    appendBubble(text, 'user');

    const typing = document.createElement('div');
    typing.style.cssText = `align-self:flex-start; background:${botBubbleBg}; color:${botBubbleText}; padding:10px 14px; border-radius:16px; border-bottom-left-radius:4px;`;
    typing.innerHTML = '<span class="yb-dot"></span><span class="yb-dot"></span><span class="yb-dot"></span>';
    msgs.appendChild(typing);
    msgs.scrollTop = msgs.scrollHeight;

    try {
      const res = await fetch(`${origin}/api/relay/${botId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: history.slice(-10), visitorId }),
      });
      const data = await res.json();
      typing.remove();
      const reply = data.reply || data.error || 'Sorry, something went wrong.';
      appendBubble(reply, 'assistant');
      history.push({ role: 'user', content: text }, { role: 'assistant', content: reply });
    } catch {
      typing.remove();
      appendBubble('Connection error. Please try again.', 'assistant');
    }
  }

  sendBtn.addEventListener('click', sendMessage);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
  });
})();