/* ITF-SUPA U04 engine · ITF-DEMO · ES5 vanilla · no fetch/storage/imports · file:// safe.
   Colour lives only in CSS custom properties: the chassis injects --itf-* tokens from
   registry/clients/itf/brand.json; this engine's root-class token block aliases them.
   Danna-kawai, wuraren taɓawa >=64px, ana iya amfani da madannai (ainhin buttons), launi ba shi ne kawai alama ba. */
(function () {
  'use strict';
  var ENGINE_ID = 'ITF-DEMO';
  var ROOT = 'itf-demo-root';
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
  function reset() { if (rootEl && screen) init(rootEl, screen); }  /* ── ITF-DEMO: loader stub for the PTv3 demo world (staged by the demo agent).
     Renders a graceful "demo world pending" panel with the screen's demo_brief steps
     a matsayin jerin abubuwan dubawa mai karantuwa da ake dannawa. Exposes window.ITF_PTV3_MOUNT so the packager
     can inject the real world later:
       window.ITF_PTV3_MOUNT.register('S07', function(mountEl, screen){ ...build world... });
     If a world is registered for the screen at init time, it mounts into #itfPtv3Mount
     and the pending note hides. This stub never builds PTv3 worlds itself. ── */
  var EXTRA_CSS = [
    '.dm-left{width:470px;flex-shrink:0;display:flex;flex-direction:column;gap:12px;min-height:0;}',
    '.dm-pending{flex:1;position:relative;border-radius:16px;overflow:hidden;border:1px solid var(--t-line);',
    'background:linear-gradient(150deg,var(--t-primary) 0%,var(--t-primary-dark) 100%);',
    'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;padding:24px;min-height:0;}',
    '.dm-pending img.mark{height:58px;width:auto;background:var(--t-paper);border-radius:12px;padding:6px;}',
    '.dm-pending .dm-name{font-size:12px;font-weight:800;letter-spacing:1.8px;color:var(--t-paper);text-transform:uppercase;}',
    '.dm-pending .dm-title{font-size:17px;font-weight:800;color:var(--t-paper);line-height:1.3;max-width:380px;}',
    '.dm-pending .dm-note{font-size:12.5px;line-height:1.5;color:rgba(var(--t-paper-rgb),.85);max-width:380px;}',
    '.dm-pending .dm-tag{font-size:10.5px;font-weight:700;color:var(--t-accent-soft);border:1px solid rgba(var(--t-paper-rgb),.35);border-radius:999px;padding:5px 12px;letter-spacing:.6px;}',
    '.dm-mount{position:absolute;inset:0;display:none;}',
    '.dm-mount.live{display:block;}',
    '.dm-safety{flex-shrink:0;display:flex;align-items:center;gap:11px;padding:10px 15px;border-radius:12px;',
    'background:var(--t-accent-soft);border:1.5px solid var(--t-warning);font-size:12.5px;font-weight:700;color:var(--t-accent-deep);line-height:1.4;}',
    '.dm-safety .si{width:30px;height:30px;border-radius:50%;background:var(--t-warning);color:var(--t-paper);font-size:15px;font-weight:800;',
    'display:flex;align-items:center;justify-content:center;flex-shrink:0;}',
    '.dm-steps{display:flex;flex-direction:column;gap:8px;flex:1;min-height:0;}',
    '.dm-step{display:flex;align-items:center;gap:12px;padding:9px 15px;min-height:64px;cursor:pointer;text-align:left;',
    'font-family:inherit;font-size:13px;font-weight:600;color:var(--t-ink);line-height:1.35;transition:all .15s;flex:1;}',
    '.dm-step:hover{border-color:var(--t-accent);}',
    '.dm-step .sn{width:30px;height:30px;border-radius:50%;background:var(--t-accent-soft);color:var(--t-accent-deep);font-size:13.5px;font-weight:800;',
    'display:flex;align-items:center;justify-content:center;flex-shrink:0;}',
    '.dm-step.read{border-color:var(--t-success);background:rgba(var(--t-success-rgb),.06);}',
    '.dm-step.read .sn{background:var(--t-success);color:var(--t-paper);}',
    '.dm-teach{display:flex;flex-wrap:wrap;gap:7px;flex-shrink:0;}',
    '.dm-teach span{font-size:11.5px;font-weight:700;color:var(--t-primary-dark);background:rgba(var(--t-primary-rgb),.08);',
    'border:1px solid rgba(var(--t-primary-rgb),.28);border-radius:999px;padding:6px 13px;}',
    /* world mode: the PTv3 chassis owns the full 1280x720 widget (corpus-standard
       scale); taƙaitaccen bayanin katin aiki yana cikin drawer mai slidawa, never a side column
       that would shrink the world below legibility. */
    '.dm-world{position:absolute;top:0;bottom:0;left:76px;right:0;z-index:1;overflow:hidden;}',
    /* chassis scale-to-fit mis-centres below 1280px inner width, so the iframe keeps a
       1280x766 viewport and is scaled as one element into the 1204px world slot. */
    '.dm-world iframe.ptv3-frame{position:absolute;top:0;left:0;width:1280px;height:766px;',
    'transform:scale(0.940625);transform-origin:top left;}',
    '.dm-rail{position:absolute;left:0;top:0;bottom:0;width:76px;z-index:6;background:var(--t-paper);',
    'border-right:1.5px solid var(--t-line);display:flex;flex-direction:column;align-items:center;gap:10px;padding:8px 0;}',
    '.dm-briefbtn{min-height:64px;width:64px;font-size:11px;line-height:1.25;padding:6px 4px;',
    'box-shadow:0 3px 10px rgba(var(--t-ink-rgb),.18);}',
    '.dm-rail .rd{width:12px;height:12px;border-radius:50%;background:var(--t-line);flex-shrink:0;transition:background .2s;}',
    '.dm-rail .rd.read{background:var(--t-success);}',
    '.dm-rail .rl{writing-mode:vertical-rl;font-size:10px;font-weight:800;letter-spacing:2px;color:var(--t-muted);',
    'text-transform:uppercase;margin-top:auto;padding-bottom:6px;}',
    '.dm-drawer{position:absolute;top:0;right:0;bottom:0;width:440px;z-index:7;background:var(--t-paper);',
    'border-left:1.5px solid var(--t-line);box-shadow:-10px 0 30px rgba(var(--t-ink-rgb),.22);',
    'transform:translateX(103%);transition:transform .32s ease;display:flex;flex-direction:column;gap:12px;padding:18px 18px 16px;}',
    '.dm-drawer.open{transform:translateX(0);}',
    '.dm-dhead{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-shrink:0;}',
    '.dm-dhead h3{font-size:17px;font-weight:800;color:var(--t-primary-dark);}',
    '.dm-close{min-height:64px;min-width:64px;padding:6px 14px;font-size:18px;}',
    '.dm-dcount{flex-shrink:0;font-size:12.5px;font-weight:700;color:var(--t-muted);text-align:right;}'
  ].join('');

  function init(container, s) {
    initBase(container, s);
    state = { read: [] };
    injectCss(EXTRA_CSS);
    var brief = screen.demo_brief || {};
    var briefSteps = brief.steps || [];

    if (!window.ITF_PTV3_MOUNT) {
      window.ITF_PTV3_MOUNT = {
        worlds: {},
        register: function (screenId, factory) { this.worlds[screenId] = factory; }
      };
    }
    var hook = window.ITF_PTV3_MOUNT;
    var factory = hook && hook.worlds ? hook.worlds[screen.id] : null;

    var foot = null, briefBtn = null, drawerCount = null, railDots = [];
    function update() {
      var n = state.read.length, total = briefSteps.length;
      var ready = n === total && total > 0;
      var msg = ready ? 'An karanta taƙaitaccen bayani — ka shirya don nunin.' :
        'Danna kowane mataki na taƙaitaccen bayanin katin aiki yayin da kake karantawa.';
      if (foot) foot.set(n, total, msg, ready);
      if (drawerCount) drawerCount.textContent = n + ' / ' + total + ' matakai an karanta';
      if (briefBtn) briefBtn.innerHTML = 'Bayani<br>' + n + '/' + total;
      for (var d = 0; d < railDots.length; d++) {
        railDots[d].className = 'rd' + (state.read.indexOf(d) >= 0 ? ' read' : '');
      }
      if (ready) complete(100);
    }
    function buildSteps(host) {
      briefSteps.forEach(function (st, i) {
        var b = mkBtn('icard dm-step');
        b.setAttribute('data-step', String(i));
        b.appendChild(el('div', 'sn', String(i + 1)));
        b.appendChild(el('span', null, esc(st)));
        b.addEventListener('click', function () {
          var p = state.read.indexOf(i);
          if (p >= 0) { state.read.splice(p, 1); b.className = 'icard dm-step'; b.querySelector('.sn').textContent = String(i + 1); }
          else { state.read.push(i); b.className = 'icard dm-step read'; b.querySelector('.sn').textContent = '✓'; }
          update();
        });
        host.appendChild(b);
      });
    }
    function buildTeach(host) {
      (brief.teach_points || []).forEach(function (tp) {
        host.appendChild(el('span', null, esc(tp)));
      });
    }
    function buildSafety(host) {
      host.appendChild(el('div', 'si', '!'));
      host.appendChild(el('span', null, esc(brief.safety || 'Samfuran da aka raba da wuta, kayan kariya (PPE), shugaban aiki yana nan a kowane mataki')));
    }

    /* ── yanayin duniya: PTv3 chassis na cikakken widget + drawer na katin aiki ── */
    if (typeof factory === 'function') {
      var world = el('div', 'dm-world');
      var mount = el('div', 'dm-mount live');
      mount.id = 'itfPtv3Mount';
      world.appendChild(mount);
      rootEl.appendChild(world);
      var mounted = false;
      try { factory(mount, screen); mounted = mount.children.length > 0; } catch (e) { mounted = false; }
      if (mounted) {
        var drawer = el('div', 'dm-drawer');
        var dh = el('div', 'dm-dhead');
        dh.appendChild(el('h3', null, 'Taƙaitaccen bayanin katin aiki'));
        var closeB = mkBtn('ibtn ghost dm-close', '×');
        closeB.setAttribute('aria-label', 'Rufe taƙaitaccen bayanin katin aiki');
        dh.appendChild(closeB);
        drawer.appendChild(dh);
        var dsteps = el('div', 'dm-steps');
        buildSteps(dsteps);
        drawer.appendChild(dsteps);
        var dteach = el('div', 'dm-teach');
        buildTeach(dteach);
        drawer.appendChild(dteach);
        var dsafety = el('div', 'dm-safety');
        buildSafety(dsafety);
        drawer.appendChild(dsafety);
        drawerCount = el('div', 'dm-dcount', '0 / ' + briefSteps.length + ' matakai an karanta');
        drawer.appendChild(drawerCount);
        briefBtn = mkBtn('ibtn ghost dm-briefbtn', 'Bayani<br>0/' + briefSteps.length);
        briefBtn.setAttribute('aria-label', 'Buɗe ko rufe taƙaitaccen bayanin katin aiki');
        var rail = el('div', 'dm-rail');
        rail.appendChild(briefBtn);
        briefSteps.forEach(function () { railDots.push(rail.appendChild(el('div', 'rd'))); });
        rail.appendChild(el('div', 'rl', 'Taƙaitaccen bayanin katin aiki'));
        function toggleDrawer(open) {
          drawer.className = open ? 'dm-drawer open' : 'dm-drawer';
          briefBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        }
        briefBtn.addEventListener('click', function () {
          toggleDrawer(drawer.className.indexOf('open') < 0);
        });
        closeB.addEventListener('click', function () { toggleDrawer(false); });
        rootEl.appendChild(drawer);
        rootEl.appendChild(rail);
        update();
        return;
      }
      /* factory ta gaza — share sannan a koma zuwa tsarin jira mai kyau */
      rootEl.innerHTML = '';
      injectCss(EXTRA_CSS);
    }

    /* ── pending layout (no world registered yet) ── */
    header('Nuni Mai Jagora · ' + (brief.tds || screen.tds || 'IDD integration · CASE-05'));
    var body = el('div', 'ibody');

    var left = el('div', 'dm-left');
    var pending = el('div', 'dm-pending');
    var mark = el('img', 'mark');
    mark.src = 'brand/kivtsd-logo.png'; mark.alt = 'Alamar KIVTSD';
    mark.addEventListener('error', function () { mark.style.display = 'none'; });
    pending.appendChild(mark);
    pending.appendChild(el('div', 'dm-name', 'KIVTSD — Wurin Horon Solar'));
    pending.appendChild(el('div', 'dm-title', esc(screen.title || 'Nuni mai jagora')));
    pending.appendChild(el('div', 'dm-note', 'Ana shirya duniyar nunin mai hulɗa ta wannan allo. Idan ta iso za ta hau a nan; har sai lokacin, karanta taƙaitaccen bayanin katin aiki a dama ka kalli motsi biyar.'));
    pending.appendChild(el('div', 'dm-tag', 'Ana jiran duniyar nuni · PTv3'));
    var pmount = el('div', 'dm-mount');
    pmount.id = 'itfPtv3Mount';
    pending.appendChild(pmount);
    left.appendChild(pending);
    var safety = el('div', 'dm-safety');
    buildSafety(safety);
    left.appendChild(safety);
    body.appendChild(left);

    var col = el('div', 'icol');
    var steps = el('div', 'dm-steps');
    buildSteps(steps);
    col.appendChild(steps);
    var teach = el('div', 'dm-teach');
    buildTeach(teach);
    col.appendChild(teach);
    body.appendChild(col);
    rootEl.appendChild(body);
    foot = footer();
    update();

    if (typeof factory === 'function') {
      try {
        factory(pmount, screen);
        pmount.className = 'dm-mount live';
        var note = pending.querySelectorAll('.dm-name,.dm-title,.dm-note,.dm-tag,img.mark');
        for (var i = 0; i < note.length; i++) note[i].style.display = 'none';
      } catch (e) { /* duniya ta gaza — allon jira yana zama a matsayin madadin mai kyau */ }
    }
  }
  window.SAGACIA_WIDGET = { id: ENGINE_ID, init: init, getState: getState, reset: reset };
})();
