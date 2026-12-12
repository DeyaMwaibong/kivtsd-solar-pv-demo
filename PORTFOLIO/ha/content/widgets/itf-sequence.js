/* ITF-SUPA U04 engine · ITF-SEQUENCE · ES5 vanilla · no fetch/storage/imports · file:// safe.
   Colour lives only in CSS custom properties: the chassis injects --itf-* tokens from
   registry/clients/itf/brand.json; this engine's root-class token block aliases them.
   Danna-kawai, wuraren taɓawa >=64px, ana iya amfani da madannai (ainhin buttons), launi ba shi ne kawai alama ba. */
(function () {
  'use strict';
  var ENGINE_ID = 'ITF-SEQUENCE';
  var ROOT = 'itf-sequence-root';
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
  function reset() { if (rootEl && screen) init(rootEl, screen); }  /* ── ITF-SEQUENCE: dannawa don tsarawa cikin gurabe masu lamba · janyewa · bulon taƙaitaccen bayanin workshop ── */
  var EXTRA_CSS = [
    '.sq-left{width:340px;flex-shrink:0;display:flex;flex-direction:column;gap:12px;min-height:0;}',
    '.sq-left .iimg{height:212px;width:340px;}',
    '.sq-workshop{flex:1;padding:13px 16px;display:flex;flex-direction:column;gap:7px;border-left:5px solid var(--t-accent);min-height:0;}',
    '.sq-workshop .wt{font-size:12px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:var(--t-accent-deep);}',
    '.sq-workshop .wmeta{display:flex;flex-wrap:wrap;gap:6px;}',
    '.sq-workshop .wmeta span{font-size:10.5px;font-weight:700;color:var(--t-primary-dark);background:rgba(var(--t-primary-rgb),.08);',
    'border:1px solid rgba(var(--t-primary-rgb),.25);border-radius:999px;padding:4px 10px;}',
    '.sq-workshop .wa{font-size:12.5px;line-height:1.45;color:var(--t-ink);}',
    '.sq-slots{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;flex-shrink:0;}',
    '.sq-slot{min-height:104px;border:2px dashed var(--t-line);border-radius:12px;background:var(--t-paper);padding:8px 10px;cursor:pointer;',
    'font-family:inherit;display:flex;flex-direction:column;gap:6px;align-items:flex-start;text-align:left;transition:border-color .15s;}',
    '.sq-slot .sn{width:26px;height:26px;border-radius:50%;background:var(--t-accent-soft);color:var(--t-accent-deep);font-size:13px;font-weight:800;',
    'display:flex;align-items:center;justify-content:center;flex-shrink:0;}',
    '.sq-slot.filled{border-style:solid;border-color:var(--t-primary);}',
    '.sq-slot.filled .sn{background:var(--t-primary);color:var(--t-paper);}',
    '.sq-slot .st{font-size:12px;font-weight:700;color:var(--t-ink);line-height:1.3;}',
    '.sq-slot .st.empty{color:var(--t-muted);font-weight:600;font-style:italic;}',
    '.sq-slot.ok{border-color:var(--t-success);background:rgba(var(--t-success-rgb),.06);}',
    '.sq-slot.no{border-color:var(--t-danger);background:rgba(var(--t-danger-rgb),.05);}',
    '.sq-pool{display:flex;flex-wrap:wrap;gap:8px;flex-shrink:0;}',
    '.sq-chip{min-height:64px;border-radius:11px;border:1.5px solid var(--t-line);background:var(--t-paper);font-family:inherit;',
    'font-size:12.5px;font-weight:700;color:var(--t-ink);padding:8px 14px;cursor:pointer;transition:all .15s;line-height:1.3;}',
    '.sq-chip:hover{border-color:var(--t-accent);background:var(--t-accent-soft);}',
    '.sq-nav{display:flex;gap:10px;flex-shrink:0;}',
    '.sq-nav .ibtn{flex:1;min-height:64px;font-size:14px;}',
    '.sq-fb{flex-shrink:0;min-height:56px;display:flex;align-items:center;}'
  ].join('');

  function init(container, s) {
    initBase(container, s);
    state = { order: [], checked: false, correct: false };
    injectCss(EXTRA_CSS);
    header('Aikin Workshop · ' + (screen.pa || 'PA'));
    var body = el('div', 'ibody');

    var left = el('div', 'sq-left');
    left.appendChild(imagePanel(340, pd.lead || screen.title));
    var ws = pd.workshop || {};
    var wcard = el('div', 'icard sq-workshop');
    wcard.appendChild(el('div', 'wt', 'Taƙaitaccen bayanin workshop'));
    var wmeta = el('div', 'wmeta');
    if (ws.pa) wmeta.appendChild(el('span', null, esc(ws.pa)));
    if (ws.duration) wmeta.appendChild(el('span', null, esc(ws.duration)));
    if (ws.evidence) wmeta.appendChild(el('span', null, esc(ws.evidence)));
    wcard.appendChild(wmeta);
    wcard.appendChild(el('div', 'wa', esc(ws.action || '')));
    left.appendChild(wcard);
    body.appendChild(left);

    var col = el('div', 'icol');
    var slots = el('div', 'sq-slots');
    var pool = el('div', 'sq-pool');
    var nav = el('div', 'sq-nav');
    var undoBtn = mkBtn('ibtn ghost', '↩ Janye');
    var clearBtn = mkBtn('ibtn ghost', 'Share duka');
    var checkBtn = mkBtn('ibtn alt', 'Duba tsari');
    checkBtn.disabled = true;
    nav.appendChild(undoBtn); nav.appendChild(clearBtn); nav.appendChild(checkBtn);
    var fb = el('div', 'ifb sq-fb', 'Danna matakai a ƙasa zuwa gurabe masu lamba, a tsarin da aiki ke gudana. Danna gurbin da aka cika don mayar da shi.');
    col.appendChild(slots); col.appendChild(pool); col.appendChild(nav); col.appendChild(fb);
    body.appendChild(col);
    rootEl.appendChild(body);
    var foot = footer();
    var items = pd.items || [], answer = pd.answer || [];

    function paint() {
      slots.innerHTML = '';
      for (var p = 0; p < items.length; p++) {
        (function (pos) {
          var filled = pos < state.order.length;
          var cls = 'sq-slot' + (filled ? ' filled' : '');
          if (state.checked && filled) cls += (state.order[pos] === answer[pos] ? ' ok' : ' no');
          var b = mkBtn(cls);
          b.setAttribute('data-pos', String(pos));
          b.appendChild(el('div', 'sn', String(pos + 1)));
          b.appendChild(el('div', 'st' + (filled ? '' : ' empty'), filled ? esc(items[state.order[pos]]) : 'Danna mataki'));
          if (filled && !state.checked) {
            b.addEventListener('click', function () {
              state.order.splice(pos, 1);
              state.checked = false;
              paint();
            });
          }
          slots.appendChild(b);
        })(p);
      }
      pool.innerHTML = '';
      items.forEach(function (it, i) {
        if (state.order.indexOf(i) >= 0) return;
        var b = mkBtn('sq-chip', esc(it));
        b.setAttribute('data-idx', String(i));
        b.addEventListener('click', function () {
          if (state.order.length < items.length) {
            state.order.push(i);
            state.checked = false;
            paint();
          }
        });
        pool.appendChild(b);
      });
      undoBtn.disabled = state.order.length === 0 || state.checked;
      clearBtn.disabled = state.order.length === 0 || state.checked;
      checkBtn.disabled = state.order.length !== items.length || state.checked;
      foot.set(state.order.length, items.length,
        state.correct ? 'An gina sarƙar — kowane mataki yana miƙa tabbataccen aiki ga na gaba.' :
        (state.order.length === items.length ? 'An cika dukkan gurabe — danna Duba tsari.' : 'Cika gurabe masu lamba daga tarin da ke ƙasa.'),
        state.correct);
    }
    undoBtn.addEventListener('click', function () { state.order.pop(); state.checked = false; paint(); });
    clearBtn.addEventListener('click', function () { state.order = []; state.checked = false; paint(); });
    checkBtn.addEventListener('click', function () {
      state.checked = true;
      state.correct = JSON.stringify(state.order) === JSON.stringify(answer);
      if (state.correct) {
        fb.className = 'ifb sq-fb good';
        fb.innerHTML = '<span><b class="ok">✓ Gudana daidai.</b> ' + esc(pd.feedback || '') + '</span>';
        complete(100);
      } else {
        fb.className = 'ifb sq-fb bad';
        fb.innerHTML = '<span><b class="no">✕ Ba tsarin aiki ba tukuna.</b> Gurabe jajaye suna wurin da ba daidai ba. Mayar da su, sake tunanin miƙa aiki, sannan ka sake dubawa.</span>';
      }
      paint();
      if (!state.correct) {
        var again = mkBtn('ibtn ghost', '↩ Sake tsara tsarin');
        again.style.minHeight = '48px';
        again.addEventListener('click', function () {
          state.checked = false;
          fb.className = 'ifb sq-fb';
          fb.innerHTML = 'Danna gurbin da aka cika don mayar da shi, ko Share duka ka sake ginawa.';
          paint();
        });
        fb.appendChild(again);
      }
    });
    paint();
  }
  window.SAGACIA_WIDGET = { id: ENGINE_ID, init: init, getState: getState, reset: reset };
})();
