(function () {
  if (window.__yourbotLoaded) return;
  window.__yourbotLoaded = true;

  var script = document.currentScript || (function () {
    var scripts = document.getElementsByTagName('script');
    return scripts[scripts.length - 1];
  })();

  var botId = script && (script.getAttribute('data-bot-id') || new URL(script.src).searchParams.get('botId'));
  if (!botId) {
    console.warn('[YourBot] Missing data-bot-id attribute.');
    return;
  }

  var origin = script && script.src ? new URL(script.src).origin : 'https://yourbot.site';

  var config = {
    title: 'AI Assistant',
    widget_color: '#7c3aed',
    welcome_message: 'Hi! How can I help you today?',
  };

  var isOpen = false;
  var messages = [];

  fetch(origin + '/api/widget/' + encodeURIComponent(botId))
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (data) {
      if (data) {
        if (data.title) config.title = data.title;
        if (data.widget_color) config.widget_color = data.widget_color;
        if (data.welcome_message) config.welcome_message = data.welcome_message;
      }
      initWidget();
    })
    .catch(function () {
      initWidget();
    });

  function initWidget() {
    messages = [{ role: 'assistant', content: config.welcome_message }];

    var root = document.createElement('div');
    root.id = 'yourbot-widget-root';
    root.style.position = 'fixed';
    root.style.bottom = '20px';
    root.style.right = '20px';
    root.style.zIndex = '2147483000';
    root.style.fontFamily = 'Inter, system-ui, -apple-system, sans-serif';

    // Floating Launcher Button
    var btn = document.createElement('button');
    btn.setAttribute('aria-label', 'Open Chat');
    btn.style.width = '56px';
    btn.style.height = '56px';
    btn.style.borderRadius = '9999px';
    btn.style.border = 'none';
    btn.style.cursor = 'pointer';
    btn.style.background = config.widget_color;
    btn.style.color = '#ffffff';
    btn.style.boxShadow = '0 10px 25px rgba(0,0,0,0.28)';
    btn.style.display = 'flex';
    btn.style.alignItems = 'center';
    btn.style.justifyContent = 'center';
    btn.style.transition = 'transform 0.2s ease';
    btn.innerHTML =
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>';

    btn.onmouseenter = function () { btn.style.transform = 'scale(1.06)'; };
    btn.onmouseleave = function () { btn.style.transform = 'scale(1)'; };

    // Chat Window
    var box = document.createElement('div');
    box.style.display = 'none';
    box.style.position = 'fixed';
    box.style.bottom = '88px';
    box.style.right = '20px';
    box.style.width = '360px';
    box.style.maxWidth = 'calc(100vw - 32px)';
    box.style.height = '500px';
    box.style.maxHeight = 'calc(100vh - 120px)';
    box.style.background = '#0f0f17';
    box.style.color = '#ffffff';
    box.style.borderRadius = '18px';
    box.style.border = '1px solid rgba(255,255,255,0.12)';
    box.style.boxShadow = '0 20px 50px rgba(0,0,0,0.45)';
    box.style.flexDirection = 'column';
    box.style.overflow = 'hidden';

    // Header
    var header = document.createElement('div');
    header.style.background = config.widget_color;
    header.style.padding = '14px 16px';
    header.style.display = 'flex';
    header.style.alignItems = 'center';
    header.style.justifyContent = 'space-between';
    header.innerHTML =
      '<div style="display:flex;align-items:center;gap:8px;">' +
      '<span style="width:8px;height:8px;border-radius:9999px;background:#6ee7b7;display:inline-block;"></span>' +
      '<span style="font-weight:600;font-size:14px;">' + escapeHtml(config.title) + '</span>' +
      '</div>';

    var closeBtn = document.createElement('button');
    closeBtn.innerHTML = '×';
    closeBtn.style.background = 'transparent';
    closeBtn.style.border = 'none';
    closeBtn.style.color = '#ffffff';
    closeBtn.style.fontSize = '20px';
    closeBtn.style.cursor = 'pointer';
    closeBtn.style.lineHeight = '1';
    header.appendChild(closeBtn);

    // Messages Container
    var msgList = document.createElement('div');
    msgList.style.flex = '1';
    msgList.style.overflowY = 'auto';
    msgList.style.padding = '14px';
    msgList.style.display = 'flex';
    msgList.style.flexDirection = 'column';
    msgList.style.gap = '10px';

    // Input Form
    var form = document.createElement('form');
    form.style.display = 'flex';
    form.style.gap = '8px';
    form.style.padding = '12px';
    form.style.borderTop = '1px solid rgba(255,255,255,0.1)';
    form.style.background = '#0a0a10';

    var input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Ask a question...';
    input.style.flex = '1';
    input.style.background = 'rgba(255,255,255,0.06)';
    input.style.border = '1px solid rgba(255,255,255,0.12)';
    input.style.borderRadius = '10px';
    input.style.padding = '9px 12px';
    input.style.color = '#ffffff';
    input.style.fontSize = '13px';
    input.style.outline = 'none';

    var sendBtn = document.createElement('button');
    sendBtn.type = 'submit';
    sendBtn.textContent = 'Send';
    sendBtn.style.background = config.widget_color;
    sendBtn.style.color = '#ffffff';
    sendBtn.style.border = 'none';
    sendBtn.style.borderRadius = '10px';
    sendBtn.style.padding = '0 14px';
    sendBtn.style.fontSize = '13px';
    sendBtn.style.fontWeight = '600';
    sendBtn.style.cursor = 'pointer';

    form.appendChild(input);
    form.appendChild(sendBtn);

    box.appendChild(header);
    box.appendChild(msgList);
    box.appendChild(form);
    root.appendChild(box);
    root.appendChild(btn);
    document.body.appendChild(root);

    function renderMessages() {
      msgList.innerHTML = '';
      messages.forEach(function (m) {
        var bubble = document.createElement('div');
        bubble.style.maxWidth = '82%';
        bubble.style.padding = '9px 12px';
        bubble.style.borderRadius = '14px';
        bubble.style.fontSize = '13px';
        bubble.style.lineHeight = '1.45';
        bubble.style.whiteSpace = 'pre-wrap';
        if (m.role === 'user') {
          bubble.style.alignSelf = 'flex-end';
          bubble.style.background = config.widget_color;
          bubble.style.color = '#ffffff';
          bubble.style.borderBottomRightRadius = '4px';
        } else {
          bubble.style.alignSelf = 'flex-start';
          bubble.style.background = 'rgba(255,255,255,0.09)';
          bubble.style.color = '#f3f4f6';
          bubble.style.borderBottomLeftRadius = '4px';
        }
        bubble.textContent = m.content;
        msgList.appendChild(bubble);
      });
      msgList.scrollTop = msgList.scrollHeight;
    }

    renderMessages();

    function toggle() {
      isOpen = !isOpen;
      box.style.display = isOpen ? 'flex' : 'none';
    }

    btn.onclick = toggle;
    closeBtn.onclick = toggle;

    form.onsubmit = function (e) {
      e.preventDefault();
      var text = input.value.trim();
      if (!text) return;
      input.value = '';
      var historySnapshot = messages.slice(-6);
      messages.push({ role: 'user', content: text });
      renderMessages();

      fetch(origin + '/api/relay/' + encodeURIComponent(botId), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: historySnapshot }),
      })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          var reply = data.reply || data.error || 'Sorry, I could not process that.';
          messages.push({ role: 'assistant', content: reply });
          renderMessages();
        })
        .catch(function () {
          messages.push({ role: 'assistant', content: 'Connection error. Please try again.' });
          renderMessages();
        });
    };
  }

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = String(str);
    return div.innerHTML;
  }
})();