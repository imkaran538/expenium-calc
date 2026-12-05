/* voice.js - a small word recognizer written from scratch (no speech API, no AI, no server).
   Pipeline: microphone -> 16 kHz audio -> split into words by loudness -> MFCC features
             -> DTW (dynamic time warping) match against examples YOU recorded.
   It learns your voice and a limited vocabulary. It does not understand free speech. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.VoiceRec = factory();
})(typeof self !== "undefined" ? self : this, function () {
  var SR = 16000, FRAME = 400, HOP = 160, NFFT = 512, NMEL = 26, NCEP = 13, LIFTER = 22;
  var NDIM = (NCEP - 1) * 2; // 12 cepstral values + 12 deltas = 24 numbers per frame

  /* ---------- 1. Signal processing ---------- */
  function fft(re, im) { // in-place radix-2 FFT
    var n = re.length, i, j = 0, k, t, bit;
    for (i = 1; i < n; i++) {
      bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    for (var len = 2; len <= n; len <<= 1) {
      var ang = -2 * Math.PI / len;
      for (i = 0; i < n; i += len) {
        for (k = 0; k < len / 2; k++) {
          var wr = Math.cos(ang * k), wi = Math.sin(ang * k), a = i + k, b = a + len / 2;
          var xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr;
          re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
        }
      }
    }
  }
  function hz2mel(f) { return 2595 * Math.log10(1 + f / 700); }
  function mel2hz(m) { return 700 * (Math.pow(10, m / 2595) - 1); }

  var WIN = new Float32Array(FRAME), FB = [], DCT = [], LIFT = new Float32Array(NCEP);
  (function () {
    var i, k, m, c, bins = NFFT / 2 + 1, lo = hz2mel(100), hi = hz2mel(7600), pts = [];
    for (i = 0; i < FRAME; i++) WIN[i] = 0.54 - 0.46 * Math.cos(2 * Math.PI * i / (FRAME - 1));
    for (i = 0; i < NMEL + 2; i++) pts.push(Math.floor((NFFT + 1) * mel2hz(lo + (hi - lo) * i / (NMEL + 1)) / SR));
    for (m = 1; m <= NMEL; m++) {
      var row = new Float32Array(bins), up = (pts[m] - pts[m - 1]) || 1, down = (pts[m + 1] - pts[m]) || 1;
      for (k = pts[m - 1]; k < pts[m]; k++) row[k] = (k - pts[m - 1]) / up;
      for (k = pts[m]; k <= pts[m + 1] && k < bins; k++) row[k] = (pts[m + 1] - k) / down;
      FB.push(row);
    }
    for (c = 0; c < NCEP; c++) {
      DCT.push(new Float32Array(NMEL));
      for (m = 0; m < NMEL; m++) DCT[c][m] = Math.cos(Math.PI * c * (m + 0.5) / NMEL);
      LIFT[c] = 1 + (LIFTER / 2) * Math.sin(Math.PI * c / LIFTER);
    }
  })();

  // MFCC features for x[from..to): returns {n: frames, d: 24, f: flat Float32Array}
  function features(x, from, to) {
    from = from || 0; to = Math.min(to == null ? x.length : to, x.length);
    var nF = Math.max(1, Math.floor((to - from - FRAME) / HOP) + 1), re = new Float64Array(NFFT), im = new Float64Array(NFFT);
    var ceps = [], f, i, k, m, c, mean = new Float64Array(NCEP);
    for (f = 0; f < nF; f++) {
      var base = from + f * HOP;
      for (i = 0; i < NFFT; i++) {
        var idx = base + i, s = 0;
        if (i < FRAME) s = ((x[idx] || 0) - 0.97 * (idx > 0 ? (x[idx - 1] || 0) : 0)) * WIN[i]; // pre-emphasis + Hamming window
        re[i] = s; im[i] = 0;
      }
      fft(re, im);
      var pw = new Float64Array(NFFT / 2 + 1), mel = new Float64Array(NMEL), cep = new Float64Array(NCEP);
      for (k = 0; k <= NFFT / 2; k++) pw[k] = re[k] * re[k] + im[k] * im[k];
      for (m = 0; m < NMEL; m++) { var e = 0; for (k = 0; k < pw.length; k++) e += FB[m][k] * pw[k]; mel[m] = Math.log(Math.max(e, 1e-10)); }
      for (c = 0; c < NCEP; c++) { var sum = 0; for (m = 0; m < NMEL; m++) sum += mel[m] * DCT[c][m]; cep[c] = sum * LIFT[c]; mean[c] += cep[c] / nF; }
      ceps.push(cep);
    }
    var out = new Float32Array(nF * NDIM);
    for (f = 0; f < nF; f++) {
      for (c = 1; c < NCEP; c++) out[f * NDIM + c - 1] = ceps[f][c] - mean[c]; // remove the average (cancels mic and room colouring)
      for (c = 1; c < NCEP; c++) { // delta = how fast each value changes
        var d = 0;
        for (var n = 1; n <= 2; n++) d += n * (ceps[Math.min(nF - 1, f + n)][c] - ceps[Math.max(0, f - n)][c]);
        out[f * NDIM + NCEP - 1 + c - 1] = d / 10;
      }
    }
    return { n: nF, d: NDIM, f: out };
  }

  /* ---------- 2. Find the words inside a recording ---------- */
  function frameDb(x) {
    var n = Math.max(0, Math.floor((x.length - FRAME) / HOP) + 1), e = new Float32Array(n);
    for (var f = 0; f < n; f++) { var s = 0; for (var i = 0; i < FRAME; i++) { var v = x[f * HOP + i]; s += v * v; } e[f] = 10 * Math.log10(s / FRAME + 1e-10); }
    return e;
  }
  // returns [{from, to}] sample ranges. gapFrames = silence (in 10 ms frames) that separates two words.
  function segments(x, o) {
    o = o || {};
    var gap = o.gapFrames || 18, minLen = o.minFrames || 8, pad = 5, e = frameDb(x), n = e.length, f;
    if (n < minLen) return [];
    var sorted = Array.prototype.slice.call(e).sort(function (a, b) { return a - b; });
    var floor = sorted[Math.floor(n * 0.1)], peak = sorted[n - 1];
    if (peak - floor < 12) return []; // only noise
    var thr = Math.max(floor + 10, peak - 35), segs = [], s = -1, last = -1;
    for (f = 0; f < n; f++) {
      if (e[f] > thr) { if (s < 0) s = f; else if (f - last > gap) { segs.push([s, last]); s = f; } last = f; }
    }
    if (s >= 0) segs.push([s, last]);
    return segs.filter(function (g) { return g[1] - g[0] + 1 >= minLen; }).map(function (g) {
      return { from: Math.max(0, (g[0] - pad) * HOP), to: Math.min(x.length, (g[1] + pad) * HOP + FRAME) };
    });
  }

  /* ---------- 3. Compare a word with your recorded examples ---------- */
  function dtw(a, b) {
    var n = a.n, m = b.n, D = a.d, i, j, k, INF = 1e30;
    if (Math.max(n, m) / Math.min(n, m) > 2.5) return Infinity; // far too different in length
    var w = Math.ceil(0.25 * Math.max(n, m)), prev = new Float64Array(m + 1).fill(INF), cur = new Float64Array(m + 1), tmp;
    prev[0] = 0;
    for (i = 1; i <= n; i++) {
      cur.fill(INF);
      var mid = Math.round(i * m / n), jlo = Math.max(1, mid - w), jhi = Math.min(m, mid + w);
      for (j = jlo; j <= jhi; j++) {
        var s = 0;
        for (k = 0; k < D; k++) { var t = a.f[(i - 1) * D + k] - b.f[(j - 1) * D + k]; s += t * t; }
        cur[j] = Math.sqrt(s) + Math.min(prev[j], cur[j - 1], prev[j - 1]);
      }
      tmp = prev; prev = cur; cur = tmp;
    }
    return prev[m] / (n + m);
  }
  // templates: { wordId: [features, ...] } -> best word, plus how clear the win was (conf 0..1)
  function classify(feat, templates) {
    var ranks = [];
    Object.keys(templates).forEach(function (id) {
      var best = Infinity;
      templates[id].forEach(function (t) { var d = dtw(feat, t); if (d < best) best = d; });
      ranks.push({ id: id, dist: best });
    });
    ranks.sort(function (a, b) { return a.dist - b.dist; });
    if (!ranks.length || !isFinite(ranks[0].dist)) return { id: null, dist: Infinity, conf: 0, ranks: ranks };
    var d1 = ranks[0].dist, d2 = ranks[1] && isFinite(ranks[1].dist) ? ranks[1].dist : null;
    return { id: ranks[0].id, dist: d1, conf: d2 ? (d2 - d1) / d2 : 1, ranks: ranks };
  }

  /* ---------- 4. Microphone ---------- */
  function concat(chunks) {
    var n = 0, i; chunks.forEach(function (c) { n += c.length; });
    var y = new Float32Array(n), p = 0; chunks.forEach(function (c) { y.set(c, p); p += c.length; });
    return y;
  }
  function resample(x, rate) { // average-and-skip down to 16 kHz
    if (rate === SR) return x;
    var r = rate / SR, n = Math.floor(x.length / r), y = new Float32Array(n);
    for (var i = 0; i < n; i++) { var a = Math.floor(i * r), b = Math.min(x.length, Math.floor((i + 1) * r)), s = 0; for (var j = a; j < b; j++) s += x[j]; y[i] = s / Math.max(1, b - a); }
    return y;
  }
  function median(a) { var s = a.slice().sort(function (p, q) { return p - q; }); return s.length ? s[Math.floor(s.length / 2)] : 0; }

  // Records until you stop talking. o: {endSilenceMs, maxMs, waitMs, onLevel, control}. o.control.stop() ends it early.
  function record(o) {
    o = o || {};
    var ctl = o.control || {};
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(function (stream) {
      var AC = window.AudioContext || window.webkitAudioContext, ctx = new AC();
      if (ctx.resume) ctx.resume();
      var src = ctx.createMediaStreamSource(stream), proc = ctx.createScriptProcessor(4096, 1, 1), mute = ctx.createGain();
      mute.gain.value = 0; src.connect(proc); proc.connect(mute); mute.connect(ctx.destination);
      return new Promise(function (resolve) {
        var chunks = [], t0 = Date.now(), calib = [], floor = null, heard = false, lastVoice = 0, done = false;
        function finish() {
          if (done) return; done = true;
          proc.onaudioprocess = null;
          try { src.disconnect(); proc.disconnect(); mute.disconnect(); } catch (e) {}
          stream.getTracks().forEach(function (t) { t.stop(); });
          var rate = ctx.sampleRate; ctx.close();
          resolve(resample(concat(chunks), rate));
        }
        ctl.stop = finish;
        proc.onaudioprocess = function (e) {
          var x = e.inputBuffer.getChannelData(0), s = 0, i;
          chunks.push(new Float32Array(x));
          for (i = 0; i < x.length; i++) s += x[i] * x[i];
          var rms = Math.sqrt(s / x.length), now = Date.now() - t0;
          if (o.onLevel) o.onLevel(rms);
          if (now < 300) { calib.push(rms); return; } // first 0.3 s: measure the room noise
          if (floor === null) floor = Math.min(0.02, Math.max(0.003, median(calib)));
          if (rms > floor * 3) { heard = true; lastVoice = now; }
          if ((heard && now - lastVoice > (o.endSilenceMs || 1000)) || now > (o.maxMs || 8000) || (!heard && now > (o.waitMs || 5000))) finish();
        };
      });
    });
  }

  /* ---------- 5. Save and load examples ---------- */
  function pack(f) { var a = new Array(f.f.length); for (var i = 0; i < a.length; i++) a[i] = Math.round(f.f[i] * 1000) / 1000; return { n: f.n, d: f.d, f: a }; }
  function unpack(p) { return { n: p.n, d: p.d, f: Float32Array.from(p.f) }; }

  return { record: record, segments: segments, features: features, classify: classify, dtw: dtw, pack: pack, unpack: unpack, _fft: fft, SR: SR };
});
