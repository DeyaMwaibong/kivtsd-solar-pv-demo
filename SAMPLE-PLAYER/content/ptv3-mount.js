/* KIVTSD PTv3 injection — pre-creates the mount registry before the widget engine
   loads (itf-demo preserves an existing window.ITF_PTV3_MOUNT). ES5, offline-safe.

   Version 4 narration contract: every demo iframe starts with ?vo=1|0 taken from
   the learner's remembered voice preference; the demo widget's Voice button posts
   {type:'sagacia:ptv3-voice', on} and the choice is remembered for the session in
   memory only (no storage APIs). */
(function () {
  var MAP = {"S07": "content/ptv3/S07.html", "S13": "content/ptv3/S13.html", "S19": "content/ptv3/S19.html", "S25": "content/ptv3/S25.html", "S31": "content/ptv3/S31.html"};
  var css = document.createElement('style');
  css.type = 'text/css';
  css.appendChild(document.createTextNode('.ptv3-frame{width:100%;height:100%;border:0;display:block;background:#101010}'));
  document.head.appendChild(css);
  /* session voice preference lives on window.__KIVS_VOICE (set by the player's
     Play/Stop and by the demo widget's Voice button) */
  function curVoice() {
    return (typeof window.__KIVS_VOICE === 'undefined') ? true : !!window.__KIVS_VOICE;
  }
  function voSrc(u) {
    return u + (String(u).indexOf('?') >= 0 ? '&' : '?') + 'vo=' + (curVoice() ? 1 : 0);
  }
  function factory(src) {
    return function (mountEl, screen) {
      var fr = document.createElement('iframe');
      fr.className = 'ptv3-frame';
      fr.src = voSrc(src);
      fr.title = (screen && screen.title) || 'Interactive demonstration';
      fr.setAttribute('allowfullscreen', 'true');
      mountEl.appendChild(fr);
    };
  }
  var worlds = {};
  for (var sid in MAP) { if (Object.prototype.hasOwnProperty.call(MAP, sid)) worlds[sid] = factory(MAP[sid]); }
  window.addEventListener('message', function (ev) {
    var d = ev && ev.data;
    if (!d || typeof d !== 'object') return;
    if (d.type === 'sagacia:ptv3-voice') { window.__KIVS_VOICE = !!d.on; }
  });
  window.ITF_PTV3_MOUNT = {
    worlds: worlds,
    register: function (screenId, fn) { this.worlds[screenId] = fn; }
  };
})();
