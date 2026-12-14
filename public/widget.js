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

  var visitorId = '';
  try {
    visitorId = localStorage.getItem('yourbot_vid') || '';
    if (!visitorId) {
      visitorId = 'yb_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
      localStorage.setItem('yourbot_vid', visitorId);
    }
  } catch (e) {
    visitorId = 'yb_guest';
  }

  var config = {
    title: 'AI Assistant',
    widget_color: '#7c3aed',
    welcome_message: 'Hi! How can I help you today?',
    widget_icon: '💬',
    launcher_shape: 'circle',
    widget_position: 'bottom-right',
    quick_replies: ['Pricing & Plans?', 'How fast is setup?', 'Book a demo / Contact'],
    proactive_text: 'Got a question? Ask AI',
  };

  var isOpen = false;
  var isTyping = false;
  var hasInteracted = false;
  var isLeadMode = false;
  var messages = [];
  var lastPollAt = new Date().toISOString();
  var seenMsgIds = {};
  var pollTimer = null;

  fetch(origin + '/api/widget/' + encodeURIComponent(botId))
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (data) {
      if (data) {
        if (data.title) config.title = data.title;
        if (data.widget_color) config.widget_color = data.widget_color;
        if (data.welcome_message) config.welcome_message = data.welcome_message;
        if (data.widget_icon) config.widget_icon = data.widget_icon;
        if (data.launcher_shape) config.launcher_shape = data.launcher_shape;
        if (data.widget_position) config.widget_position = data.widget_position;
      }
      initWidget();
    })
    .catch(function () {
      initWidget();
    });

  function sendInstallPing() {
    try {
      fetch(origin + '/api/widget/ping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          botId: botId,
          domain: window.location.hostname || '',
        }),
      }).catch(function () {});
    } catch (e) {}
  }

  function formatTime(date) {
    try {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  }

  function isImageIcon(val) {
    return typeof val === 'string' && (val.indexOf('data:image/') === 0 || val.indexOf('http') === 0);
  }

  function renderIconHtml(val, sizePx) {
    if (isImageIcon(val)) {
      return '<img src="' + escapeHtml(val) + '" alt="" style="width:' + sizePx + 'px;height:' + sizePx + 'px;object-fit:cover;border-radius:9999px;display:block;" />';
    }
    return '<span style="font-size:' + Math.round(sizePx * 0.65) + 'px;line-height:1;">' + escapeHtml(val || '💬') + '</span>';
  }

  function initWidget() {
    sendInstallPing();

    var accent = config.widget_color || '#7c3aed';
    var isLeft = config.widget_position === 'bottom-left';
    var shape = config.launcher_shape || 'circle';
    messages = [{ role: 'assistant', content: config.welcome_message, time: formatTime(new Date()) }];

    var styleEl = document.createElement('style');
    styleEl.textContent =
      '@keyframes ybBounce{0%,80%,100%{transform:translateY(0);opacity:.4}40%{transform:translateY(-4px);opacity:1}}' +
      '@keyframes ybPulse{0%{transform:scale(1);opacity:.45}75%,100%{transform:scale(1.5);opacity:0}}' +
      '@keyframes ybMsgIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}' +
      '#yourbot-widget-root,#yourbot-widget-root *{box-sizing:border-box;font-family:Inter,ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;-webkit-font-smoothing:antialiased;}' +
      '#yourbot-msg-list::-webkit-scrollbar{width:5px;}' +
      '#yourbot-msg-list::-webkit-scrollbar-track{background:transparent;}' +
      '#yourbot-msg-list::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.14);border-radius:9999px;}' +
      '#yourbot-msg-list::-webkit-scrollbar-thumb:hover{background:rgba(255,255,255,0.25);}' +
      '.yb-chip{background:rgba(255,255,255,0.05);color:#e5e7eb;border:1px solid rgba(255,255,255,0.13);border-radius:9999px;padding:6px 12px;font-size:11.5px;font-weight:500;cursor:pointer;transition:all .18s ease;}' +
      '.yb-chip:hover{background:rgba(255,255,255,0.12);border-color:' + accent + ';color:#fff;transform:translateY(-1px);}' +
      '.yb-icon-btn{width:30px;height:30px;border-radius:10px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.08);color:rgba(255,255,255,0.7);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .15s ease;}' +
      '.yb-icon-btn:hover{background:rgba(255,255,255,0.14);color:#fff;}' +
      '.yb-input-wrap{display:flex;align-items:center;gap:8px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.12);border-radius:14px;padding:5px 5px 5px 12px;transition:border-color .2s ease,box-shadow .2s ease;}' +
      '.yb-input-wrap:focus-within{border-color:' + accent + ';box-shadow:0 0 0 3px ' + accent + '26;}' +
      '.yb-lead-field{width:100%;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.12);border-radius:10px;padding:8px 11px;font-size:12.5px;color:#fff;outline:none;transition:border-color .2s ease;}' +
      '.yb-lead-field:focus{border-color:' + accent + ';}';
    document.head.appendChild(styleEl);

    var root = document.createElement('div');
    root.id = 'yourbot-widget-root';
    root.style.position = 'fixed';
    root.style.bottom = '20px';
    if (isLeft) root.style.left = '20px';
    else root.style.right = '20px';
    root.style.zIndex = '2147483000';

    var teaser = document.createElement('div');
    teaser.style.position = 'fixed';
    teaser.style.bottom = '90px';
    if (isLeft) teaser.style.left = '20px';
    else teaser.style.right = '20px';
    teaser.style.maxWidth = '260px';
    teaser.style.background = 'rgba(14, 12, 22, 0.94)';
    teaser.style.backdropFilter = 'blur(16px)';
    teaser.style.webkitBackdropFilter = 'blur(16px)';
    teaser.style.color = '#ffffff';
    teaser.style.border = '1px solid rgba(255,255,255,0.16)';
    teaser.style.padding = '10px 34px 10px 14px';
    teaser.style.borderRadius = '16px';
    if (isLeft) teaser.style.borderBottomLeftRadius = '4px';
    else teaser.style.borderBottomRightRadius = '4px';
    teaser.style.fontSize = '12.5px';
    teaser.style.fontWeight = '500';
    teaser.style.boxShadow = '0 16px 40px rgba(0,0,0,0.48), 0 0 24px ' + accent + '28';
    teaser.style.cursor = 'pointer';
    teaser.style.display = 'flex';
    teaser.style.alignItems = 'center';
    teaser.style.gap = '8px';
    teaser.style.opacity = '0';
    teaser.style.transform = 'translateY(8px)';
    teaser.style.pointerEvents = 'none';
    teaser.style.transition = 'opacity .28s ease, transform .28s cubic-bezier(0.16,1,0.3,1)';

    var teaserDot = document.createElement('span');
    teaserDot.style.width = '7px';
    teaserDot.style.height = '7px';
    teaserDot.style.borderRadius = '9999px';
    teaserDot.style.background = '#34d399';
    teaserDot.style.boxShadow = '0 0 8px #34d399';
    teaserDot.style.flexShrink = '0';

    var teaserText = document.createElement('span');
    teaserText.textContent = config.proactive_text;

    var teaserClose = document.createElement('button');
    teaserClose.innerHTML = '×';
    teaserClose.setAttribute('aria-label', 'Dismiss');
    teaserClose.style.position = 'absolute';
    teaserClose.style.top = '50%';
    teaserClose.style.right = '8px';
    teaserClose.style.transform = 'translateY(-50%)';
    teaserClose.style.background = 'transparent';
    teaserClose.style.border = 'none';
    teaserClose.style.color = 'rgba(255,255,255,0.5)';
    teaserClose.style.fontSize = '16px';
    teaserClose.style.lineHeight = '1';
    teaserClose.style.cursor = 'pointer';
    teaserClose.onclick = function (e) {
      e.stopPropagation();
      hideTeaser();
      hasInteracted = true;
    };

    teaser.appendChild(teaserDot);
    teaser.appendChild(teaserText);
    teaser.appendChild(teaserClose);
    teaser.onclick = function () {
      hideTeaser();
      if (!isOpen) toggle();
    };

    function showTeaser() {
      teaser.style.opacity = '1';
      teaser.style.transform = 'translateY(0)';
      teaser.style.pointerEvents = 'auto';
    }
    function hideTeaser() {
      teaser.style.opacity = '0';
      teaser.style.transform = 'translateY(8px)';
      teaser.style.pointerEvents = 'none';
    }

    var launcherWrap = document.createElement('div');
    launcherWrap.style.position = 'relative';
    launcherWrap.style.display = 'inline-block';

    var pingRing = document.createElement('span');
    pingRing.style.position = 'absolute';
    pingRing.style.inset = '0';
    pingRing.style.borderRadius = shape === 'rounded' ? '16px' : '9999px';
    pingRing.style.background = accent;
    pingRing.style.animation = 'ybPulse 2.4s cubic-bezier(0,0,0.2,1) infinite';
    pingRing.style.pointerEvents = 'none';

    var btn = document.createElement('button');
    btn.setAttribute('aria-label', 'Open AI Assistant');
    btn.style.position = 'relative';
    btn.style.height = shape === 'pill' ? '48px' : '58px';
    btn.style.width = shape === 'pill' ? 'auto' : '58px';
    btn.style.padding = shape === 'pill' ? '0 18px' : '0';
    btn.style.borderRadius = shape === 'rounded' ? '16px' : '9999px';
    btn.style.border = '1px solid rgba(255,255,255,0.28)';
    btn.style.cursor = 'pointer';
    btn.style.background = 'linear-gradient(135deg, ' + accent + ', ' + accent + 'dd)';
    btn.style.color = '#ffffff';
    btn.style.boxShadow = '0 12px 32px rgba(0,0,0,0.45), 0 0 30px ' + accent + '88, inset 0 1px 0 rgba(255,255,255,0.35)';
    btn.style.display = 'flex';
    btn.style.alignItems = 'center';
    btn.style.justifyContent = 'center';
    btn.style.gap = '8px';
    btn.style.overflow = isImageIcon(config.widget_icon) && shape !== 'pill' ? 'hidden' : 'visible';
    btn.style.transition = 'transform 0.22s cubic-bezier(0.16,1,0.3,1), box-shadow 0.22s ease';

    var closedIconHtml = isImageIcon(config.widget_icon)
      ? '<img src="' + escapeHtml(config.widget_icon) + '" alt="" style="width:' + (shape === 'pill' ? '26px;height:26px;' : '100%;height:100%;') + 'object-fit:cover;border-radius:9999px;display:block;" />'
      : '<span style="font-size:' + (shape === 'pill' ? '18px' : '24px') + ';line-height:1;">' + escapeHtml(config.widget_icon || '💬') + '</span>';
    if (shape === 'pill') {
      closedIconHtml += '<span style="font-size:13px;font-weight:600;">Chat</span>';
    }

    var closeSvg =
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';

    var btnIcon = document.createElement('span');
    btnIcon.style.display = 'flex';
    btnIcon.style.alignItems = 'center';
    btnIcon.style.justifyContent = 'center';
    btnIcon.style.width = isImageIcon(config.widget_icon) && shape !== 'pill' ? '100%' : 'auto';
    btnIcon.style.height = isImageIcon(config.widget_icon) && shape !== 'pill' ? '100%' : 'auto';
    btnIcon.innerHTML = closedIconHtml;

    var sparkleBadge = document.createElement('span');
    sparkleBadge.style.position = 'absolute';
    sparkleBadge.style.top = '-2px';
    sparkleBadge.style.right = '-2px';
    sparkleBadge.style.width = '18px';
    sparkleBadge.style.height = '18px';
    sparkleBadge.style.borderRadius = '9999px';
    sparkleBadge.style.background = '#34d399';
    sparkleBadge.style.color = '#052e16';
    sparkleBadge.style.display = 'flex';
    sparkleBadge.style.alignItems = 'center';
    sparkleBadge.style.justifyContent = 'center';
    sparkleBadge.style.boxShadow = '0 2px 8px rgba(0,0,0,0.35)';
    sparkleBadge.innerHTML =
      '<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/></svg>';

    btn.appendChild(btnIcon);
    btn.appendChild(sparkleBadge);

    btn.onmouseenter = function () { btn.style.transform = 'scale(1.07)'; };
    btn.onmouseleave = function () { btn.style.transform = 'scale(1)'; };

    launcherWrap.appendChild(pingRing);
    launcherWrap.appendChild(btn);

    var box = document.createElement('div');
    box.style.position = 'fixed';
    box.style.bottom = '90px';
    if (isLeft) box.style.left = '20px';
    else box.style.right = '20px';
    box.style.width = '385px';
    box.style.maxWidth = 'calc(100vw - 32px)';
    box.style.height = '545px';
    box.style.maxHeight = 'calc(100vh - 115px)';
    box.style.background = 'rgba(10, 9, 17, 0.96)';
    box.style.backdropFilter = 'blur(26px)';
    box.style.webkitBackdropFilter = 'blur(26px)';
    box.style.color = '#ffffff';
    box.style.borderRadius = '24px';
    box.style.border = '1px solid rgba(255,255,255,0.14)';
    box.style.boxShadow = '0 30px 80px rgba(0,0,0,0.72), 0 0 0 1px rgba(255,255,255,0.05) inset';
    box.style.display = 'flex';
    box.style.flexDirection = 'column';
    box.style.overflow = 'hidden';
    box.style.opacity = '0';
    box.style.transform = 'translateY(14px) scale(0.96)';
    box.style.pointerEvents = 'none';
    box.style.transition = 'opacity .26s ease, transform .28s cubic-bezier(0.16,1,0.3,1)';

    var hairline = document.createElement('div');
    hairline.style.position = 'absolute';
    hairline.style.top = '0';
    hairline.style.left = '24px';
    hairline.style.right = '24px';
    hairline.style.height = '1px';
    hairline.style.background = 'linear-gradient(90deg, transparent, rgba(255,255,255,0.32), transparent)';
    hairline.style.pointerEvents = 'none';

    var header = document.createElement('div');
    header.style.position = 'relative';
    header.style.background = 'radial-gradient(circle at 18% 0%, ' + accent + '38, rgba(10,9,17,0.92) 72%)';
    header.style.borderBottom = '1px solid rgba(255,255,255,0.09)';
    header.style.padding = '15px 16px';
    header.style.display = 'flex';
    header.style.alignItems = 'center';
    header.style.justifyContent = 'space-between';

    var headerLeft = document.createElement('div');
    headerLeft.style.display = 'flex';
    headerLeft.style.alignItems = 'center';
    headerLeft.style.gap = '11px';
    headerLeft.innerHTML =
      '<div style="position:relative;width:38px;height:38px;border-radius:12px;background:linear-gradient(135deg,' + accent + ',' + accent + 'cc);display:flex;align-items:center;justify-content:center;color:#fff;box-shadow:0 8px 20px ' + accent + '55,inset 0 1px 0 rgba(255,255,255,0.3);border:1px solid rgba(255,255,255,0.22);overflow:visible;">' +
        renderIconHtml(config.widget_icon, 36) +
        '<span style="position:absolute;bottom:-2px;right:-2px;width:10px;height:10px;border-radius:9999px;background:#34d399;border:2px solid #0a0911;box-shadow:0 0 8px #34d399;"></span>' +
      '</div>' +
      '<div>' +
        '<div style="font-weight:600;font-size:14px;line-height:1.2;color:#fff;letter-spacing:-0.01em;">' + escapeHtml(config.title) + '</div>' +
        '<div style="font-size:11px;color:#6ee7b7;margin-top:2px;display:flex;align-items:center;gap:4px;">24/7 AI Concierge • Replies instantly</div>' +
      '</div>';

    var headerActions = document.createElement('div');
    headerActions.style.display = 'flex';
    headerActions.style.alignItems = 'center';
    headerActions.style.gap = '6px';

    var resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'yb-icon-btn';
    resetBtn.title = 'Reset conversation';
    resetBtn.innerHTML =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>';
    resetBtn.onclick = function () {
      messages = [{ role: 'assistant', content: config.welcome_message, time: formatTime(new Date()) }];
      if (!isLeadMode) quickBar.style.display = 'flex';
      renderMessages();
    };

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'yb-icon-btn';
    closeBtn.title = 'Close';
    closeBtn.innerHTML =
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';

    headerActions.appendChild(resetBtn);
    headerActions.appendChild(closeBtn);
    header.appendChild(headerLeft);
    header.appendChild(headerActions);

    var msgList = document.createElement('div');
    msgList.id = 'yourbot-msg-list';
    msgList.style.flex = '1';
    msgList.style.overflowY = 'auto';
    msgList.style.padding = '16px';
    msgList.style.display = 'flex';
    msgList.style.flexDirection = 'column';
    msgList.style.gap = '12px';

    var quickBar = document.createElement('div');
    quickBar.style.display = 'flex';
    quickBar.style.flexWrap = 'wrap';
    quickBar.style.gap = '6px';
    quickBar.style.padding = '0 16px 12px 16px';

    config.quick_replies.forEach(function (label) {
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'yb-chip';
      chip.textContent = label;
      chip.onclick = function () {
        quickBar.style.display = 'none';
        sendMessage(label);
      };
      quickBar.appendChild(chip);
    });

    var footerWrap = document.createElement('div');
    footerWrap.style.borderTop = '1px solid rgba(255,255,255,0.09)';
    footerWrap.style.background = 'rgba(0,0,0,0.42)';
    footerWrap.style.padding = '12px';

    var form = document.createElement('form');
    form.className = 'yb-input-wrap';

    var input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Ask anything...';
    input.style.flex = '1';
    input.style.background = 'transparent';
    input.style.border = 'none';
    input.style.color = '#ffffff';
    input.style.fontSize = '13px';
    input.style.outline = 'none';
    input.style.padding = '4px 0';

    var sendBtn = document.createElement('button');
    sendBtn.type = 'submit';
    sendBtn.setAttribute('aria-label', 'Send');
    sendBtn.style.background = 'linear-gradient(135deg, ' + accent + ', ' + accent + 'cc)';
    sendBtn.style.color = '#ffffff';
    sendBtn.style.border = 'none';
    sendBtn.style.borderRadius = '10px';
    sendBtn.style.width = '36px';
    sendBtn.style.height = '36px';
    sendBtn.style.display = 'flex';
    sendBtn.style.alignItems = 'center';
    sendBtn.style.justifyContent = 'center';
    sendBtn.style.cursor = 'pointer';
    sendBtn.style.flexShrink = '0';
    sendBtn.style.boxShadow = '0 4px 14px ' + accent + '55';
    sendBtn.innerHTML =
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>';

    var leadForm = document.createElement('form');
    leadForm.style.display = 'none';
    leadForm.style.flexDirection = 'column';
    leadForm.style.gap = '8px';

    var leadTitle = document.createElement('div');
    leadTitle.style.fontSize = '11.5px';
    leadTitle.style.fontWeight = '600';
    leadTitle.style.color = '#e9d5ff';
    leadTitle.textContent = 'Leave your contact & we will reply shortly:';

    var leadName = document.createElement('input');
    leadName.type = 'text';
    leadName.required = true;
    leadName.placeholder = 'Your name';
    leadName.className = 'yb-lead-field';

    var leadContact = document.createElement('input');
    leadContact.type = 'text';
    leadContact.required = true;
    leadContact.placeholder = 'Phone or Email';
    leadContact.className = 'yb-lead-field';

    var leadNote = document.createElement('input');
    leadNote.type = 'text';
    leadNote.placeholder = 'Your question';
    leadNote.className = 'yb-lead-field';

    var leadSubmit = document.createElement('button');
    leadSubmit.type = 'submit';
    leadSubmit.textContent = 'Send Message';
    leadSubmit.style.background = 'linear-gradient(135deg, ' + accent + ', ' + accent + 'cc)';
    leadSubmit.style.color = '#ffffff';
    leadSubmit.style.border = 'none';
    leadSubmit.style.borderRadius = '10px';
    leadSubmit.style.padding = '9px 12px';
    leadSubmit.style.fontSize = '12.5px';
    leadSubmit.style.fontWeight = '600';
    leadSubmit.style.cursor = 'pointer';

    leadForm.appendChild(leadTitle);
    leadForm.appendChild(leadName);
    leadForm.appendChild(leadContact);
    leadForm.appendChild(leadNote);
    leadForm.appendChild(leadSubmit);

    var powered = document.createElement('div');
    powered.style.textAlign = 'center';
    powered.style.marginTop = '8px';
    powered.style.fontSize = '10px';
    powered.style.color = 'rgba(255,255,255,0.38)';
    powered.innerHTML =
      'AI can make mistakes • Powered by <a href="https://yourbot.site/?ref=widget&utm_source=powered_by" target="_blank" rel="noopener noreferrer" style="color:#a78bfa;font-weight:600;text-decoration:none;">YourBot.site</a>';

    form.appendChild(input);
    form.appendChild(sendBtn);
    footerWrap.appendChild(form);
    footerWrap.appendChild(leadForm);
    footerWrap.appendChild(powered);

    box.appendChild(hairline);
    box.appendChild(header);
    box.appendChild(msgList);
    box.appendChild(quickBar);
    box.appendChild(footerWrap);
    root.appendChild(teaser);
    root.appendChild(box);
    root.appendChild(launcherWrap);
    document.body.appendChild(root);

    function pollLiveReplies() {
      if (!isOpen) return;
      var url =
        origin +
        '/api/widget/' +
        encodeURIComponent(botId) +
        '/messages?visitorId=' +
        encodeURIComponent(visitorId) +
        '&after=' +
        encodeURIComponent(lastPollAt);

      fetch(url)
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          if (!data || !Array.isArray(data.messages) || data.messages.length === 0) return;
          var added = false;
          data.messages.forEach(function (m) {
            if (m.created_at && m.created_at > lastPollAt) {
              lastPollAt = m.created_at;
            }
            if (seenMsgIds[m.id]) return;
            seenMsgIds[m.id] = true;
            var alreadyShown = messages.some(function (existing) {
              return existing.role === 'assistant' && existing.content === m.content;
            });
            if (!alreadyShown) {
              messages.push({ role: 'assistant', content: m.content, time: formatTime(new Date()) });
              added = true;
            }
          });
          if (added) renderMessages();
        })
        .catch(function () {});
    }

    function startPolling() {
      if (pollTimer) return;
      pollTimer = setInterval(pollLiveReplies, 4000);
    }

    function stopPolling() {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    }

    function activateLeadFallback(prefillNote) {
      isLeadMode = true;
      quickBar.style.display = 'none';
      form.style.display = 'none';
      leadForm.style.display = 'flex';
      if (prefillNote && !leadNote.value) {
        leadNote.value = prefillNote;
      }
      messages.push({
        role: 'assistant',
        content: 'Our AI assistant is temporarily offline. Leave your contact below and our team will reply right away!',
        time: formatTime(new Date()),
      });
      renderMessages();
    }

    leadForm.onsubmit = function (e) {
      e.preventDefault();
      var nameVal = leadName.value.trim();
      var contactVal = leadContact.value.trim();
      var noteVal = leadNote.value.trim();
      if (!nameVal || !contactVal) return;

      leadSubmit.disabled = true;
      leadSubmit.textContent = 'Sending...';

      fetch(origin + '/api/lead/' + encodeURIComponent(botId), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: nameVal,
          contact: contactVal,
          note: noteVal,
          visitorId: visitorId,
        }),
      })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          leadSubmit.disabled = false;
          leadSubmit.textContent = 'Send Message';
          if (data && data.success) {
            leadForm.style.display = 'none';
            messages.push({
              role: 'assistant',
              content: 'Thank you, ' + nameVal + '! Your message has been sent to our team.',
              time: formatTime(new Date()),
            });
            renderMessages();
          } else {
            messages.push({
              role: 'assistant',
              content: (data && data.error) || 'Could not send message. Please check your details.',
              time: formatTime(new Date()),
            });
            renderMessages();
          }
        })
        .catch(function () {
          leadSubmit.disabled = false;
          leadSubmit.textContent = 'Send Message';
          messages.push({
            role: 'assistant',
            content: 'Connection error. Please try again.',
            time: formatTime(new Date()),
          });
          renderMessages();
        });
    };

    function renderMessages() {
      msgList.innerHTML = '';
      messages.forEach(function (m) {
        var row = document.createElement('div');
        row.style.display = 'flex';
        row.style.flexDirection = 'column';
        row.style.alignItems = m.role === 'user' ? 'flex-end' : 'flex-start';
        row.style.animation = 'ybMsgIn .2s ease forwards';

        var bubble = document.createElement('div');
        bubble.style.maxWidth = '84%';
        bubble.style.padding = '10px 14px';
        bubble.style.borderRadius = '16px';
        bubble.style.fontSize = '13px';
        bubble.style.lineHeight = '1.48';
        bubble.style.whiteSpace = 'pre-wrap';
        bubble.style.wordBreak = 'break-word';

        if (m.role === 'user') {
          bubble.style.background = 'linear-gradient(135deg, ' + accent + ', ' + accent + 'dd)';
          bubble.style.color = '#ffffff';
          bubble.style.borderBottomRightRadius = '4px';
          bubble.style.boxShadow = '0 6px 18px ' + accent + '38';
          bubble.textContent = m.content;
        } else {
          bubble.style.background = 'rgba(255,255,255,0.06)';
          bubble.style.border = '1px solid rgba(255,255,255,0.09)';
          bubble.style.color = '#f3f4f6';
          bubble.style.borderBottomLeftRadius = '4px';
          bubble.innerHTML = formatRichText(m.content);
        }

        row.appendChild(bubble);

        if (m.time) {
          var ts = document.createElement('span');
          ts.style.fontSize = '9.5px';
          ts.style.color = 'rgba(255,255,255,0.32)';
          ts.style.marginTop = '4px';
          ts.style.padding = '0 4px';
          ts.textContent = m.time;
          row.appendChild(ts);
        }

        msgList.appendChild(row);
      });

      if (isTyping) {
        var typingBubble = document.createElement('div');
        typingBubble.style.alignSelf = 'flex-start';
        typingBubble.style.background = 'rgba(255,255,255,0.06)';
        typingBubble.style.border = '1px solid rgba(255,255,255,0.09)';
        typingBubble.style.padding = '12px 15px';
        typingBubble.style.borderRadius = '16px';
        typingBubble.style.borderBottomLeftRadius = '4px';
        typingBubble.style.display = 'flex';
        typingBubble.style.gap = '5px';
        typingBubble.innerHTML =
          '<span style="width:6px;height:6px;border-radius:9999px;background:rgba(255,255,255,0.75);animation:ybBounce 1.2s infinite ease-in-out;"></span>' +
          '<span style="width:6px;height:6px;border-radius:9999px;background:rgba(255,255,255,0.75);animation:ybBounce 1.2s .15s infinite ease-in-out;"></span>' +
          '<span style="width:6px;height:6px;border-radius:9999px;background:rgba(255,255,255,0.75);animation:ybBounce 1.2s .3s infinite ease-in-out;"></span>';
        msgList.appendChild(typingBubble);
      }

      msgList.scrollTop = msgList.scrollHeight;
    }

    renderMessages();

    function toggle() {
      isOpen = !isOpen;
      hasInteracted = true;
      hideTeaser();
      pingRing.style.display = isOpen ? 'none' : 'block';
      sparkleBadge.style.display = isOpen ? 'none' : 'flex';
      btnIcon.innerHTML = isOpen ? closeSvg : closedIconHtml;
      if (isOpen) {
        box.style.opacity = '1';
        box.style.transform = 'translateY(0) scale(1)';
        box.style.pointerEvents = 'auto';
        startPolling();
        if (!isLeadMode) setTimeout(function () { input.focus(); }, 180);
      } else {
        box.style.opacity = '0';
        box.style.transform = 'translateY(14px) scale(0.96)';
        box.style.pointerEvents = 'none';
        stopPolling();
      }
    }

    btn.onclick = toggle;
    closeBtn.onclick = toggle;

    setTimeout(function () {
      if (!isOpen && !hasInteracted) {
        showTeaser();
      }
    }, 4500);

    function sendMessage(text) {
      var historySnapshot = messages.slice(-6).map(function (m) {
        return { role: m.role, content: m.content };
      });
      messages.push({ role: 'user', content: text, time: formatTime(new Date()) });
      isTyping = true;
      renderMessages();

      fetch(origin + '/api/relay/' + encodeURIComponent(botId), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, visitorId: visitorId, history: historySnapshot }),
      })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          isTyping = false;
          if (data && data.limitReached) {
            activateLeadFallback(text);
            return;
          }
          if (data && data.humanMode) {
            renderMessages();
            return;
          }
          var reply = data.reply || data.error || 'Sorry, I could not process that.';
          lastPollAt = new Date().toISOString();
          messages.push({ role: 'assistant', content: reply, time: formatTime(new Date()) });
          renderMessages();
        })
        .catch(function () {
          isTyping = false;
          messages.push({
            role: 'assistant',
            content: 'Connection error. Please try again.',
            time: formatTime(new Date()),
          });
          renderMessages();
        });
    }

    form.onsubmit = function (e) {
      e.preventDefault();
      var text = input.value.trim();
      if (!text || isTyping || isLeadMode) return;
      input.value = '';
      quickBar.style.display = 'none';
      sendMessage(text);
    };
  }

  function formatRichText(str) {
    var safe = escapeHtml(str);
    safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong style="color:#fff;font-weight:600;">$1</strong>');
    safe = safe.replace(
      /(https?:\/\/[^\s<]+)/g,
      '<a href="$1" target="_blank" rel="noopener noreferrer" style="color:#a78bfa;text-decoration:underline;">$1</a>'
    );
    return safe;
  }

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = String(str);
    return div.innerHTML;
  }
})();