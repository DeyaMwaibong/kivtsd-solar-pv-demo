/* ITF-SUPA U04 engine · ITF-CASE · ES5 vanilla · no fetch/storage/imports · file:// safe.
   Colour lives only in CSS custom properties: the chassis injects --itf-* tokens from
   registry/clients/itf/brand.json; this engine's root-class token block aliases them.
   Danna-kawai, wuraren taɓawa >=64px, ana iya amfani da madannai (ainhin buttons), launi ba shi ne kawai alama ba. */
(function () {
  'use strict';
  var ENGINE_ID = 'ITF-CASE';
  var ROOT = 'itf-case-root';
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
  function reset() { if (rootEl && screen) init(rootEl, screen); }  /* ── ITF-CASE: yanke hukunci mai rassa · zaɓi mai dalili · allon sakamako · alƙiblar gyaran ilimi ── */
  var EXTRA_CSS = [
    '.cs-situation{padding:13px 18px;font-size:13.5px;line-height:1.5;color:var(--t-ink);flex-shrink:0;border-left:5px solid var(--t-accent);}',
    '.cs-situation b{color:var(--t-primary-dark);}',
    '.cs-opts{display:flex;flex-direction:column;gap:9px;flex:1;min-height:0;}',
    '.cs-opt{display:flex;align-items:center;gap:12px;padding:10px 16px;min-height:64px;cursor:pointer;text-align:left;',
    'font-family:inherit;font-size:13.5px;font-weight:600;color:var(--t-ink);line-height:1.35;transition:all .15s;}',
    '.cs-opt:hover{border-color:var(--t-accent);}',
    '.cs-opt .om{width:26px;height:26px;border-radius:50%;border:2px solid var(--t-line);flex-shrink:0;display:flex;align-items:center;justify-content:center;',
    'font-size:12px;font-weight:800;color:var(--t-muted);}',
    '.cs-opt.selected{border-color:var(--t-accent-deep);background:var(--t-accent-soft);box-shadow:0 0 0 2px rgba(var(--t-accent-rgb),.3);}',
    '.cs-opt.selected .om{border-color:var(--t-accent-deep);background:var(--t-accent-deep);color:var(--t-paper);}',
    '.cs-nav{display:flex;gap:12px;flex-shrink:0;}',
    '.cs-nav .ibtn{flex:1;}',
    '.cs-consequence{flex:1;display:flex;flex-direction:column;gap:11px;min-height:0;}',
    '.cs-verdict{display:flex;align-items:center;gap:12px;padding:12px 18px;border-radius:14px;flex-shrink:0;}',
    '.cs-verdict .vi{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;',
    'font-size:19px;font-weight:800;color:var(--t-paper);}',
    '.cs-verdict .vt{font-size:16px;font-weight:800;}',
    '.cs-verdict.safe{background:rgba(var(--t-success-rgb),.1);border:1.5px solid var(--t-success);}',
    '.cs-verdict.safe .vi{background:var(--t-success);} .cs-verdict.safe .vt{color:var(--t-success);}',
    '.cs-verdict.unsafe{background:rgba(var(--t-danger-rgb),.07);border:1.5px solid var(--t-danger);}',
    '.cs-verdict.unsafe .vi{background:var(--t-danger);} .cs-verdict.unsafe .vt{color:var(--t-danger);}',
    '.cs-why{padding:13px 18px;font-size:13.5px;line-height:1.5;flex-shrink:0;}',
    '.cs-rem{display:flex;align-items:center;gap:12px;padding:11px 16px;border-radius:12px;background:var(--t-accent-soft);',
    'border:1.5px solid var(--t-accent);font-size:12.5px;font-weight:700;color:var(--t-accent-deep);line-height:1.4;}',
    '.cs-rem .ibtn{min-height:56px;font-size:13px;padding:8px 16px;flex-shrink:0;}'
  ].join('');

  function init(container, s) {
    initBase(container, s);
    state = { picked: null, confirmed: false, safe: null, tries: 0 };
    injectCss(EXTRA_CSS);
    header('Yanke Hukuncin Yanayi · ' + (screen['case'] || 'CASE'));
    var body = el('div', 'ibody');
    body.appendChild(imagePanel(350, pd.lead || screen.title));
    var col = el('div', 'icol');

    var sit = el('div', 'icard cs-situation', '<b>Yanayin.</b> ' + esc(pd.situation || ''));
    col.appendChild(sit);

    var optsBox = el('div', 'cs-opts');
    var nav = el('div', 'cs-nav');
    var confirmBtn = mkBtn('ibtn alt', 'Tabbatar da zaɓina');
    confirmBtn.disabled = true;
    nav.appendChild(confirmBtn);
    var consBox = el('div', 'cs-consequence');
    consBox.style.display = 'none';
    col.appendChild(optsBox);
    col.appendChild(nav);
    col.appendChild(consBox);
    body.appendChild(col);
    rootEl.appendChild(body);
    var foot = footer();
    var options = pd.options || [];

    function paintOptions() {
      optsBox.innerHTML = '';
      options.forEach(function (op, i) {
        var b = mkBtn('icard cs-opt' + (state.picked === i ? ' selected' : ''));
        b.setAttribute('aria-pressed', state.picked === i ? 'true' : 'false');
        b.appendChild(el('div', 'om', String.fromCharCode(65 + i)));
        b.appendChild(el('span', null, esc(op.text)));
        b.addEventListener('click', function () {
          state.picked = i;
          confirmBtn.disabled = false;
          paintOptions();
          foot.set(0, 1, 'An zaɓi zaɓi ' + String.fromCharCode(65 + i) + ' — tabbatar don ganin sakamakon.');
        });
        optsBox.appendChild(b);
      });
    }
    function showConsequence() {
      var op = options[state.picked];
      state.confirmed = true;
      state.safe = !!op.safe;
      state.tries++;
      optsBox.style.display = 'none';
      nav.style.display = 'none';
      consBox.style.display = 'flex';
      consBox.innerHTML = '';
      var v = el('div', 'cs-verdict ' + (op.safe ? 'safe' : 'unsafe'));
      v.appendChild(el('div', 'vi', op.safe ? '✓' : '✕'));
      v.appendChild(el('div', 'vt', op.safe ? 'Zaɓi mai aminci — kyakkyawan hukunci' : 'Zaɓi mara aminci — ga dalili'));
      consBox.appendChild(v);
      consBox.appendChild(el('div', 'icard cs-why', '<b>' + (op.safe ? 'Dalilin da ya sa wannan daidai ne. ' : 'Dalilin da ya sa wannan ba shi da aminci. ') + '</b>' + esc(op.why)));
      if (!op.safe) {
        var rem = el('div', 'cs-rem');
        rem.appendChild(el('span', null, 'Alƙiblar gyaran ilimi: ka sake ziyartar koyarwar sashe, sannan ka sake zaɓa. Umarni shi ne katin aiki — ba muryar da ta fi ƙarfi ba.'));
        var revisit = mkBtn('ibtn warn', 'Sake ziyartar sashe');
        revisit.addEventListener('click', function () {
          var start = window.ITF_SECTION_STARTS && window.ITF_SECTION_STARTS[screen.secN];
          if (window.goTo && start !== undefined) window.goTo(start);
        });
        rem.appendChild(revisit);
        consBox.appendChild(rem);
        var again = mkBtn('ibtn ghost', '◀ Sake zaɓa');
        again.addEventListener('click', function () {
          state.picked = null; state.confirmed = false;
          consBox.style.display = 'none'; consBox.innerHTML = '';
          optsBox.style.display = 'flex'; nav.style.display = 'flex';
          confirmBtn.disabled = true;
          paintOptions();
          foot.set(0, 1, 'Sake zaɓa — zaɓi aikin da zai riƙe ka cikin umarni.');
        });
        consBox.appendChild(again);
        foot.set(0, 1, 'Zaɓi mara aminci — karanta sakamakon, sake ziyartar koyarwa, sannan ka sake zaɓa.');
      } else {
        foot.set(1, 1, 'Aiki daidai yana kare lafiya da bibiyar aiki. An rufe yanayin.', true);
        complete(100);
      }
    }
    confirmBtn.addEventListener('click', function () {
      if (state.picked === null) return;
      showConsequence();
    });
    paintOptions();
    foot.set(0, 1, 'Karanta yanayin, zaɓi hukunci, sannan ka tabbatar da shi.');
  }
  window.SAGACIA_WIDGET = { id: ENGINE_ID, init: init, getState: getState, reset: reset };
})();
