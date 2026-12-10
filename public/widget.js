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
    quick_replies: ['Pricing & Plans?', 'How fast is setup?', 'Book a demo / Contact'],
    proactive_text: 'Got a question? Ask AI ✨',
  };

  var isOpen = false;
  var isTyping = false;
  var hasInteracted = false;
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
    var initial = (config.title || 'Y').trim().charAt(0).toUpperCase();

    var styleEl = document.createElement('style');
    styleEl.textContent =
      '@keyframes ybBounce{0%,80%,100%{transform:translateY(0);opacity:.45}40%{transform:translateY(-4px);opacity:1}}' +
      '@keyframes ybPulse{0%{transform:scale(1);opacity:.45}70%,100%{transform:scale(1.45);opacity:0}}' +
      '#yourbot-widget-root *{box-sizing:border-box;font-family:Inter,system-ui,-apple-system,sans-serif;}';
    document.head.appendChild(styleEl);

    var root = document.createElement('div');
    root.id = 'yourbot-widget-root';
    root.style.position = 'fixed';
    root.style.bottom = '20px';
    root.style.right = '20px';
    root.style.zIndex = '2147483000';

    // Proactive Pop-up Bubble (Dark Glassmorphic)
    var teaser = document.createElement('div');
    teaser.style.display = 'none';
    teaser.style.position = 'fixed';
    teaser.style.bottom = '88px';
    teaser.style.right = '20px';
    teaser.style.maxWidth = '245px';
    teaser.style.background = 'rgba(18, 16, 28, 0.96)';
    teaser.style.backdropFilter = 'blur(14px)';
    teaser.style.color = '#ffffff';
    teaser.style.border = '1px solid rgba(255,255,255,0.16)';
    teaser.style.padding = '10px 32px 10px 14px';
    teaser.style.borderRadius = '16px';
    teaser.style.borderBottomRightRadius = '4px';
    teaser.style.fontSize = '12.5px';
    teaser.style.fontWeight = '500';
    teaser.style.boxShadow = '0 14px 36px rgba(0,0,0,0.42)';
    teaser.style.cursor = 'pointer';
    teaser.textContent = config.proactive_text;

    var teaserClose = document.createElement('button');
    teaserClose.innerHTML = '×';
    teaserClose.style.position = 'absolute';
    teaserClose.style.top = '6px';
    teaserClose.style.right = '8px';
    teaserClose.style.background = 'transparent';
    teaserClose.style.border = 'none';
    teaserClose.style.color = 'rgba(255,255,255,0.55)';
    teaserClose.style.fontSize = '16px';
    teaserClose.style.lineHeight = '1';
    teaserClose.style.cursor = 'pointer';
    teaserClose.onclick = function (e) {
      e.stopPropagation();
      teaser.style.display = 'none';
      hasInteracted = true;
    };
    teaser.appendChild(teaserClose);
    teaser.onclick = function () {
      teaser.style.display = 'none';
      if (!isOpen) toggle();
    };

    // Launcher Wrapper + Ping Ring
    var launcherWrap = document.createElement('div');
    launcherWrap.style.position = 'relative';
    launcherWrap.style.width = '56px';
    launcherWrap.style.height = '56px';

    var pingRing = document.createElement('span');
    pingRing.style.position = 'absolute';
    pingRing.style.inset = '0';
    pingRing.style.borderRadius = '9999px';
    pingRing.style.background = config.widget_color;
    pingRing.style.animation = 'ybPulse 2.2s cubic-bezier(0,0,0.2,1) infinite';
    pingRing.style.pointerEvents = 'none';

    var btn = document.createElement('button');
    btn.setAttribute('aria-label', 'Open Chat');
    btn.style.position = 'relative';
    btn.style.width = '56px';
    btn.style.height = '56px';
    btn.style.borderRadius = '9999px';
    btn.style.border = '1px solid rgba(255,255,255,0.28)';
    btn.style.cursor = 'pointer';
    btn.style.background = config.widget_color;
    btn.style.color = '#ffffff';
    btn.style.boxShadow = '0 0 28px ' + config.widget_color + '99';
    btn.style.display = 'flex';
    btn.style.alignItems = 'center';
    btn.style.justifyContent = 'center';
    btn.style.transition = 'transform 0.2s ease';
    btn.innerHTML =
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>';

    btn.onmouseenter = function () { btn.style.transform = 'scale(1.07)'; };
    btn.onmouseleave = function () { btn.style.transform = 'scale(1)'; };

    launcherWrap.appendChild(pingRing);
    launcherWrap.appendChild(btn);

    // Premium Chat Window
    var box = document.createElement('div');
    box.style.display = 'none';
    box.style.position = 'fixed';
    box.style.bottom = '88px';
    box.style.right = '20px';
    box.style.width = '375px';
    box.style.maxWidth = 'calc(100vw - 32px)';
    box.style.height = '520px';
    box.style.maxHeight = 'calc(100vh - 115px)';
    box.style.background = 'rgba(11, 10, 18, 0.96)';
    box.style.backdropFilter = 'blur(22px)';
    box.style.color = '#ffffff';
    box.style.borderRadius = '22px';
    box.style.border = '1px solid rgba(255,255,255,0.14)';
    box.style.boxShadow = '0 25px 60px rgba(0,0,0,0.65)';
    box.style.flexDirection = 'column';
    box.style.overflow = 'hidden';

    // Header
    var header = document.createElement('div');
    header.style.background = 'linear-gradient(135deg, ' + config.widget_color + '30, rgba(11,10,18,0.92))';
    header.style.borderBottom = '1px solid rgba(255,255,255,0.1)';
    header.style.padding = '14px 16px';
    header.style.display = 'flex';
    header.style.alignItems = 'center';
    header.style.justifyContent = 'space-between';
    header.innerHTML =
      '<div style="display:flex;align-items:center;gap:11px;">' +
        '<div style="position:relative;width:36px;height:36px;border-radius:11px;background:' + config.widget_color + ';display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;color:#fff;box-shadow:0 6px 16px ' + config.widget_color + '55;border:1px solid rgba(255,255,255,0.22);">' +
          escapeHtml(initial) +
          '<span style="position:absolute;bottom:-2px;right:-2px;width:10px;height:10px;border-radius:9999px;background:#34d399;border:2px solid #0b0a12;"></span>' +
        '</div>' +
        '<div>' +
          '<div style="font-weight:600;font-size:14px;line-height:1.2;color:#fff;">' + escapeHtml(config.title) + '</div>' +
          '<div style="font-size:11px;color:#6ee7b7;margin-top:2px;">24/7 AI Assistant • Online</div>' +
        '</div>' +
      '</div>';

    var closeBtn = document.createElement('button');
    closeBtn.innerHTML = '×';
    closeBtn.style.width = '30px';
    closeBtn.style.height = '30px';
    closeBtn.style.borderRadius = '9999px';
    closeBtn.style.background = 'rgba(255,255,255,0.06)';
    closeBtn.style.border = 'none';
    closeBtn.style.color = 'rgba(255,255,255,0.7)';
    closeBtn.style.fontSize = '18px';
    closeBtn.style.cursor = 'pointer';
    closeBtn.style.display = 'flex';
    closeBtn.style.alignItems = 'center';
    closeBtn.style.justifyContent = 'center';
    header.appendChild(closeBtn);

    // Messages Container
    var msgList = document.createElement('div');
    msgList.style.flex = '1';
    msgList.style.overflowY = 'auto';
    msgList.style.padding = '16px';
    msgList.style.display = 'flex';
    msgList.style.flexDirection = 'column';
    msgList.style.gap = '10px';

    // Quick Replies Bar
    var quickBar = document.createElement('div');
    quickBar.style.display = 'flex';
    quickBar.style.flexWrap = 'wrap';
    quickBar.style.gap = '6px';
    quickBar.style.padding = '0 16px 10px 16px';

    config.quick_replies.forEach(function (label) {
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.textContent = label;
      chip.style.background = 'rgba(255,255,255,0.06)';
      chip.style.color = '#e5e7eb';
      chip.style.border = '1px solid rgba(255,255,255,0.14)';
      chip.style.borderRadius = '9999px';
      chip.style.padding = '6px 12px';
      chip.style.fontSize = '11px';
      chip.style.fontWeight = '500';
      chip.style.cursor = 'pointer';
      chip.onclick = function () {
        quickBar.style.display = 'none';
        sendMessage(label);
      };
      quickBar.appendChild(chip);
    });

    // Footer & Input Form
    var footerWrap = document.createElement('div');
    footerWrap.style.borderTop = '1px solid rgba(255,255,255,0.1)';
    footerWrap.style.background = 'rgba(0,0,0,0.35)';
    footerWrap.style.padding = '12px';

    var form = document.createElement('form');
    form.style.display = 'flex';
    form.style.gap = '8px';

    var input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Ask a question...';
    input.style.flex = '1';
    input.style.background = 'rgba(255,255,255,0.06)';
    input.style.border = '1px solid rgba(255,255,255,0.12)';
    input.style.borderRadius = '12px';
    input.style.padding = '10px 14px';
    input.style.color = '#ffffff';
    input.style.fontSize = '13px';
    input.style.outline = 'none';

    var sendBtn = document.createElement('button');
    sendBtn.type = 'submit';
    sendBtn.setAttribute('aria-label', 'Send');
    sendBtn.style.background = config.widget_color;
    sendBtn.style.color = '#ffffff';
    sendBtn.style.border = 'none';
    sendBtn.style.borderRadius = '12px';
    sendBtn.style.width = '42px';
    sendBtn.style.display = 'flex';
    sendBtn.style.alignItems = 'center';
    sendBtn.style.justifyContent = 'center';
    sendBtn.style.cursor = 'pointer';
    sendBtn.style.boxShadow = '0 4px 14px ' + config.widget_color + '55';
    sendBtn.innerHTML =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>';

    var powered = document.createElement('div');
    powered.style.textAlign = 'center';
    powered.style.marginTop = '8px';
    powered.style.fontSize = '10px';
    powered.style.color = 'rgba(255,255,255,0.4)';
    powered.innerHTML =
      'Powered by <a href="https://yourbot.site" target="_blank" rel="noopener noreferrer" style="color:#a78bfa;font-weight:600;text-decoration:none;">YourBot.site</a>';

    form.appendChild(input);
    form.appendChild(sendBtn);
    footerWrap.appendChild(form);
    footerWrap.appendChild(powered);

    box.appendChild(header);
    box.appendChild(msgList);
    box.appendChild(quickBar);
    box.appendChild(footerWrap);
    root.appendChild(teaser);
    root.appendChild(box);
    root.appendChild(launcherWrap);
    document.body.appendChild(root);

    function renderMessages() {
      msgList.innerHTML = '';
      messages.forEach(function (m) {
        var bubble = document.createElement('div');
        bubble.style.maxWidth = '84%';
        bubble.style.padding = '10px 14px';
        bubble.style.borderRadius = '16px';
        bubble.style.fontSize = '13px';
        bubble.style.lineHeight = '1.45';
        bubble.style.whiteSpace = 'pre-wrap';
        if (m.role === 'user') {
          bubble.style.alignSelf = 'flex-end';
          bubble.style.background = config.widget_color;
          bubble.style.color = '#ffffff';
          bubble.style.borderBottomRightRadius = '4px';
          bubble.style.boxShadow = '0 4px 14px ' + config.widget_color + '35';
        } else {
          bubble.style.alignSelf = 'flex-start';
          bubble.style.background = 'rgba(255,255,255,0.07)';
          bubble.style.border = '1px solid rgba(255,255,255,0.1)';
          bubble.style.color = '#f3f4f6';
          bubble.style.borderBottomLeftRadius = '4px';
        }
        bubble.textContent = m.content;
        msgList.appendChild(bubble);
      });

      if (isTyping) {
        var typingBubble = document.createElement('div');
        typingBubble.style.alignSelf = 'flex-start';
        typingBubble.style.background = 'rgba(255,255,255,0.07)';
        typingBubble.style.border = '1px solid rgba(255,255,255,0.1)';
        typingBubble.style.padding = '11px 14px';
        typingBubble.style.borderRadius = '16px';
        typingBubble.style.borderBottomLeftRadius = '4px';
        typingBubble.style.display = 'flex';
        typingBubble.style.gap = '4px';
        typingBubble.innerHTML =
          '<span style="width:6px;height:6px;border-radius:9999px;background:rgba(255,255,255,0.7);animation:ybBounce 1.2s infinite ease-in-out;"></span>' +
          '<span style="width:6px;height:6px;border-radius:9999px;background:rgba(255,255,255,0.7);animation:ybBounce 1.2s .15s infinite ease-in-out;"></span>' +
          '<span style="width:6px;height:6px;border-radius:9999px;background:rgba(255,255,255,0.7);animation:ybBounce 1.2s .3s infinite ease-in-out;"></span>';
        msgList.appendChild(typingBubble);
      }

      msgList.scrollTop = msgList.scrollHeight;
    }

    renderMessages();

    function toggle() {
      isOpen = !isOpen;
      hasInteracted = true;
      teaser.style.display = 'none';
      pingRing.style.display = isOpen ? 'none' : 'block';
      box.style.display = isOpen ? 'flex' : 'none';
    }

    btn.onclick = toggle;
    closeBtn.onclick = toggle;

    setTimeout(function () {
      if (!isOpen && !hasInteracted) {
        teaser.style.display = 'block';
      }
    }, 4500);

    function sendMessage(text) {
      var historySnapshot = messages.slice(-6);
      messages.push({ role: 'user', content: text });
      isTyping = true;
      renderMessages();

      fetch(origin + '/api/relay/' + encodeURIComponent(botId), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: historySnapshot }),
      })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          isTyping = false;
          var reply = data.reply || data.error || 'Sorry, I could not process that.';
          messages.push({ role: 'assistant', content: reply });
          renderMessages();
        })
        .catch(function () {
          isTyping = false;
          messages.push({ role: 'assistant', content: 'Connection error. Please try again.' });
          renderMessages();
        });
    }

    form.onsubmit = function (e) {
      e.preventDefault();
      var text = input.value.trim();
      if (!text || isTyping) return;
      input.value = '';
      quickBar.style.display = 'none';
      sendMessage(text);
    };
  }

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = String(str);
    return div.innerHTML;
  }
})();