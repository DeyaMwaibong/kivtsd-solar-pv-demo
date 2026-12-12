/* ITF-SUPA U04 engine · ITF-HOTSPOT · ES5 vanilla · no fetch/storage/imports · file:// safe.
   Colour lives only in CSS custom properties: the chassis injects --itf-* tokens from
   registry/clients/itf/brand.json; this engine's root-class token block aliases them.
   Danna-kawai, wuraren taɓawa >=64px, ana iya amfani da madannai (ainhin buttons), launi ba shi ne kawai alama ba. */
(function () {
  'use strict';
  var ENGINE_ID = 'ITF-HOTSPOT';
  var ROOT = 'itf-hotspot-root';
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
  function reset() { if (rootEl && screen) init(rootEl, screen); }  /* ── ITF-HOTSPOT: hoto + rect spots[%] + ayyuka · danna ainihin yankin da ya dace ga kowane aiki ── */
  var EXTRA_CSS = [
    '.hs-stage{position:relative;width:730px;flex-shrink:0;border-radius:16px;overflow:hidden;border:1px solid var(--t-line);',
    'background:linear-gradient(150deg,var(--t-primary) 0%,var(--t-primary-dark) 100%);box-shadow:0 4px 18px rgba(var(--t-ink-rgb),.10);}',
    '.hs-stage img.photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;}',
    '.hs-stage .ph{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:20px;}',
    '.hs-stage .ph img.mark{height:54px;width:auto;background:var(--t-paper);border-radius:11px;padding:5px;}',
    '.hs-stage .ph .ph-name{font-size:12px;font-weight:800;letter-spacing:1.8px;color:var(--t-paper);text-transform:uppercase;}',
    '.hs-stage .ph .ph-alt{font-size:12.5px;line-height:1.45;color:rgba(var(--t-paper-rgb),.85);max-width:430px;}',
    '.hs-spot{position:absolute;border:2px dashed rgba(var(--t-paper-rgb),.75);border-radius:10px;background:rgba(var(--t-ink-rgb),.18);',
    'color:var(--t-paper);font-family:inherit;font-size:13.5px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;',
    'text-align:center;padding:4px 8px;line-height:1.25;transition:background .15s,border-color .15s;min-height:64px;min-width:64px;}',
    '.hs-spot:hover{background:rgba(var(--t-accent-rgb),.35);border-color:var(--t-paper);}',
    '.hs-spot.hit{background:rgba(var(--t-success-rgb),.14);border-style:solid;border-color:var(--t-success);cursor:default;}',
    '.hs-q{position:absolute;top:-12px;left:-12px;width:26px;height:26px;border-radius:50%;background:var(--t-accent);color:var(--t-paper);display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800;border:2px solid var(--t-paper);box-shadow:0 2px 6px rgba(var(--t-ink-rgb),.25);}',
    '.hs-tick{position:absolute;top:-14px;right:-14px;width:30px;height:30px;border-radius:50%;background:var(--t-success);color:var(--t-paper);display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:800;border:2px solid var(--t-paper);box-shadow:0 2px 6px rgba(var(--t-ink-rgb),.25);}',
    '.hs-spot.miss{animation:hsShake .4s ease;}',
    '@keyframes hsShake{0%,100%{transform:translateX(0);}25%{transform:translateX(-5px);}75%{transform:translateX(5px);}}',
    '.hs-side{flex:1;min-width:0;display:flex;flex-direction:column;gap:12px;}',
    '.hs-task{padding:14px 18px;border-left:5px solid var(--t-accent);flex-shrink:0;}',
    '.hs-task .tn{font-size:11px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:var(--t-accent-deep);margin-bottom:6px;}',
    '.hs-task .ta{font-size:16px;font-weight:800;color:var(--t-primary-dark);line-height:1.35;}',
    '.hs-fb{flex:1;min-height:0;display:flex;align-items:flex-start;}',
    '.hs-dots{display:flex;gap:8px;flex-shrink:0;align-items:center;}',
    '.hs-dots .hd{width:15px;height:15px;border-radius:50%;background:var(--t-line);}',
    '.hs-dots .hd.done{background:var(--t-success);}',
    '.hs-dots .hd.current{background:var(--t-accent-soft);border:2px solid var(--t-accent-deep);}',
    '.hs-dots .hl{font-size:12px;font-weight:700;color:var(--t-muted);margin-left:6px;}'
  ].join('');

  function init(container, s) {
    initBase(container, s);
    state = { task: 0, misses: 0, done: [] };
    injectCss(EXTRA_CSS);
    header('Sashe na ' + (screen.secN || 4) + ' · Duba Lakabin Na\'ura');
    var body = el('div', 'ibody');

    var stageBox = el('div', 'hs-stage');
    var ph = el('div', 'ph');
    var mark = el('img', 'mark');
    mark.src = 'brand/kivtsd-logo.png'; mark.alt = 'Alamar KIVTSD';
    mark.addEventListener('error', function () { mark.style.display = 'none'; });
    ph.appendChild(mark);
    ph.appendChild(el('div', 'ph-name', 'KIVTSD — Wurin Horon Solar'));
    ph.appendChild(el('div', 'ph-alt', esc(pd.lead || screen.title || 'Lakabin module')));
    stageBox.appendChild(ph);
    if (pd.image) {
      var img = el('img', 'photo');
      img.alt = esc(screen.title || 'Hoton duba lakabin na\'ura');
      img.addEventListener('error', function () { if (img.parentNode) img.parentNode.removeChild(img); });
      img.src = pd.image;
      stageBox.appendChild(img);
    }
    var spots = pd.spots || [], tasks = pd.tasks || [];
    var spotEls = {};
    spots.forEach(function (sp) {
      var b = mkBtn('hs-spot', '<span class="hs-q">?</span>');
      b.setAttribute('data-spot', sp.id);
      b.setAttribute('aria-label', 'Filin lakabi: ' + sp.label);
      b.style.left = sp.x + '%';
      b.style.top = sp.y + '%';
      b.style.width = sp.w + '%';
      b.style.height = sp.h + '%';
      b.addEventListener('click', function () { tap(sp, b); });
      stageBox.appendChild(b);
      spotEls[sp.id] = b;
    });
    body.appendChild(stageBox);

    var side = el('div', 'hs-side');
    var taskCard = el('div', 'icard hs-task');
    var fb = el('div', 'ifb hs-fb', 'Karanta aikin, sannan ka danna ainihin filin da ke kan lakabin wanda ke amsa shi.');
    var dots = el('div', 'hs-dots');
    side.appendChild(taskCard); side.appendChild(fb); side.appendChild(dots);
    body.appendChild(side);
    rootEl.appendChild(body);
    var foot = footer();

    function paintTask() {
      dots.innerHTML = '';
      for (var i = 0; i < tasks.length; i++) {
        var dc = 'hd';
        if (state.done.indexOf(i) >= 0) dc += ' done';
        else if (i === state.task) dc += ' current';
        dots.appendChild(el('div', dc));
      }
      dots.appendChild(el('span', 'hl', 'Aiki ' + Math.min(state.task + 1, tasks.length) + ' cikin ' + tasks.length));
      if (state.task >= tasks.length) {
        taskCard.innerHTML = '<div class="tn">An kammala dubawa</div><div class="ta">An sami an tabbatar da dukkan filaye huɗu ✓</div>';
        fb.className = 'ifb hs-fb good';
        fb.innerHTML = '<span><b class="ok">✓ Kyakkyawan karatu.</b> Ka sami Voc, Isc, Pmax da lakabin bin diddigin na\'urar sarrafawa daidai — haka mai tantancewa zai gwada ka a workshop.</span>';
        foot.set(tasks.length, tasks.length, 'An karanta lakabi daidai, ba kusan-kusan ba.', true);
        complete(Math.max(0, 100 - state.misses * 10));
        return;
      }
      taskCard.innerHTML = '<div class="tn">Aiki ' + (state.task + 1) + ' cikin ' + tasks.length + '</div><div class="ta">' + esc(tasks[state.task].ask) + '</div>';
      foot.set(state.done.length, tasks.length, 'Danna filin da ke amsa aikin.');
    }
    function tap(sp, btn) {
      if (state.task >= tasks.length) return;
      if (state.done.indexOf(state.task) >= 0) return;
      var want = tasks[state.task].spot;
      if (sp.id === want) {
        state.done.push(state.task);
        btn.className = 'hs-spot hit';
        btn.innerHTML = '<span class="hs-tick">✓</span>';
        fb.className = 'ifb hs-fb good';
        fb.innerHTML = '<span><b class="ok">✓ Fili daidai.</b> ' + esc(sp.why) + '</span>';
        state.task++;
        paintTask();
      } else {
        state.misses++;
        fb.className = 'ifb hs-fb bad';
        fb.innerHTML = '<span><b class="no">✕ Wannan ' + esc(sp.label) + ' ne.</b> ' + esc(sp.why) + ' Sake karanta aikin ka danna ainihin filin da yake nema.</span>';
        btn.className += ' miss';
        setTimeout(function () { btn.className = btn.className.replace(' miss', ''); }, 450);
      }
    }
    paintTask();
  }
  window.SAGACIA_WIDGET = { id: ENGINE_ID, init: init, getState: getState, reset: reset };
})();
