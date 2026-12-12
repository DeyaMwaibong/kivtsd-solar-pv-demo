/* ITF-SUPA U04 engine · ITF-CK · ES5 vanilla · no fetch/storage/imports · file:// safe.
   Colour lives only in CSS custom properties: the chassis injects --itf-* tokens from
   registry/clients/itf/brand.json; this engine's root-class token block aliases them.
   Danna-kawai, wuraren taɓawa >=64px, ana iya amfani da madannai (ainhin buttons), launi ba shi ne kawai alama ba. */
(function () {
  'use strict';
  var ENGINE_ID = 'ITF-CK';
  var ROOT = 'itf-ck-root';
  var screen = null, pd = {}, rootEl = null, state = {};

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  function esc(s) {
    if (s === null || s === undefined) return '';
    var d = document.createElement('div'); d.textContent = String(s); return d.innerHTML;
  }
  function mkBtn(cls, label) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = cls;
    if (label !== undefined) b.innerHTML = label;
    return b;
  }

  /* ── token block: every colour aliased from chassis-injected --itf-* vars, zero hex ── */
  var TOKEN_CSS = '.' + ROOT + '{' +
    '--t-primary:var(--itf-primary);--t-primary-dark:var(--itf-primary-dark);' +
    '--t-accent:var(--itf-accent);--t-accent-deep:var(--itf-accent-deep);--t-accent-soft:var(--itf-accent-soft);' +
    '--t-surface:var(--itf-surface);--t-ink:var(--itf-ink);--t-success:var(--itf-success);' +
    '--t-danger:var(--itf-danger);--t-warning:var(--itf-warning);--t-info:var(--itf-info);' +
    '--t-paper:var(--itf-paper);--t-line:var(--itf-line);--t-muted:var(--itf-muted);' +
    '--t-primary-rgb:var(--itf-primary-rgb);--t-accent-rgb:var(--itf-accent-rgb);' +
    '--t-ink-rgb:var(--itf-ink-rgb);--t-paper-rgb:var(--itf-paper-rgb);' +
    '--t-success-rgb:var(--itf-success-rgb);--t-danger-rgb:var(--itf-danger-rgb);' +
    '--t-font:var(--itf-font);}';

  var BASE_CSS = [
    '.' + ROOT + '{position:relative;width:1280px;height:720px;overflow:hidden;background:var(--t-surface);',
    'font-family:var(--t-font);color:var(--t-ink);-webkit-font-smoothing:antialiased;user-select:none;}',
    '.' + ROOT + ' *,.' + ROOT + ' *::before,.' + ROOT + ' *::after{box-sizing:border-box;margin:0;padding:0;}',
    /* header band */
    '.ihdr{position:absolute;top:0;left:0;right:0;height:148px;z-index:2;',
    'background:linear-gradient(135deg,var(--t-primary) 0%,var(--t-primary-dark) 100%);',
    'display:flex;flex-direction:column;justify-content:flex-end;padding:0 44px 18px;}',
    '.ihdr .eyebrow{display:flex;align-items:center;gap:10px;margin-bottom:8px;}',
    '.ihdr .eyebrow .line{width:30px;height:2px;background:var(--t-accent);border-radius:1px;}',
    '.ihdr .eyebrow span{font-size:11px;font-weight:800;letter-spacing:2.2px;text-transform:uppercase;color:var(--t-accent-soft);}',
    '.ihdr h2{font-size:28px;font-weight:800;color:var(--t-paper);line-height:1.15;letter-spacing:-.2px;}',
    '.ihdr p{font-size:13.5px;color:rgba(var(--t-paper-rgb),.8);margin-top:5px;font-weight:500;}',
    /* body + footer */
    '.ibody{position:absolute;top:148px;left:0;right:0;bottom:58px;padding:18px 44px;display:flex;gap:22px;z-index:1;}',
    '.icol{flex:1;min-width:0;display:flex;flex-direction:column;gap:12px;}',
    '.ifoot{position:absolute;left:0;right:0;bottom:0;height:58px;z-index:3;display:flex;align-items:center;gap:14px;',
    'padding:0 44px;border-top:1px solid var(--t-line);background:var(--t-paper);}',
    '.ifoot .bar{width:190px;height:6px;border-radius:3px;background:var(--t-line);overflow:hidden;flex-shrink:0;}',
    '.ifoot .bar i{display:block;height:100%;width:0;border-radius:3px;background:linear-gradient(90deg,var(--t-accent),var(--t-primary));transition:width .4s ease;}',
    '.ifoot .count{font-size:13px;font-weight:700;color:var(--t-muted);flex-shrink:0;}',
    '.ifoot .msg{flex:1;text-align:right;font-size:13px;font-weight:600;color:var(--t-muted);}',
    '.ifoot .msg.ready{color:var(--t-success);font-weight:800;}',
    /* image panel + branded placeholder (plates arrive later — never a broken icon) */
    '.iimg{position:relative;flex-shrink:0;border-radius:16px;overflow:hidden;border:1px solid var(--t-line);',
    'background:linear-gradient(150deg,var(--t-primary) 0%,var(--t-primary-dark) 100%);box-shadow:0 4px 18px rgba(var(--t-ink-rgb),.10);}',
    '.iimg img.photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;}',
    '.iimg .ph{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:11px;padding:24px;text-align:center;}',
    '.iimg .ph img.mark{height:60px;width:auto;background:var(--t-paper);border-radius:12px;padding:6px;}',
    '.iimg .ph .ph-name{font-size:12px;font-weight:800;letter-spacing:1.8px;color:var(--t-paper);text-transform:uppercase;}',
    '.iimg .ph .ph-alt{font-size:13px;line-height:1.5;color:rgba(var(--t-paper-rgb),.88);max-width:330px;}',
    '.iimg .ph .ph-tag{font-size:10.5px;font-weight:700;color:var(--t-accent-soft);border:1px solid rgba(var(--t-paper-rgb),.35);border-radius:999px;padding:5px 12px;letter-spacing:.6px;}',
    /* katuna, maɓallai, chips, bayanin amsa na gama-gari */
    '.icard{background:var(--t-paper);border:1.5px solid var(--t-line);border-radius:14px;box-shadow:0 2px 10px rgba(var(--t-ink-rgb),.05);}',
    '.inum{width:34px;height:34px;border-radius:50%;background:var(--t-accent-soft);color:var(--t-accent-deep);',
    'font-weight:800;font-size:15px;display:flex;align-items:center;justify-content:center;flex-shrink:0;}',
    '.ibtn{min-height:64px;min-width:64px;border:none;border-radius:12px;background:var(--t-primary);color:var(--t-paper);',
    'font-family:inherit;font-size:15px;font-weight:800;padding:10px 24px;cursor:pointer;transition:filter .15s,opacity .15s;}',
    '.ibtn:hover:not(:disabled){filter:brightness(1.08);}',
    '.ibtn:disabled{opacity:.45;cursor:not-allowed;}',
    '.ibtn.alt{background:var(--t-accent);}',
    '.ibtn.ghost{background:var(--t-paper);color:var(--t-primary-dark);border:1.5px solid var(--t-line);}',
    '.ibtn.warn{background:var(--t-accent-soft);color:var(--t-accent-deep);border:1.5px solid var(--t-accent);}',
    '.ifb{border-radius:12px;padding:10px 16px;font-size:13.5px;line-height:1.45;background:var(--t-paper);border:1.5px solid var(--t-line);color:var(--t-ink);}',
    '.ifb.good{border-color:var(--t-success);background:rgba(var(--t-success-rgb),.09);}',
    '.ifb.bad{border-color:var(--t-danger);background:rgba(var(--t-danger-rgb),.07);}',
    '.ifb.warn{border-color:var(--t-warning);background:var(--t-accent-soft);}',
    '.ifb b.ok{color:var(--t-success);} .ifb b.no{color:var(--t-danger);} .ifb b.wr{color:var(--t-accent-deep);}',
    '.itag{display:inline-flex;align-items:center;gap:7px;font-size:11px;font-weight:800;letter-spacing:.8px;text-transform:uppercase;',
    'color:var(--t-accent-deep);background:var(--t-accent-soft);border:1px solid var(--t-line);border-radius:999px;padding:5px 12px;}',
    /* entrance */
    '@keyframes itfFadeUp{from{opacity:0;transform:translateY(14px);}to{opacity:1;transform:translateY(0);}}',
    '@keyframes itfFadeIn{from{opacity:0;}to{opacity:1;}}',
    '.ihdr{animation:itfFadeIn .45s ease both;}',
    '.ibody{animation:itfFadeUp .55s ease .12s both;}',
    '.ifoot{animation:itfFadeIn .5s ease .25s both;}'
  ].join('');

  function injectCss(extra) {
    var st = document.createElement('style');
    st.textContent = TOKEN_CSS + BASE_CSS + (extra || '');
    rootEl.appendChild(st);
  }
  function initBase(container, s) {
    screen = s || {};
    pd = screen.plateData || {};
    rootEl = container;
    rootEl.className = 'widget-inner ' + ROOT;
    rootEl.innerHTML = '';
  }
  function header(eyebrowText) {
    var h = el('div', 'ihdr');
    var eb = el('div', 'eyebrow');
    eb.appendChild(el('div', 'line'));
    eb.appendChild(el('span', null, esc(eyebrowText)));
    h.appendChild(eb);
    h.appendChild(el('h2', null, esc(screen.title || '')));
    h.appendChild(el('p', null, esc(pd.lead || screen.lead || '')));
    rootEl.appendChild(h);
    return h;
  }
  /* branded image panel; on load failure the placeholder stays — tasteful, never broken */
  function imagePanel(width, altText) {
    var wrap = el('div', 'iimg');
    wrap.style.width = width + 'px';
    var ph = el('div', 'ph');
    var mark = el('img', 'mark');
    mark.src = 'brand/kivtsd-logo.png';
    mark.alt = 'Alamar KIVTSD';
    mark.addEventListener('error', function () { mark.style.display = 'none'; });
    ph.appendChild(mark);
    ph.appendChild(el('div', 'ph-name', 'KIVTSD — Solar Training Bay'));
    ph.appendChild(el('div', 'ph-alt', esc(altText || screen.title || 'Wurin horon Solar PV')));
    ph.appendChild(el('div', 'ph-tag', 'Allon horo zai iso nan ba da jimawa ba'));
    wrap.appendChild(ph);
    if (pd.image) {
      var img = el('img', 'photo');
      img.alt = esc(altText || screen.title || 'Allon horo');
      img.addEventListener('error', function () { if (img.parentNode) img.parentNode.removeChild(img); });
      img.src = pd.image;
      wrap.appendChild(img);
    }
    return wrap;
  }
  function footer() {
    var f = el('div', 'ifoot');
    var bar = el('div', 'bar'); bar.appendChild(el('i'));
    var count = el('div', 'count', '0 / 0');
    var msg = el('div', 'msg', '');
    f.appendChild(bar); f.appendChild(count); f.appendChild(msg);
    rootEl.appendChild(f);
    return {
      set: function (n, total, text, ready) {
        bar.firstChild.style.width = (total ? Math.round(n / total * 100) : 0) + '%';
        count.textContent = n + ' / ' + total;
        msg.textContent = text || '';
        msg.className = 'msg' + (ready ? ' ready' : '');
      }
    };
  }
  function complete(score) {
    try {
      rootEl.dispatchEvent(new CustomEvent('sagacia:complete', {
        bubbles: true,
        detail: { widgetId: ENGINE_ID, screenId: screen.id, score: score, maxScore: 100 }
      }));
    } catch (e) { /* CustomEvent unavailable — non-fatal */ }
  }
  function getState() {
    return { engine: ENGINE_ID, screenId: screen ? screen.id : null, state: state };
  }
  function reset() { if (rootEl && screen) init(rootEl, screen); }  /* ── ITF-CK: gwajin ilimi · choice/multi/sequence · yunkuri:2 · gyaran ilimi na musamman ·
     atisaye kawai — BA shaidar ƙwarewa ba a fili ── */
  var EXTRA_CSS = [
    '.ck-col{flex:1;min-width:0;display:flex;flex-direction:column;gap:10px;}',
    '.ck-toprow{display:flex;align-items:center;gap:10px;flex-shrink:0;}',
    '.ck-attempt{font-size:11.5px;font-weight:800;color:var(--t-primary-dark);background:rgba(var(--t-primary-rgb),.08);',
    'border:1px solid rgba(var(--t-primary-rgb),.3);border-radius:999px;padding:5px 13px;}',
    '.ck-note{margin-left:auto;font-size:11px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;color:var(--t-info);',
    'border:1.5px solid var(--t-info);border-radius:999px;padding:5px 13px;background:var(--t-paper);}',
    '.ck-q{font-size:16.5px;font-weight:800;color:var(--t-ink);line-height:1.35;flex-shrink:0;}',
    '.ck-q .qh{display:block;font-size:12px;font-weight:600;color:var(--t-muted);font-style:italic;margin-top:3px;}',
    '.ck-opts{display:grid;grid-template-columns:1fr 1fr;gap:8px;flex-shrink:0;}',
    '.ck-opt{min-height:72px;display:flex;align-items:center;gap:11px;text-align:left;background:var(--t-paper);border:1.5px solid var(--t-line);',
    'border-radius:12px;padding:9px 15px;font-family:inherit;font-size:13.5px;font-weight:600;color:var(--t-ink);cursor:pointer;line-height:1.35;transition:all .15s;}',
    '.ck-opt:hover:not(:disabled){border-color:var(--t-primary);}',
    '.ck-opt .om{width:26px;height:26px;border-radius:8px;border:2px solid var(--t-line);flex-shrink:0;display:flex;align-items:center;justify-content:center;',
    'font-size:12px;font-weight:800;color:var(--t-muted);}',
    '.ck-opt.selected{border-color:var(--t-primary);background:rgba(var(--t-primary-rgb),.07);}',
    '.ck-opt.selected .om{border-color:var(--t-primary);background:var(--t-primary);color:var(--t-paper);}',
    '.ck-opt.correct-reveal{border-color:var(--t-success);background:rgba(var(--t-success-rgb),.09);}',
    '.ck-opt.correct-reveal .om{border-color:var(--t-success);background:var(--t-success);color:var(--t-paper);}',
    '.ck-opt.wrong-reveal{border-color:var(--t-danger);background:rgba(var(--t-danger-rgb),.07);}',
    '.ck-opt.wrong-reveal .om{border-color:var(--t-danger);background:var(--t-danger);color:var(--t-paper);}',
    '.ck-opt:disabled{cursor:default;}',
    '.ck-slots{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;flex-shrink:0;}',
    '.ck-slot{min-height:88px;border:2px dashed var(--t-line);border-radius:11px;background:var(--t-paper);padding:7px 9px;cursor:pointer;',
    'font-family:inherit;display:flex;flex-direction:column;gap:5px;align-items:flex-start;text-align:left;}',
    '.ck-slot .sn{width:24px;height:24px;border-radius:50%;background:var(--t-accent-soft);color:var(--t-accent-deep);font-size:12px;font-weight:800;',
    'display:flex;align-items:center;justify-content:center;flex-shrink:0;}',
    '.ck-slot.filled{border-style:solid;border-color:var(--t-primary);}',
    '.ck-slot.filled .sn{background:var(--t-primary);color:var(--t-paper);}',
    '.ck-slot .st{font-size:11.5px;font-weight:700;color:var(--t-ink);line-height:1.3;}',
    '.ck-slot .st.empty{color:var(--t-muted);font-weight:600;font-style:italic;}',
    '.ck-pool{display:flex;flex-wrap:wrap;gap:8px;flex-shrink:0;}',
    '.ck-chip{min-height:64px;border-radius:11px;border:1.5px solid var(--t-line);background:var(--t-paper);font-family:inherit;font-size:12.5px;',
    'font-weight:700;color:var(--t-ink);padding:8px 14px;cursor:pointer;line-height:1.3;}',
    '.ck-chip:hover{border-color:var(--t-accent);background:var(--t-accent-soft);}',
    '.ck-fb{flex-shrink:0;display:none;align-items:center;}',
    '.ck-fb.show{display:flex;}',
    '.ck-nav{display:flex;gap:10px;flex-shrink:0;margin-top:auto;}',
    '.ck-nav .ibtn{min-height:64px;font-size:14px;}',
    '.ck-nav .spacer{flex:1;}',
    '.ck-results{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;}',
    '.ck-score{width:118px;height:118px;border-radius:50%;background:var(--t-primary);color:var(--t-paper);display:flex;flex-direction:column;',
    'align-items:center;justify-content:center;font-size:30px;font-weight:800;box-shadow:0 8px 24px rgba(var(--t-ink-rgb),.18);}',
    '.ck-score small{font-size:12.5px;font-weight:700;opacity:.85;}',
    '.ck-rmsg{font-size:18px;font-weight:800;color:var(--t-primary-dark);}',
    '.ck-rlist{display:flex;gap:9px;}',
    '.ck-ritem{width:170px;background:var(--t-paper);border:1.5px solid var(--t-line);border-radius:11px;padding:9px 12px;font-size:12px;',
    'font-weight:700;color:var(--t-ink);display:flex;align-items:center;gap:8px;text-align:left;}',
    '.ck-ritem .rk{font-size:15px;font-weight:800;flex-shrink:0;}',
    '.ck-ritem.ok .rk{color:var(--t-success);} .ck-ritem.no .rk{color:var(--t-danger);}',
    '.ck-disclaimer{max-width:820px;font-size:13px;line-height:1.5;color:var(--t-accent-deep);background:var(--t-accent-soft);',
    'border:1.5px solid var(--t-accent);border-radius:12px;padding:11px 18px;font-weight:600;}'
  ].join('');

  function init(container, s) {
    initBase(container, s);
    var items = pd.items || [];
    var maxAttempts = pd.attempts || 2;
    state = { idx: 0, used: 0, results: [], sel: [], order: [], phase: 'answer' };
    injectCss(EXTRA_CSS);
    header('Gwajin Ilimi · ' + (screen.ck || 'CK') + ' · atisaye kawai');
    var body = el('div', 'ibody');
    var col = el('div', 'ck-col');
    body.appendChild(col);
    rootEl.appendChild(body);
    var foot = footer();

    function normType(t) { return t === 'multiselect' ? 'multi' : t; }

    function paint() {
      col.innerHTML = '';
      if (state.idx >= items.length) { paintResults(); return; }
      var item = items[state.idx];
      var t = normType(item.type);
      var resolved = state.phase === 'resolved';

      var top = el('div', 'ck-toprow');
      top.appendChild(el('div', 'ck-attempt', 'Tambaya ' + (state.idx + 1) + ' cikin ' + items.length + ' · yunkuri ' + Math.min(state.used + 1, maxAttempts) + ' cikin ' + maxAttempts));
      top.appendChild(el('div', 'ck-note', 'Atisaye — ba shaidar ƙwarewa ba'));
      col.appendChild(top);

      var q = el('div', 'ck-q', esc(item.text));
      if (t === 'multi') q.appendChild(el('span', 'qh', 'Zaɓi duk waɗanda suka dace, sannan ka danna Duba amsa.'));
      if (t === 'sequence') q.appendChild(el('span', 'qh', 'Danna matakai cikin gurabe masu lamba, sannan ka danna Duba tsari.'));
      col.appendChild(q);

      var fb = el('div', 'ifb ck-fb');
      var nav = el('div', 'ck-nav');

      if (t === 'choice' || t === 'multi') {
        var opts = el('div', 'ck-opts');
        item.options.forEach(function (op, i) {
          var cls = 'ck-opt';
          var isSel = state.sel.indexOf(i) >= 0;
          if (resolved) {
            var isAns = (t === 'choice') ? (i === item.answer) : (item.answer.indexOf(i) >= 0);
            if (isAns) cls += ' correct-reveal';
            else if (isSel) cls += ' wrong-reveal';
          } else if (isSel) cls += ' selected';
          var b = mkBtn(cls);
          b.setAttribute('data-idx', String(i));
          b.appendChild(el('div', 'om', String.fromCharCode(65 + i)));
          b.appendChild(el('span', null, esc(op)));
          if (resolved) b.disabled = true;
          else b.addEventListener('click', function () {
            if (t === 'choice') { state.sel = [i]; judge(); }
            else {
              var p = state.sel.indexOf(i);
              if (p >= 0) state.sel.splice(p, 1); else state.sel.push(i);
              paint();
            }
          });
          opts.appendChild(b);
        });
        col.appendChild(opts);
      } else if (t === 'sequence') {
        var slots = el('div', 'ck-slots');
        for (var p = 0; p < item.items.length; p++) {
          (function (pos) {
            var filled = pos < state.order.length;
            var b = mkBtn('ck-slot' + (filled ? ' filled' : ''));
            b.appendChild(el('div', 'sn', String(pos + 1)));
            b.appendChild(el('div', 'st' + (filled ? '' : ' empty'), filled ? esc(item.items[state.order[pos]]) : 'Danna mataki'));
            if (filled && !resolved) b.addEventListener('click', function () { state.order.splice(pos, 1); paint(); });
            slots.appendChild(b);
          })(p);
        }
        col.appendChild(slots);
        var pool = el('div', 'ck-pool');
        item.items.forEach(function (it, i) {
          if (state.order.indexOf(i) >= 0) return;
          var b = mkBtn('ck-chip', esc(it));
          b.addEventListener('click', function () {
            if (state.order.length < item.items.length) { state.order.push(i); paint(); }
          });
          pool.appendChild(b);
        });
        col.appendChild(pool);
      }

      col.appendChild(fb);
      col.appendChild(nav);

      if (state.phase === 'retry') {
        fb.className = 'ifb ck-fb show bad';
        fb.innerHTML = '<span><b class="no">✕ Ba tukuna.</b> ' + esc(item.feedback || '') + ' <b class="wr">Sake ziyartar wannan ra\'ayi, sannan ka sake gwadawa sau ɗaya.</b></span>';
      } else if (resolved) {
        var ok = state.results[state.idx] === true;
        fb.className = 'ifb ck-fb show ' + (ok ? 'good' : 'bad');
        fb.innerHTML = '<span>' + (ok ? '<b class="ok">✓ Daidai.</b> ' : '<b class="no">✕ An rasa.</b> ') + esc(item.feedback || '') + '</span>';
      }

      var spacer = el('div', 'spacer');
      if (!resolved && (t === 'multi' || t === 'sequence')) {
        var check = mkBtn('ibtn alt', t === 'sequence' ? 'Duba tsari' : 'Duba amsa');
        check.disabled = (t === 'multi' ? state.sel.length === 0 : state.order.length !== item.items.length);
        check.addEventListener('click', judge);
        nav.appendChild(check);
      }
      if (!resolved && t === 'sequence' && state.order.length) {
        var undo = mkBtn('ibtn ghost', '↩ Janye');
        undo.addEventListener('click', function () { state.order.pop(); paint(); });
        nav.appendChild(undo);
      }
      nav.appendChild(spacer);
      if (resolved) {
        var next = mkBtn('ibtn', state.idx === items.length - 1 ? 'Ga makina ▶' : 'Tambaya ta gaba ▶');
        next.addEventListener('click', function () {
          state.idx++; state.used = 0; state.sel = []; state.order = []; state.phase = 'answer';
          paint();
        });
        nav.appendChild(next);
      }
      foot.set(state.idx + (resolved ? 1 : 0), items.length,
        resolved ? 'Karanta ra\'ayin, sannan ka ci gaba.' : 'Amsa da gaskiya — kuskuren gaskiya yana koyarwa fiye da hasashen sa\'a.');
    }

    function judge() {
      var item = items[state.idx];
      var t = normType(item.type);
      var correct = false;
      if (t === 'choice') correct = state.sel[0] === item.answer;
      else if (t === 'multi') correct = JSON.stringify(state.sel.slice().sort()) === JSON.stringify(item.answer.slice().sort());
      else if (t === 'sequence') correct = JSON.stringify(state.order) === JSON.stringify(item.answer);
      state.used++;
      if (correct) {
        state.results[state.idx] = true;
        state.phase = 'resolved';
      } else if (state.used < maxAttempts) {
        state.phase = 'retry';
        state.sel = []; state.order = [];
      } else {
        state.results[state.idx] = false;
        state.phase = 'resolved';
      }
      paint();
    }

    function paintResults() {
      var score = 0;
      for (var i = 0; i < state.results.length; i++) if (state.results[i] === true) score++;
      var pct = items.length ? Math.round(score / items.length * 100) : 0;
      col.innerHTML = '';
      var r = el('div', 'ck-results');
      var badge = el('div', 'ck-score', pct + '%<small>' + score + ' / ' + items.length + '</small>');
      r.appendChild(badge);
      r.appendChild(el('div', 'ck-rmsg', pct >= 80 ? 'Sashe ya zauna a kanka — ka yi kyau.' : 'Giɓin da aka gano yanzu giɓi ne da aka rufe kafin workshop.'));
      var list = el('div', 'ck-rlist');
      items.forEach(function (it, i) {
        var ok = state.results[i] === true;
        list.appendChild(el('div', 'ck-ritem ' + (ok ? 'ok' : 'no'),
          '<span class="rk">' + (ok ? '✓' : '✕') + '</span><span>Q' + (i + 1) + (it.pc ? ' · PC ' + esc(it.pc) : '') + '</span>'));
      });
      r.appendChild(list);
      r.appendChild(el('div', 'ck-disclaimer',
        'Wannan gwajin atisaye ne — BA shaidar ƙwarewarka ba. Ainihin shaidarka ita ce abin da mai tantancewa yake kallon ka yi a workshop, wanda aka rikoda a takardar shaida mai kwanan wata.'));
      var retry = mkBtn('ibtn ghost', '↩ Sake gwajin');
      retry.addEventListener('click', function () {
        state = { idx: 0, used: 0, results: [], sel: [], order: [], phase: 'answer' };
        paint();
      });
      r.appendChild(retry);
      col.appendChild(r);
      foot.set(items.length, items.length, 'An kammala atisaye — ka ɗauki ra\'ayoyin zuwa workshop.', true);
      complete(pct);
    }
    paint();
  }
  window.SAGACIA_WIDGET = { id: ENGINE_ID, init: init, getState: getState, reset: reset };
})();
