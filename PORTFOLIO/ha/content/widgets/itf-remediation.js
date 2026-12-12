/* ITF-SUPA U04 engine · ITF-REMEDIATION · ES5 vanilla · no fetch/storage/imports · file:// safe.
   Colour lives only in CSS custom properties: the chassis injects --itf-* tokens from
   registry/clients/itf/brand.json; this engine's root-class token block aliases them.
   Danna-kawai, wuraren taɓawa >=64px, ana iya amfani da madannai (ainhin buttons), launi ba shi ne kawai alama ba. */
(function () {
  'use strict';
  var ENGINE_ID = 'ITF-REMEDIATION';
  var ROOT = 'itf-remediation-root';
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
  function reset() { if (rootEl && screen) init(rootEl, screen); }  /* ── ITF-REMEDIATION: salon Wurin Duba Ƙwarewa v3 · surface mai dumi · ma'aunin maki + sandunan ƙwarewa ·
     babu hoto · ƙofofin sassa biyar · gyaran ilimi kafin sake yunkuri ── */
  var EXTRA_CSS = [
    '.rm-left{width:400px;flex-shrink:0;display:flex;flex-direction:column;gap:12px;min-height:0;}',
    '.rm-gauge{padding:16px 20px;display:flex;align-items:center;gap:18px;flex-shrink:0;}',
    '.rm-gauge svg{width:120px;height:120px;flex-shrink:0;}',
    '.rm-gauge .gtrack{fill:none;stroke:var(--t-line);stroke-width:11;}',
    '.rm-gauge .gfill{fill:none;stroke:var(--t-primary);stroke-width:11;stroke-linecap:round;transition:stroke-dashoffset .8s ease;}',
    '.rm-gauge .gfill.fail{stroke:var(--t-accent);}',
    '.rm-gauge .gtext{font-size:26px;font-weight:800;fill:var(--t-primary-dark);}',
    '.rm-gauge .gsub{font-size:9.5px;font-weight:700;fill:var(--t-muted);letter-spacing:.8px;}',
    '.rm-gauge .ginfo .gt{font-size:14px;font-weight:800;color:var(--t-primary-dark);line-height:1.3;}',
    '.rm-gauge .ginfo .gs{font-size:12px;color:var(--t-muted);margin-top:5px;line-height:1.45;}',
    '.rm-skills{flex:1;padding:14px 20px;display:flex;flex-direction:column;gap:9px;min-height:0;}',
    '.rm-skills .skt{font-size:11px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:var(--t-accent-deep);}',
    '.rm-skill{display:flex;flex-direction:column;gap:4px;}',
    '.rm-skill .sl{display:flex;justify-content:space-between;font-size:12px;font-weight:700;color:var(--t-ink);}',
    '.rm-skill .sl span:last-child{color:var(--t-muted);}',
    '.rm-skill .sb{height:7px;border-radius:4px;background:var(--t-line);overflow:hidden;}',
    '.rm-skill .sb i{display:block;height:100%;width:0;border-radius:4px;background:linear-gradient(90deg,var(--t-accent),var(--t-primary));transition:width .7s ease;}',
    '.rm-right{flex:1;min-width:0;display:flex;flex-direction:column;gap:10px;min-height:0;}',
    '.rm-door{display:flex;align-items:center;gap:14px;padding:10px 18px;min-height:78px;cursor:pointer;text-align:left;',
    'font-family:inherit;transition:all .15s;flex:1;}',
    '.rm-door:hover{border-color:var(--t-accent);transform:translateY(-1px);}',
    '.rm-door .dn{width:40px;height:40px;border-radius:12px;background:var(--t-primary);color:var(--t-paper);font-size:17px;font-weight:800;',
    'display:flex;align-items:center;justify-content:center;flex-shrink:0;}',
    '.rm-door.reviewed .dn{background:var(--t-success);}',
    '.rm-door .dl{flex:1;font-size:14px;font-weight:800;color:var(--t-primary-dark);line-height:1.3;}',
    '.rm-door .dc{font-size:11px;font-weight:700;color:var(--t-muted);display:block;margin-top:3px;}',
    '.rm-door .chev{font-size:17px;color:var(--t-accent-deep);flex-shrink:0;}',
    '.rm-detail{flex:1;padding:16px 20px;display:flex;flex-direction:column;gap:11px;min-height:0;}',
    '.rm-detail .dt{font-size:16px;font-weight:800;color:var(--t-primary-dark);line-height:1.3;}',
    '.rm-concepts{display:flex;flex-direction:column;gap:8px;flex:1;}',
    '.rm-concept{display:flex;gap:11px;align-items:flex-start;background:var(--t-surface);border:1px solid var(--t-line);border-radius:11px;',
    'padding:10px 14px;font-size:13px;line-height:1.45;color:var(--t-ink);}',
    '.rm-concept .cn{width:24px;height:24px;border-radius:50%;background:var(--t-accent-soft);color:var(--t-accent-deep);font-size:12px;font-weight:800;',
    'display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:1px;}',
    '.rm-actions{display:flex;gap:10px;flex-shrink:0;}',
    '.rm-actions .ibtn{flex:1;min-height:64px;font-size:13.5px;padding:8px 14px;}'
  ].join('');

  function init(container, s) {
    initBase(container, s);
    state = { open: null, reviewed: [] };
    injectCss(EXTRA_CSS);
    header('Wurin Duba Ƙwarewa · Sake Ziyarta da Dawowa');
    var body = el('div', 'ibody');
    var doors = pd.doors || [];
    var quiz = window.ITF_LAST_QUIZ || null;
    var SHORT = ['Makamashi Mai Sabuntawa', 'Amfani', 'Sarƙar Ƙimar Ayyukan Yi', 'Kalmomin PV', 'Haɗawa da Miƙa Aiki'];

    /* left: gauge + skill bars */
    var left = el('div', 'rm-left');
    var gauge = el('div', 'icard rm-gauge');
    var pct = quiz ? quiz.pct : 0;
    var C = 2 * Math.PI * 50;
    var off = quiz ? C * (1 - pct / 100) : C;
    var failCls = quiz && !quiz.passed ? ' fail' : '';
    gauge.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true">' +
      '<circle class="gtrack" cx="60" cy="60" r="50"/>' +
      '<circle class="gfill' + failCls + '" cx="60" cy="60" r="50" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" transform="rotate(-90 60 60)"/>' +
      '<text class="gtext" x="60" y="60" text-anchor="middle">' + (quiz ? pct + '%' : '—') + '</text>' +
      '<text class="gsub" x="60" y="76" text-anchor="middle">' + (quiz ? 'GWAJIN MAKI' : 'BA A YI BA') + '</text></svg>';
    var ginfo = el('div', 'ginfo');
    ginfo.appendChild(el('div', 'gt', quiz ? (quiz.passed ? 'An ci gwajin — ƙofofin zaɓi ne don sake dubawa' : 'Ƙasa da ' + quiz.passPercent + '% — bi ta ƙofofin, sannan ka sake yunkuri') : 'Taswirar ƙwarewarka za ta bayyana a nan'));
    ginfo.appendChild(el('div', 'gs', quiz ? quiz.score + ' cikin ' + quiz.total + ' daidai a gwajin yanayi mai maki.' : 'Kammala gwajin mai maki (S38) don cika wannan zobe. Ƙofofin da ke ƙasa a buɗe suke ko ta wace hanya.'));
    gauge.appendChild(ginfo);
    left.appendChild(gauge);

    var skills = el('div', 'icard rm-skills');
    skills.appendChild(el('div', 'skt', 'Sandunan ƙwarewa bisa sashe'));
    for (var k = 0; k < 5; k++) {
      var st = quiz && quiz.sections && quiz.sections[k] ? quiz.sections[k] : null;
      var sp = st && st.total ? Math.round(st.correct / st.total * 100) : 0;
      var row = el('div', 'rm-skill');
      row.appendChild(el('div', 'sl', '<span>' + esc(SHORT[k]) + '</span><span>' + (st && st.total ? st.correct + '/' + st.total : '—') + '</span>'));
      var sb = el('div', 'sb');
      var fill = el('i');
      fill.style.width = sp + '%';
      sb.appendChild(fill);
      row.appendChild(sb);
      skills.appendChild(row);
    }
    left.appendChild(skills);
    body.appendChild(left);

    /* right: doors or door detail */
    var right = el('div', 'rm-right');
    body.appendChild(right);
    rootEl.appendChild(body);
    var foot = footer();

    function paintDoors() {
      right.innerHTML = '';
      doors.forEach(function (door, i) {
        var b = mkBtn('icard rm-door' + (state.reviewed.indexOf(i) >= 0 ? ' reviewed' : ''));
        b.setAttribute('data-door', String(i));
        b.appendChild(el('div', 'dn', state.reviewed.indexOf(i) >= 0 ? '✓' : String(i + 1)));
        var lbl = el('div', 'dl', esc(door.label));
        lbl.appendChild(el('span', 'dc', (door.concepts || []).length + ' ra\'ayoyi don sake ziyarta · danna don buɗe ƙofar'));
        b.appendChild(lbl);
        b.appendChild(el('div', 'chev', '▶'));
        b.addEventListener('click', function () {
          state.open = i;
          if (state.reviewed.indexOf(i) < 0) state.reviewed.push(i);
          paintDetail();
          updateFoot();
        });
        right.appendChild(b);
      });
    }
    function paintDetail() {
      var i = state.open;
      var door = doors[i];
      right.innerHTML = '';
      var d = el('div', 'icard rm-detail');
      d.appendChild(el('div', 'dt', esc(door.label)));
      var cs = el('div', 'rm-concepts');
      (door.concepts || []).forEach(function (cp, j) {
        var row = el('div', 'rm-concept');
        row.appendChild(el('div', 'cn', String(j + 1)));
        row.appendChild(el('span', null, esc(cp)));
        cs.appendChild(row);
      });
      d.appendChild(cs);
      var actions = el('div', 'rm-actions');
      var revisit = mkBtn('ibtn', 'Sake Ziyartar Sashe na ' + (i + 1) + ' ▶');
      revisit.addEventListener('click', function () {
        var start = window.ITF_SECTION_STARTS && window.ITF_SECTION_STARTS[i + 1];
        if (window.goTo && start !== undefined) window.goTo(start);
      });
      var back = mkBtn('ibtn ghost', '◀ Dukkan ƙofofi');
      back.addEventListener('click', function () { state.open = null; paintDoors(); });
      var retake = mkBtn('ibtn alt', 'Koma zuwa gwajin mai maki');
      retake.addEventListener('click', function () { if (window.goTo) window.goTo(37); });
      actions.appendChild(revisit); actions.appendChild(back); actions.appendChild(retake);
      d.appendChild(actions);
      right.appendChild(d);
    }
    function updateFoot() {
      foot.set(state.reviewed.length, doors.length,
        state.reviewed.length === doors.length && doors.length ?
          'An bi kowace ƙofa — koma zuwa gwajin ka sake yunkuri da giɓeɓen da aka rufe.' :
          'Gyaran ilimi kafin sake yunkuri shi ne ƙa\'ida — alheri ne, ba hukunci ba.',
        state.reviewed.length === doors.length && doors.length > 0);
      if (state.reviewed.length === doors.length && doors.length) complete(100);
    }
    paintDoors();
    updateFoot();
  }
  window.SAGACIA_WIDGET = { id: ENGINE_ID, init: init, getState: getState, reset: reset };
})();
