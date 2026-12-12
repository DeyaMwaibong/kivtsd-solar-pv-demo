/* ITF-SUPA PTv3 injection — pre-creates the mount registry before itf-demo.js
   loads (itf-demo preserves an existing window.ITF_PTV3_MOUNT). ES5, offline-safe. */
(function () {
  var MAP = {"S07": "content/ptv3/S07.html", "S13": "content/ptv3/S13.html", "S19": "content/ptv3/S19.html", "S25": "content/ptv3/S25.html", "S31": "content/ptv3/S31.html"};
  var css = document.createElement('style');
  css.type = 'text/css';
  css.appendChild(document.createTextNode('.ptv3-frame{width:100%;height:100%;border:0;display:block;background:#101010}'));
  document.head.appendChild(css);
  function factory(src) {
    return function (mountEl, screen) {
      var fr = document.createElement('iframe');
      fr.className = 'ptv3-frame';
      fr.src = src;
      fr.title = (screen && screen.title) || 'Interactive demonstration';
      fr.setAttribute('allowfullscreen', 'true');
      mountEl.appendChild(fr);
    };
  }
  var worlds = {};
  for (var sid in MAP) { if (Object.prototype.hasOwnProperty.call(MAP, sid)) worlds[sid] = factory(MAP[sid]); }
  window.ITF_PTV3_MOUNT = {
    worlds: worlds,
    register: function (screenId, fn) { this.worlds[screenId] = fn; }
  };
})();
