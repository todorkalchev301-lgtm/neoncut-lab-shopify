/* NEONCUT AI Assistant: brand chat widget for neoncutlab.com.
   Text-only ElevenLabs agent over one WebSocket, opened only when the visitor writes.
   No keys in the browser: the agent is public and limited to this site's origins. */
(function () {
  'use strict';
  var C = window.NCChat;
  if (!C || !C.agent || window.__nccLoaded) return;
  window.__nccLoaded = true;

  var d = document, w = window;
  var SS = w.sessionStorage;
  var KEY = 'ncc:v1';
  var MAXLEN = 500, MAXMSG = 40, GAP = 1200, REPLY_TIMEOUT = 25000;
  var WSURL = 'wss://api.elevenlabs.io/v1/convai/conversation?agent_id=' + encodeURIComponent(C.agent);
  var ROOT = C.root || '';

  var T = {
    en: {
      launch: 'AI consultant', open: 'AI consultant, open the NEONCUT AI Assistant chat', close: 'Close chat',
      title: 'NEONCUT AI Assistant', sub: 'AI website consultant, online 24/7',
      notice: 'You are chatting with an AI. A person from the team replies by email on working days. Please do not share sensitive data.',
      privacy: 'Privacy', welcome: "Welcome to NEONCUT LAB. I'm your AI website consultant, available 24/7. Let's explore how we can build the perfect website for your business.",
      chips: ['Get Your Free Website Blueprint', 'Explore Website Packages', 'View Live Demonstrations', 'Request a Personalized Quote', 'Talk to a Human'],
      ph: 'Ask about websites or prices', send: 'Send', lang: 'Chat language',
      typing: 'The assistant is typing', connecting: 'Connecting…', you: 'You', bot: 'Assistant',
      offline: 'The AI assistant is not available right now. Leave your message below and a person from the team will reply by email.',
      slow: 'This is taking longer than usual. You can ask again, or leave a message for the team.',
      blocked: 'I can only help with questions about websites and NEONCUT LAB. Please ask me something else.',
      ended: 'The chat was restarted. Please send your question again.',
      limit: 'This chat has reached its message limit. Please leave your details below and the team will reply by email.',
      tooFast: 'One moment, please wait for the reply.',
      count: ' characters left',
      fTitle: 'Send your message to the team', fIntro: 'A person from NEONCUT LAB reads it and replies by email on working days.',
      fName: 'Name', fEmail: 'Email', fPhone: 'Phone (optional)', fBiz: 'Business or website (optional)', fMsg: 'Message',
      fConsent: 'I agree that NEONCUT LAB may use these details to reply to me.',
      fMkt: 'Also send me NEONCUT LAB news and offers by email. I can unsubscribe at any time. (optional)',
      fSend: 'Send to the team', fBack: 'Back to chat', fSending: 'Sending…',
      fReq: 'Please fill in this field.', fBadEmail: 'Please enter a valid email address.', fNeedConsent: 'Please tick the box so we may reply to you.',
      fOk: 'Thank you. Your message is with the team, and a person will reply by email from info@neoncutlab.com.',
      fErr: 'The message could not be sent from the chat. Please email info@neoncutlab.com or use the contact page.',
      fContact: 'Open the contact page', fChallenge: 'One more step: the next page asks you to confirm you are not a robot, then sends your message.',
      handoff: 'Your message from the AI chat', sent: 'Message sent', summary: 'Chat summary'
    },
    bg: {
      launch: 'AI консултант', open: 'AI консултант, отворете чата с NEONCUT AI Assistant', close: 'Затворете чата',
      title: 'NEONCUT AI Assistant', sub: 'AI консултант за уебсайтове, на линия 24/7',
      notice: 'Разговаряте с AI. Човек от екипа отговаря по имейл в работни дни. Моля, не споделяйте чувствителни данни.',
      privacy: 'Поверителност', welcome: 'Добре дошли в NEONCUT LAB! Аз съм вашият AI консултант, на разположение 24/7. Нека открием най-подходящото решение за уебсайта на вашия бизнес.',
      chips: ['Получете безплатен план за вашия сайт', 'Разгледайте пакетите', 'Разгледайте работещите демо сайтове', 'Поискайте персонална оферта', 'Говорете с човек'],
      ph: 'Попитайте за сайт или цени', send: 'Изпратете', lang: 'Език на чата',
      typing: 'Асистентът пише', connecting: 'Свързване…', you: 'Вие', bot: 'Асистент',
      offline: 'AI асистентът не е на линия в момента. Оставете съобщение по-долу и човек от екипа ще ви отговори по имейл.',
      slow: 'Отговорът се бави повече от обичайното. Можете да попитате отново или да оставите съобщение на екипа.',
      blocked: 'Мога да помагам само с въпроси за уебсайтове и NEONCUT LAB. Моля, задайте друг въпрос.',
      ended: 'Разговорът беше рестартиран. Моля, изпратете въпроса си отново.',
      limit: 'Чатът достигна лимита си от съобщения. Оставете данните си по-долу и екипът ще ви отговори по имейл.',
      tooFast: 'Един момент, изчакайте отговора.',
      count: ' оставащи знака',
      fTitle: 'Изпратете съобщение на екипа', fIntro: 'Човек от NEONCUT LAB го чете и отговаря по имейл в работни дни.',
      fName: 'Име', fEmail: 'Имейл', fPhone: 'Телефон (по желание)', fBiz: 'Бизнес или уебсайт (по желание)', fMsg: 'Съобщение',
      fConsent: 'Съгласявам се NEONCUT LAB да използва тези данни, за да ми отговори.',
      fMkt: 'Изпращайте ми и новини и оферти от NEONCUT LAB по имейл. Мога да се отпиша по всяко време. (по желание)',
      fSend: 'Изпратете на екипа', fBack: 'Обратно към чата', fSending: 'Изпращане…',
      fReq: 'Моля, попълнете това поле.', fBadEmail: 'Моля, въведете валиден имейл адрес.', fNeedConsent: 'Моля, отметнете полето, за да можем да ви отговорим.',
      fOk: 'Благодарим ви. Съобщението е при екипа и човек ще ви отговори по имейл от info@neoncutlab.com.',
      fErr: 'Съобщението не можа да се изпрати от чата. Пишете ни на info@neoncutlab.com или използвайте страницата за контакт.',
      fContact: 'Към страницата за контакт', fChallenge: 'Още една стъпка: следващата страница ще поиска да потвърдите, че не сте робот, и след това ще изпратите съобщението.',
      handoff: 'Съобщение от AI чата', sent: 'Съобщението е изпратено', summary: 'Резюме от чата'
    }
  };

  /* ---------- state ---------- */
  var st = load() || { lang: C.lang === 'bg' ? 'bg' : 'en', log: [], n: 0, open: false, reopen: false };
  if (!T[st.lang]) st.lang = 'en';
  var t = T[st.lang];
  var ws = null, wsState = 'idle', queue = [], waiting = false, lastSend = 0, replyTimer = null, connTimer = null, guard = false;
  var skipWelcome = false, contextSent = false, pendingLang = null;

  function load() { try { return JSON.parse(SS.getItem(KEY)); } catch (e) { return null; } }
  function save() { try { st.log = st.log.slice(-60); SS.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  /* ---------- helpers ---------- */
  function el(tag, cls, attrs) {
    var n = d.createElement(tag);
    if (cls) n.className = cls;
    if (attrs) for (var k in attrs) { if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]); }
    return n;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function safeHref(h) {
    h = String(h).trim();
    if (/^mailto:info@neoncutlab\.com$/i.test(h)) return h;
    var m = h.match(/^(?:https?:\/\/(?:www\.)?neoncutlab\.com)?(\/(?:bg\/)?(?:pages|policies)\/[a-z0-9\-]+\/?(?:#[a-z0-9\-]+)?)$/i);
    if (!m) return null;
    var p = m[1].replace(/^\/bg\//, '/');
    return ROOT + p;
  }
  /* Small, safe markdown: escape first, then bold, links, lists, paragraphs. */
  function md(src) {
    var lines = esc(src).split(/\n/), html = '', list = null;
    function inline(s) {
      s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      s = s.replace(/\[([^\]]{1,120})\]\(([^)\s]{1,200})\)/g, function (all, txt, href) {
        var h = safeHref(href.replace(/&amp;/g, '&'));
        return h ? '<a href="' + esc(h) + '" data-ncc-link>' + txt + '</a>' : txt;
      });
      s = s.replace(/(^|[\s(])(info@neoncutlab\.com)\b/g, '$1<a href="mailto:info@neoncutlab.com">$2</a>');
      return s;
    }
    function close() { if (list) { html += '</' + list + '>'; list = null; } }
    lines.forEach(function (ln) {
      var ul = ln.match(/^\s*[-*•]\s+(.*)$/), ol = ln.match(/^\s*\d+[.)]\s+(.*)$/);
      if (ul || ol) {
        var want = ul ? 'ul' : 'ol';
        if (list !== want) { close(); html += '<' + want + '>'; list = want; }
        html += '<li>' + inline((ul || ol)[1]) + '</li>';
      } else if (/^\s*$/.test(ln)) { close(); }
      else { close(); html += '<p>' + inline(ln.replace(/^#+\s*/, '')) + '</p>'; }
    });
    close();
    return html;
  }

  /* ---------- DOM ---------- */
  var root = el('div', 'ncc', { 'data-ncc': '' });
  root.innerHTML =
    '<button class="ncc-launch" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="NccPanel">' +
      '<svg class="ncc-launch__ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 6.6l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" fill="currentColor"/></svg>' +
      '<span class="ncc-launch__t"></span><span class="ncc-launch__dot" hidden></span>' +
    '</button>' +
    '<section class="ncc-panel" id="NccPanel" role="dialog" aria-modal="false" aria-labelledby="NccTitle" hidden>' +
      '<header class="ncc-head">' +
        '<div class="ncc-head__id"><span class="ncc-av" aria-hidden="true">AI</span><div><h2 class="ncc-title" id="NccTitle"></h2><p class="ncc-sub"></p></div></div>' +
        '<div class="ncc-head__tools">' +
          '<div class="ncc-lang" role="group"><button type="button" data-ncc-lang="en" lang="en">EN</button><button type="button" data-ncc-lang="bg" lang="bg">BG</button></div>' +
          '<button class="ncc-x" type="button" data-ncc-close><svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>' +
        '</div>' +
      '</header>' +
      '<p class="ncc-notice"><span></span> <a href="' + esc(C.privacy || (ROOT + '/pages/privacy-policy')) + '"></a></p>' +
      '<div class="ncc-log" role="log" aria-live="polite" aria-relevant="additions" tabindex="0"></div>' +
      '<p class="ncc-status" role="status" aria-live="polite"></p>' +
      '<form class="ncc-input" novalidate>' +
        '<label class="ncc-sr" for="NccText"></label>' +
        '<textarea id="NccText" rows="1" maxlength="' + MAXLEN + '" autocomplete="off" enterkeyhint="send"></textarea>' +
        '<button class="ncc-send" type="submit"><svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="ncc-sr"></span></button>' +
        '<span class="ncc-count" aria-live="polite"></span>' +
      '</form>' +
    '</section>';
  /* Hidden and out of the page flow until nc-chat.css has loaded, so the button never jumps into place (layout shift). */
  root.style.position = 'fixed'; root.style.visibility = 'hidden';
  d.body.appendChild(root);

  var $ = function (s) { return root.querySelector(s); };
  var launch = $('.ncc-launch'), panel = $('.ncc-panel'), logEl = $('.ncc-log'), statusEl = $('.ncc-status');
  var form = $('.ncc-input'), input = $('#NccText'), sendBtn = $('.ncc-send'), countEl = $('.ncc-count');

  function paintTexts() {
    t = T[st.lang];
    root.setAttribute('lang', st.lang);
    $('.ncc-launch__t').textContent = t.launch;
    launch.setAttribute('aria-label', t.open);
    $('.ncc-title').textContent = t.title;
    $('.ncc-sub').textContent = t.sub;
    $('.ncc-notice span').textContent = t.notice;
    $('.ncc-notice a').textContent = t.privacy;
    $('.ncc-x').setAttribute('aria-label', t.close);
    $('.ncc-lang').setAttribute('aria-label', t.lang);
    root.querySelectorAll('[data-ncc-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-ncc-lang') === st.lang)); });
    $('label[for="NccText"]').textContent = t.ph;
    input.placeholder = t.ph;
    sendBtn.querySelector('.ncc-sr').textContent = t.send;
    var chips = logEl.querySelector('.ncc-chips');
    if (chips) chips.replaceWith(chipRow());
    var w0 = logEl.querySelector('[data-ncc-welcome] .ncc-b');
    if (w0) w0.innerHTML = md(t.welcome);
  }

  /* ---------- messages ---------- */
  function bubble(role, text, opts) {
    opts = opts || {};
    var row = el('div', 'ncc-m ncc-m--' + role);
    if (opts.welcome) row.setAttribute('data-ncc-welcome', '');
    var who = el('span', 'ncc-sr', { text: role === 'u' ? t.you + ':' : t.bot + ':' });
    var b = el('div', 'ncc-b');
    if (role === 'u') b.textContent = text; else b.innerHTML = md(text);
    row.appendChild(who); row.appendChild(b);
    var lf = logEl.lastElementChild;
    if (role === 'a' && lf && lf.classList.contains('ncc-lead') && Date.now() - (+lf.getAttribute('data-t') || 0) < 15000) {
      logEl.insertBefore(row, lf);
    } else {
      logEl.appendChild(row);
      scrollDown();
    }
    return row;
  }
  function note(text, kind) {
    var n = el('p', 'ncc-note' + (kind ? ' ncc-note--' + kind : ''), { text: text });
    logEl.appendChild(n); scrollDown(); return n;
  }
  function chipRow() {
    var row = el('div', 'ncc-chips', { role: 'group', 'aria-label': st.lang === 'bg' ? 'Бързи действия' : 'Quick actions' });
    t.chips.forEach(function (c, i) {
      var b = el('button', 'ncc-chip' + (i === 0 ? ' ncc-chip--main' : ''), { type: 'button', text: c, 'data-i': String(i) });
      row.appendChild(b);
    });
    return row;
  }
  var typingEl = null;
  function typing(on) {
    if (on && !typingEl) {
      typingEl = el('div', 'ncc-m ncc-m--a ncc-typing');
      typingEl.innerHTML = '<div class="ncc-b" role="img" aria-label="' + esc(t.typing) + '"><i></i><i></i><i></i></div>';
      logEl.appendChild(typingEl); scrollDown();
    } else if (!on && typingEl) { typingEl.remove(); typingEl = null; }
  }
  function scrollDown() { logEl.scrollTop = logEl.scrollHeight; }
  function setStatus(s) { statusEl.textContent = s || ''; }

  function renderHistory() {
    logEl.innerHTML = '';
    bubble('a', t.welcome, { welcome: true });
    logEl.appendChild(chipRow());
    st.log.forEach(function (m) {
      if (m.r === 'u' || m.r === 'a') bubble(m.r, m.x);
      else if (m.r === 'n') note(m.x, m.k);
    });
  }

  /* ---------- open / close ---------- */
  var lastFocus = null;
  function isPhone() { return w.matchMedia('(max-width: 640px)').matches; }
  function openPanel(focusInput) {
    if (!panel.hidden) return;
    lastFocus = d.activeElement;
    panel.hidden = false;
    root.classList.add('is-open');
    launch.setAttribute('aria-expanded', 'true');
    $('.ncc-launch__dot').hidden = true;
    if (isPhone()) d.documentElement.classList.add('ncc-lock');
    st.open = true; engaged = true; save();
    scrollDown();
    requestAnimationFrame(function () { (focusInput === false ? panel.querySelector('.ncc-x') : input).focus({ preventScroll: true }); });
  }
  function closePanel() {
    if (panel.hidden) return;
    panel.hidden = true;
    root.classList.remove('is-open');
    launch.setAttribute('aria-expanded', 'false');
    d.documentElement.classList.remove('ncc-lock');
    st.open = false; save();
    (lastFocus && d.contains(lastFocus) ? lastFocus : launch).focus({ preventScroll: true });
  }
  launch.addEventListener('click', function () { panel.hidden ? openPanel() : closePanel(); });
  root.addEventListener('click', function (e) {
    var x = e.target.closest('[data-ncc-close]'); if (x) { closePanel(); return; }
    var l = e.target.closest('[data-ncc-lang]'); if (l) { switchLang(l.getAttribute('data-ncc-lang')); return; }
    var c = e.target.closest('.ncc-chip'); if (c) { chip(+c.getAttribute('data-i')); return; }
    var a = e.target.closest('a[data-ncc-link]'); if (a) { st.reopen = !isPhone(); save(); }
  });
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !panel.hidden) { e.preventDefault(); closePanel(); }
  });

  /* ---------- language ---------- */
  function switchLang(l) {
    if (!T[l] || l === st.lang) return;
    st.lang = l; save();
    paintTexts();
    var lf = logEl.querySelector('.ncc-lead');
    if (lf) { var data = readLead(lf); lf.replaceWith(leadForm(data.summary, data.topic, data)); }
    var msg = l === 'bg' ? 'The visitor switched the chat language to Bulgarian. Reply in Bulgarian from now on, using the polite form.' : 'The visitor switched the chat language to English. Reply in English from now on.';
    if (wsState === 'open') sendRaw({ type: 'contextual_update', text: msg }); else pendingLang = msg;
  }

  /* ---------- quick actions ---------- */
  function chip(i) {
    var text = t.chips[i];
    if (i === 4 && (wsState === 'failed' || w.navigator.onLine === false)) { bubble('u', text); showLead('human', ''); return; }
    userSend(text);
  }

  /* ---------- sending ---------- */
  function userSend(text) {
    text = String(text || '').replace(/\s+$/, '').slice(0, MAXLEN);
    if (!text.trim()) return;
    if (waiting) { setStatus(t.tooFast); return; }
    var now = Date.now();
    if (now - lastSend < GAP) { setStatus(t.tooFast); return; }
    if (st.n >= MAXMSG) { note(t.limit, 'warn'); showLead('question', ''); return; }
    lastSend = now; st.n++;
    bubble('u', text);
    st.log.push({ r: 'u', x: text }); save();
    input.value = ''; autosize(); counter();
    setStatus('');
    if (wsState === 'failed') { offline(); return; }
    waiting = true; sendBtn.disabled = true;
    typing(true);
    clearTimeout(replyTimer);
    replyTimer = setTimeout(function () {
      if (!waiting) return;
      waiting = false; sendBtn.disabled = false; typing(false);
      note(t.slow, 'warn'); showLead('question', '');
    }, REPLY_TIMEOUT);
    queue.push({ type: 'user_message', text: text });
    connect();
    flush();
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); userSend(input.value); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); userSend(input.value); }
  });
  function autosize() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 120) + 'px'; }
  function counter() {
    var left = MAXLEN - input.value.length;
    countEl.textContent = left <= 100 ? left + t.count : '';
  }
  input.addEventListener('input', function () { autosize(); counter(); });

  /* ---------- WebSocket ---------- */
  function sendRaw(o) { try { ws.send(JSON.stringify(o)); } catch (e) {} }
  function flush() { if (wsState !== 'open') return; while (queue.length) sendRaw(queue.shift()); }
  function connect() {
    if (wsState === 'open' || wsState === 'connecting') return;
    if (!('WebSocket' in w)) { failed(); return; }
    wsState = 'connecting';
    setStatus(t.connecting);
    skipWelcome = true; contextSent = false;
    try { ws = new WebSocket(WSURL); } catch (e) { failed(); return; }
    connTimer = setTimeout(function () { if (wsState === 'connecting') { try { ws.close(); } catch (e) {} failed(); } }, 10000);
    ws.onopen = function () {
      sendRaw({ type: 'conversation_initiation_client_data', conversation_config_override: { agent: { language: st.lang, first_message: '' }, conversation: { text_only: true } } });
    };
    ws.onmessage = function (ev) {
      var m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      switch (m.type) {
        case 'conversation_initiation_metadata':
          clearTimeout(connTimer);
          wsState = 'open'; setStatus('');
          var ctx = contextFromHistory(); (function () { var n = null, P = { launch: 'Launch', business: 'Business', premium: 'Premium', ecommerce: 'E-commerce', signature: 'Signature 3D', redesign: 'Website redesign', maintenance: 'Website care', editing: 'Website editing' }; try { n = P[sessionStorage.getItem('nc-pkg')]; } catch (e) {} if (n) sendRaw({ type: 'contextual_update', text: 'The visitor came from the ' + n + ' package page. Use this package when you call open_contact_form, unless they choose another.' }); })();
          if (ctx) sendRaw({ type: 'contextual_update', text: ctx });
          if (pendingLang) { sendRaw({ type: 'contextual_update', text: pendingLang }); pendingLang = null; }
          setTimeout(flush, ctx ? 120 : 0);
          break;
        case 'ping':
          sendRaw({ type: 'pong', event_id: m.ping_event && m.ping_event.event_id });
          break;
        case 'agent_response':
          var txt = (m.agent_response_event && m.agent_response_event.agent_response || '').trim();
          if (!txt) break;
          if (skipWelcome && (txt === T.en.welcome || txt === T.bg.welcome)) { skipWelcome = false; break; }
          skipWelcome = false;
          typing(false);
          bubble('a', txt);
          st.log.push({ r: 'a', x: txt }); save();
          waiting = false; sendBtn.disabled = false; clearTimeout(replyTimer);
          if (panel.hidden) $('.ncc-launch__dot').hidden = false;
          break;
        case 'agent_response_correction':
          break;
        case 'client_tool_call':
          var call = m.client_tool_call || {};
          if (call.tool_name === 'open_contact_form') {
            var p = call.parameters || {};
            showLead(p.topic || 'question', p.summary || '', { pkg: p.package ? p.package : (function () { try { var v = ({ launch: 'Launch', business: 'Business', premium: 'Premium', ecommerce: 'E-commerce', signature: 'Signature 3D', redesign: 'Website redesign', maintenance: 'Website care', editing: 'Website editing' })[sessionStorage.getItem('nc-pkg')]
              return v ? v : '' } catch (e) { return '' } })() });
            sendRaw({ type: 'client_tool_result', tool_call_id: call.tool_call_id, result: 'The contact form is now open under the chat. The visitor types their name, email and message there.', is_error: false });
          } else {
            sendRaw({ type: 'client_tool_result', tool_call_id: call.tool_call_id, result: 'Unknown tool', is_error: true });
          }
          break;
        case 'guardrail_triggered':
          guard = true;
          break;
      }
    };
    ws.onerror = function () { if (wsState === 'connecting') failed(); };
    ws.onclose = function (ev) {
      var was = wsState;
      wsState = was === 'failed' ? 'failed' : 'idle';
      ws = null;
      var g = guard || (ev && /guardrail/i.test(ev.reason || '')); guard = false;
      if (g) {
        /* Keep the blocked message out of the history sent on the next connection. */
        for (var i = st.log.length - 1; i >= 0; i--) { if (st.log[i].r === 'u') { st.log[i].g = 1; break; } }
        save();
      }
      if (waiting && was === 'open') {
        /* The server ended the conversation (time limit or a guardrail). The next message opens a new one. */
        typing(false); waiting = false; sendBtn.disabled = false; clearTimeout(replyTimer);
        var k = g ? 'blocked' : 'ended';
        note(t[k], 'warn'); st.log.push({ r: 'n', x: t[k], k: 'warn' }); save();
      }
    };
  }
  function failed() {
    clearTimeout(connTimer);
    wsState = 'failed'; setStatus('');
    offline();
  }
  function offline() {
    waiting = false; sendBtn.disabled = false; typing(false); clearTimeout(replyTimer); queue = [];
    if (!logEl.querySelector('.ncc-note--off')) { note(t.offline, 'off'); st.log.push({ r: 'n', x: t.offline, k: 'off' }); save(); }
    var last = st.log.filter(function (m) { return m.r === 'u'; }).pop();
    showLead('question', last ? last.x : '');
  }
  function contextFromHistory() {
    if (contextSent) return '';
    contextSent = true;
    var prev = st.log.filter(function (m) { return (m.r === 'u' && !m.g) || m.r === 'a'; });
    prev = prev.slice(0, Math.max(0, prev.length - 1)); /* the newest user message is sent normally */
    if (!prev.length) return '';
    var s = prev.slice(-8).map(function (m) { return (m.r === 'u' ? 'Visitor: ' : 'Assistant: ') + m.x.replace(/\s+/g, ' ').slice(0, 300); }).join('\n');
    return 'Earlier in this chat, on another page of the site:\n' + s.slice(-2200);
  }

  /* ---------- lead form ---------- */
  var uid = 0;
  function leadForm(summary, topic, prefill) {
    prefill = prefill || {};
    uid++;
    var id = 'NccL' + uid;
    var f = el('form', 'ncc-lead', { novalidate: '', 'aria-labelledby': id + 't', 'data-topic': topic || 'question', 'data-pkg': prefill.pkg || '', 'data-t': String(Date.now()) });
    var msg = prefill.message != null ? prefill.message : (summary ? t.summary + ': ' + summary : '');
    f.innerHTML =
      '<h3 class="ncc-lead__t" id="' + id + 't">' + esc(t.fTitle) + '</h3>' +
      '<p class="ncc-lead__i">' + esc(t.fIntro) + '</p>' +
      field(id + 'n', 'name', t.fName, 'text', 'name', true, prefill.name) +
      field(id + 'e', 'email', t.fEmail, 'email', 'email', true, prefill.email) +
      field(id + 'p', 'phone', t.fPhone, 'tel', 'tel', false, prefill.phone) +
      field(id + 'b', 'business', t.fBiz, 'text', 'organization', false, prefill.business) +
      '<div class="ncc-f"><label for="' + id + 'm">' + esc(t.fMsg) + '</label><textarea id="' + id + 'm" name="message" rows="4" maxlength="2000" required aria-describedby="' + id + 'm-e">' + esc(msg) + '</textarea><span class="ncc-err" id="' + id + 'm-e"></span></div>' +
      '<div class="ncc-hp" aria-hidden="true"><input type="text" name="fax" tabindex="-1" autocomplete="off"></div>' +
      '<label class="ncc-ck"><input type="checkbox" name="consent" required aria-describedby="' + id + 'c-e"' + (prefill.consent ? ' checked' : '') + '><span>' + esc(t.fConsent) + ' <a href="' + esc(C.privacy || (ROOT + '/pages/privacy-policy')) + '">' + esc(t.privacy) + '</a></span></label>' +
      '<span class="ncc-err" id="' + id + 'c-e"></span>' +
      '<label class="ncc-ck"><input type="checkbox" name="marketing"' + (prefill.marketing ? ' checked' : '') + '><span>' + esc(t.fMkt) + '</span></label>' +
      '<div class="ncc-lead__a"><button class="ncc-btn" type="submit">' + esc(t.fSend) + '</button><button class="ncc-link" type="button" data-ncc-back>' + esc(t.fBack) + '</button></div>' +
      '<p class="ncc-lead__s" role="status" aria-live="polite"></p>';
    f.addEventListener('submit', submitLead);
    f.querySelector('[data-ncc-back]').addEventListener('click', function () { f.remove(); input.focus(); });
    f.addEventListener('input', function (e) { var er = e.target.getAttribute('aria-describedby'); if (er) { var x = d.getElementById(er); if (x) x.textContent = ''; e.target.removeAttribute('aria-invalid'); } });
    return f;
  }
  function field(id, name, label, type, ac, req, val) {
    return '<div class="ncc-f"><label for="' + id + '">' + esc(label) + '</label><input id="' + id + '" name="' + name + '" type="' + type + '" autocomplete="' + ac + '"' + (req ? ' required' : '') + ' maxlength="200" aria-describedby="' + id + '-e" value="' + esc(val || '') + '"><span class="ncc-err" id="' + id + '-e"></span></div>';
  }
  function readLead(f) {
    var g = function (n) { var x = f.elements[n]; return x ? (x.type === 'checkbox' ? x.checked : x.value) : ''; };
    return { name: g('name'), email: g('email'), phone: g('phone'), business: g('business'), message: g('message'), consent: g('consent'), marketing: g('marketing'), topic: f.getAttribute('data-topic'), pkg: f.getAttribute('data-pkg'), summary: '' };
  }
  function showLead(topic, summary, extra) {
    var old = logEl.querySelector('.ncc-lead');
    if (old) { old.remove(); }
    var f = leadForm(summary, topic, extra || {});
    logEl.appendChild(f);
    if (panel.hidden) openPanel(false);
    setTimeout(function () { f.scrollIntoView({ block: 'start', behavior: 'smooth' }); var n = f.querySelector('input[name="name"]'); if (n) n.focus({ preventScroll: true }); }, 60);
  }
  function errOn(f, name, msg) {
    var x = f.elements[name]; if (!x) return;
    x.setAttribute('aria-invalid', 'true');
    var e = d.getElementById(x.getAttribute('aria-describedby')); if (e) e.textContent = msg;
  }
  function submitLead(e) {
    e.preventDefault();
    var f = e.currentTarget, v = readLead(f), bad = null;
    f.querySelectorAll('.ncc-err').forEach(function (x) { x.textContent = ''; });
    if (!v.name.trim()) { errOn(f, 'name', t.fReq); bad = bad || 'name'; }
    if (!v.email.trim()) { errOn(f, 'email', t.fReq); bad = bad || 'email'; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) { errOn(f, 'email', t.fBadEmail); bad = bad || 'email'; }
    if (!v.message.trim()) { errOn(f, 'message', t.fReq); bad = bad || 'message'; }
    if (!v.consent) { errOn(f, 'consent', t.fNeedConsent); bad = bad || 'consent'; }
    if (bad) { f.elements[bad].focus(); return; }
    if (f.elements.fax.value) return; /* bot */
    var btn = f.querySelector('.ncc-btn'), s = f.querySelector('.ncc-lead__s');
    btn.disabled = true; btn.textContent = t.fSending;
    var transcript = st.log.filter(function (m) { return m.r === 'u' || m.r === 'a'; }).slice(-12)
      .map(function (m) { return (m.r === 'u' ? 'Visitor: ' : 'AI: ') + m.x.replace(/\s+/g, ' ').slice(0, 400); }).join('\n');
    var body = v.message.trim() + (transcript ? '\n\n--- AI chat (last messages) ---\n' + transcript : '');
    var data = new URLSearchParams();
    data.append('form_type', 'contact'); data.append('utf8', '✓');
    data.append('contact[Form]', 'AI chat (' + (v.topic || 'question') + ')');
    data.append('contact[name]', v.name.trim());
    data.append('contact[email]', v.email.trim());
    if (v.phone.trim()) data.append('contact[Phone]', v.phone.trim());
    if (v.business.trim()) data.append('contact[Business]', v.business.trim());
    if (v.pkg && v.pkg !== 'none') data.append('contact[Package]', v.pkg);
    data.append('contact[Language]', st.lang.toUpperCase());
    data.append('contact[Page]', location.pathname);
    data.append('contact[Privacy]', 'Agreed');
    data.append('contact[Marketing emails]', v.marketing ? 'Yes, opted in' : 'No');
    data.append('contact[body]', body.slice(0, 5000));
    fetch(ROOT + '/contact', { method: 'POST', body: data, credentials: 'same-origin', headers: { 'Accept': 'text/html' } })
      .then(function (r) {
        /* Shopify or Cloudflare wants a bot check: only a normal page post can show it to the visitor. */
        if (/\/challenge/.test(r.url) || r.headers.get('cf-mitigated') || r.status === 403 || r.status === 429) return 'challenge';
        if (r.ok && /contact_posted=true/.test(r.url)) return 'ok';
        return r.text().then(function (h) { return /posted_successfully|contact_posted=true|data-st-ok/.test(h) ? 'ok' : 'err'; });
      })
      .catch(function () { return 'err'; })
      .then(function (res) {
        if (res === 'ok') {
          if (v.marketing) klaviyo(v);
          var done = el('div', 'ncc-done', { role: 'status', tabindex: '-1' });
          done.innerHTML = '<strong>' + esc(t.sent) + '</strong><p>' + esc(t.fOk) + '</p>';
          f.replaceWith(done); done.focus({ preventScroll: false });
          st.log.push({ r: 'n', x: t.fOk, k: 'ok' }); save();
          if (wsState === 'open') sendRaw({ type: 'contextual_update', text: 'The visitor has now sent the contact form. The team will reply by email.' });
        } else if (res === 'challenge') {
          s.textContent = t.fChallenge;
          if (v.marketing) klaviyo(v);
          nativeSubmit(data);
        } else {
          btn.disabled = false; btn.textContent = t.fSend;
          s.innerHTML = esc(t.fErr) + ' <a href="' + esc(C.contact || (ROOT + '/pages/contact')) + '">' + esc(t.fContact) + '</a>';
        }
      });
  }
  /* Shopify asked for a bot check: send the same data with a normal form post so the visitor can answer it. */
  function nativeSubmit(data) {
    var nf = el('form', '', { method: 'post', action: ROOT + '/contact#ncc-sent', 'accept-charset': 'UTF-8' });
    nf.hidden = true;
    data.forEach(function (val, key) { var i = el('input', '', { type: 'hidden', name: key }); i.value = val; nf.appendChild(i); });
    d.body.appendChild(nf);
    setTimeout(function () { nf.submit(); }, 900);
  }
  function klaviyo(v) {
    try {
      var k = w.klaviyo || (w._learnq = w._learnq || []);
      var props = { email: v.email.trim(), first_name: v.name.trim().split(/\s+/)[0], 'NC AI chat lead': true, 'NC marketing consent': 'yes, AI chat form, ' + new Date().toISOString().slice(0, 10), 'NC language': st.lang };
      if (k.push) { k.push(['identify', props]); k.push(['track', 'NC AI chat lead', { topic: v.topic, package: v.pkg || '', language: st.lang, page: location.pathname }]); }
      if (C.klaviyoList && C.klaviyoCompany) {
        fetch('https://a.klaviyo.com/client/subscriptions?company_id=' + encodeURIComponent(C.klaviyoCompany), {
          method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/vnd.api+json', 'revision': '2025-01-15' },
          body: JSON.stringify({ data: { type: 'subscription', attributes: { custom_source: 'NEONCUT AI chat', profile: { data: { type: 'profile', attributes: { email: v.email.trim(), subscriptions: { email: { marketing: { consent: 'SUBSCRIBED' } } } } } } }, relationships: { list: { data: { type: 'list', id: C.klaviyoList } } } } })
        }).catch(function () {});
      }
    } catch (e) {}
  }

  /* ---------- keep clear of the cookie banners (the site's own and Shopify's) ---------- */
  var CK = '[data-nc-cookies], #shopify-pc__banner', watched = [], liftQ = false, engaged = false;
  function lift() {
    liftQ = false;
    var px = 0, vh = w.innerHeight, vw = w.innerWidth;
    d.querySelectorAll(CK).forEach(function (ck) {
      if (ck.hidden || !ck.getClientRects().length) return;
      var cs = w.getComputedStyle(ck); if (cs.visibility === 'hidden' || cs.display === 'none') return;
      var r = ck.getBoundingClientRect();
      if (r.height && r.top < vh && r.bottom > vh - 100 && r.right > vw - 120) px = Math.max(px, vh - r.top + 12);
    });
    root.style.setProperty('--ncc-lift', Math.round(px) + 'px');
    /* On phones a lifted launcher would cover page buttons, so it waits until the cookie choice is made. */
    var wait = px > 0 && vw < 600 && !engaged && !st.log.length;
    launch.style.visibility = wait ? 'hidden' : '';
  }
  function queueLift() { if (!liftQ) { liftQ = true; (w.requestAnimationFrame || setTimeout)(lift); } }
  function watchBanners() {
    d.querySelectorAll(CK).forEach(function (el) {
      if (watched.indexOf(el) > -1 || !('MutationObserver' in w)) return;
      watched.push(el);
      new MutationObserver(queueLift).observe(el, { attributes: true, attributeFilter: ['hidden', 'class', 'style', 'aria-hidden'] });
    });
  }
  watchBanners();
  if ('MutationObserver' in w) new MutationObserver(function () { watchBanners(); queueLift(); }).observe(d.body, { childList: true });
  d.addEventListener('visitorConsentCollected', function () { setTimeout(lift, 400); });
  w.addEventListener('resize', queueLift, { passive: true });

  /* ---------- boot ---------- */
  paintTexts();
  renderHistory();
  if (/[?&]contact_posted=true/.test(location.search) && location.hash === '#ncc-sent') {
    note(t.fOk, 'ok'); st.log.push({ r: 'n', x: t.fOk, k: 'ok' }); save(); openPanel(false);
  } else if (st.reopen && !isPhone()) {
    st.reopen = false; save(); openPanel(false);
  } else if (st.log.length && !st.open) {
    $('.ncc-launch__dot').hidden = true;
  }
  var shown = false, waits = 0;
  function reveal() {
    if (shown) return;
    if (!getComputedStyle(root).getPropertyValue('--ncc-red') && waits++ < 100) { setTimeout(reveal, 100); return; }
    shown = true; root.style.position = ''; root.style.visibility = '';
    root.classList.add('is-ready'); lift();
  }
  reveal();
  setTimeout(function () { watchBanners(); lift(); }, 400); setTimeout(function () { watchBanners(); lift(); }, 2500); setTimeout(function () { watchBanners(); lift(); }, 6000);
  w.NCChatOpen = function (topic) { openPanel(); if (topic === 'human') showLead('human', ''); };
})();

