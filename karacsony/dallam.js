// Karácsonyi dallam a Karácsony oldal fejlécében – „We Wish You a Merry Christmas”
// A dal közkincs; a hangot a böngésző itt helyben állítja elő (zenedoboz-hangszín), hangfájl nincs.
// Csak a látogató kattintására szól (a böngészők az automatikus lejátszást tiltják).
(function () {
  var gomb = document.getElementById('xzene');
  if (!gomb) return;
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) { gomb.hidden = true; return; }

  // G-dúr; [hang, hossz negyedekben]
  var N = { D4: 293.66, E4: 329.63, Fs4: 369.99, G4: 392.0, A4: 440.0, B4: 493.88, C5: 523.25, D5: 587.33,
            E2: 82.41, G2: 98.0, A2: 110.0, C3: 130.81, D3: 146.83 };
  var dallam = [
    ['D4', 1],
    ['G4', 1], ['G4', .5], ['A4', .5], ['G4', .5], ['Fs4', .5],
    ['E4', 1], ['E4', 1], ['E4', 1],
    ['A4', 1], ['A4', .5], ['B4', .5], ['A4', .5], ['G4', .5],
    ['Fs4', 1], ['D4', 1], ['D4', 1],
    ['B4', 1], ['B4', .5], ['C5', .5], ['B4', .5], ['A4', .5],
    ['G4', 1], ['E4', 1], ['D4', .5], ['D4', .5],
    ['E4', 1], ['A4', 1], ['Fs4', 1],
    ['G4', 3]
  ];
  // basszus ütemenként (az első, felütéses negyed után)
  var basszus = ['G2', 'C3', 'A2', 'D3', 'E2', 'C3', 'D3', 'G2'];
  var NEGYED = 0.42; // mp
  var ctx = null, fo = null, idozito = null, szol = false;

  function hang(freq, t, hossz, hangero) {
    var o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain();
    o1.type = 'sine'; o1.frequency.value = freq;
    o2.type = 'sine'; o2.frequency.value = freq * 2.01; // halk felhang – zenedobozos csengés
    g2.gain.value = 0.28;
    var lecseng = Math.max(0.9, hossz * 1.6);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(hangero, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + lecseng);
    o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(fo);
    o1.start(t); o2.start(t); o1.stop(t + lecseng + 0.05); o2.stop(t + lecseng + 0.05);
  }

  function egyKor(t0) {
    var t = t0, utem = -1, poz = 0; // poz: negyedek a felütés után
    dallam.forEach(function (n, i) {
      hang(N[n[0]], t, n[1] * NEGYED, 0.22);
      if (i > 0) {
        var u = Math.floor(poz / 3);
        if (u !== utem && u < basszus.length) { utem = u; hang(N[basszus[u]], t, 3 * NEGYED, 0.12); }
        poz += n[1];
      }
      t += n[1] * NEGYED;
    });
    return t - t0;
  }

  function lejatszas() {
    var hossz = egyKor(ctx.currentTime + 0.1);
    idozito = setTimeout(function () { if (szol) lejatszas(); }, (hossz + 1.6) * 1000); // rövid szünet, majd újra
  }

  function be() {
    ctx = ctx || new AC();
    if (ctx.state === 'suspended') ctx.resume();
    fo = ctx.createGain();
    fo.gain.setValueAtTime(0.0001, ctx.currentTime);
    fo.gain.exponentialRampToValueAtTime(0.6, ctx.currentTime + 1.2);
    fo.connect(ctx.destination);
    szol = true; lejatszas();
    gomb.setAttribute('aria-pressed', 'true'); gomb.classList.add('szol');
  }

  function ki() {
    szol = false; clearTimeout(idozito);
    var regi = fo;
    if (regi) {
      regi.gain.cancelScheduledValues(ctx.currentTime);
      regi.gain.setValueAtTime(regi.gain.value || 0.6, ctx.currentTime);
      regi.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
      setTimeout(function () { try { regi.disconnect(); } catch (e) {} }, 800);
    }
    gomb.setAttribute('aria-pressed', 'false'); gomb.classList.remove('szol');
  }

  gomb.addEventListener('click', function () { szol ? ki() : be(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && szol) ki(); });
})();