/* 18.12.2026 final QA: on phones the chat launcher steps aside while it would cover a button, a form field or a focused input */
(function () {
  var d = document, w = window, root = null, q = false, list = null, lt = 0;
  var SEL = '.st-btn, .nc-btn, .button, button:not(.st-qa__btn), [role="button"], input:not([type="hidden"]), select, textarea, label[class*="chip"]';
  function check() { q = false; root = root || d.querySelector('.ncc'); var l = root && root.querySelector('.ncc-launch'); if (!l) return;
    var hide = false, a = d.activeElement;
    if (w.innerWidth < 1366 && !root.classList.contains('is-open') && a !== l) {
      if (a && a.matches && !root.contains(a) && a.matches('input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]), textarea, select')) hide = true;
      var r = l.getBoundingClientRect(), dy = 0;
      if (!hide && r.width) {
        try { var m = w.getComputedStyle(l).transform; if (m && m !== 'none' && w.DOMMatrixReadOnly) dy = new w.DOMMatrixReadOnly(m).m42; } catch (e) {}
        var T = r.top - dy - 4, B = r.bottom - dy + 4, L = r.left - 4, R = r.right + 4, now = Date.now();
        if (!list || now - lt > 1000) { list = d.querySelectorAll(SEL); lt = now; }
        for (var i = 0; i < list.length && !hide; i++) { var e = list[i]; if (root.contains(e)) continue; var o = e.getBoundingClientRect();
          if (Math.min(o.right, R) - Math.max(o.left, L) > 6 && Math.min(o.bottom, B) - Math.max(o.top, T) > 6) { var cs = w.getComputedStyle(e); if (cs.visibility !== 'hidden' && +cs.opacity > 0.05) hide = true; } } } }
    root.classList.toggle('ncc-dodge', hide); }
  function queue() { if (!q) { q = true; (w.requestAnimationFrame || setTimeout)(check); } }
  w.addEventListener('scroll', queue, { passive: true }); w.addEventListener('resize', queue, { passive: true });
  d.addEventListener('focusin', queue); d.addEventListener('focusout', function () { setTimeout(queue, 60); }); d.addEventListener('click', function () { setTimeout(queue, 320); }); setTimeout(queue, 900);
})();

/* 19.12.2026 Up to 1365px the launcher steps aside while the visitor scrolls down through content, and comes back on scroll up or near the top. */
(() => {
  const mq = matchMedia('(max-width: 1365px)'), root = document.documentElement;
  let y = scrollY, raf = 0;
  addEventListener('scroll', () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const n = scrollY, d = n - y;
      if (Math.abs(d) < 8) return;
      y = n;
      root.classList.toggle('ncc-away', mq.matches && d > 0 && n > 240);
    });
  }, { passive: true });
})();
