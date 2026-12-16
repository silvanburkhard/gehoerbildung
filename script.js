'use strict';
const $ = id => document.getElementById(id);

/* ---------- Klänge ---------- */
const I = (id, n, name) => ({id, big:id, small:name, name, semis:[0,n]});
const C = (id, big, name, semis, small='', labels={}) => ({id, big, name, semis, small, labels});
const DATA = {
  int:{title:'Intervalle', which:'Welches Intervall', modes:['hear','echo','sing'], items:[
    I('k2',1,'kleine Sekunde'), I('g2',2,'grosse Sekunde'), I('k3',3,'kleine Terz'), I('g3',4,'grosse Terz'),
    I('r4',5,'reine Quarte'), I('TT',6,'Tritonus'), I('r5',7,'reine Quinte'), I('k6',8,'kleine Sexte'),
    I('g6',9,'grosse Sexte'), I('k7',10,'kleine Septime'), I('g7',11,'grosse Septime'), I('r8',12,'reine Oktave')]},
  tri:{title:'Dreiklänge', which:'Welchen Dreiklang', modes:['hear','echo'], items:[
    C('dur0','Dur','Dur, Grundstellung',[0,4,7],'Grundstellung'), C('dur1','Dur','Dur, 1. Umkehrung',[0,3,8],'1. Umkehrung'),
    C('dur2','Dur','Dur, 2. Umkehrung',[0,5,9],'2. Umkehrung'), C('moll0','Moll','Moll, Grundstellung',[0,3,7],'Grundstellung'),
    C('moll1','Moll','Moll, 1. Umkehrung',[0,4,9],'1. Umkehrung'), C('moll2','Moll','Moll, 2. Umkehrung',[0,5,8],'2. Umkehrung'),
    C('dim','verm.','vermindert',[0,3,6],'vermindert',{6:'v5'}), C('aug','überm.','übermässig',[0,4,8],'übermässig',{8:'ü5'}), C('sus4','sus4','sus4',[0,5,7],'Quartvorhalt')]},
  sev:{title:'Vierklänge', which:'Welchen Vierklang', modes:['hear','echo'], items:[
    C('maj7','maj7','Major-Septakkord',[0,4,7,11],'Major-Septakkord'), C('dom7','Dominant7','Dominantseptakkord',[0,4,7,10],'Dominantseptakkord'),
    C('m7','m7','Moll-Septakkord',[0,3,7,10],'Moll-Septakkord'), C('m7b5','m7♭5','halbvermindert',[0,3,6,10],'halbvermindert',{6:'v5'})]}
};
const MODES = {hear:'Erkennen', echo:'Nachsingen', sing:'Frei singen'};
const SHORT = Object.fromEntries(DATA.int.items.map(i => [i.semis[1], i.id]));
const find = (cat, id) => DATA[cat].items.find(i => i.id === id);

/* ---------- Ton- und Akkordnamen (deutsch: H und B) ---------- */
const LETTERS = [['C',0],['D',2],['E',4],['F',5],['G',7],['A',9],['H',11]];
const ROOT = {dur1:8, dur2:5, moll1:9, moll2:5};                       // Halbtöne vom tiefsten Ton zum Grundton
const STEP = [0,1,1,2,2,3,4,4,4,5,6,6];                                // Halbtöne über dem Grundton → Tonschritte im Akkord
const STEP_INT = [0,1,1,2,2,3,3,4,5,5,6,6,7];                          // dasselbe für Intervalle (Tritonus als ü4)
function noteName(letter, acc) {
  const n = LETTERS[letter][0];
  if (n === 'H' && acc < 0) return acc === -1 ? 'B' : 'Heses';
  if (acc < 0) return n + (n === 'A' || n === 'E' ? 's' : 'es') + 'es'.repeat(-acc-1);
  return n + 'is'.repeat(acc);
}
/* Schreibt die Töne so, dass möglichst wenige Vorzeichen nötig sind. low: tiefster Ton (MIDI) */
function spell(item, low) {
  const isInt = item.id in INTERVAL, off = ROOT[item.id] || 0, root = (low + off) % 12;
  const rel = item.semis.map(s => isInt ? s : (s - off + 12) % 12), steps = isInt ? STEP_INT : STEP;
  let best;
  LETTERS.forEach(([, pc], l) => {
    const diff = (a, b) => ((a - b + 18) % 12) - 6;                    // Vorzeichen, −6 bis 5
    const acc = diff(root, pc); if (Math.abs(acc) > 1) return;
    const tones = rel.map(x => { const k = (l + steps[x]) % 7; return [k, diff(root + x, LETTERS[k][1])]; });
    const cost = tones.reduce((c, [, a]) => c + Math.abs(a) + (Math.abs(a) > 1 ? 5 : 0), 0) + (acc === (root === 6 ? -1 : 1) ? .5 : 0)
      + (['Ces','Fes','Eis','His'].includes(noteName(l, acc)) ? 10 : 0);       // diese Grundtöne liest niemand gern
    if (!best || cost < best.cost) best = {cost, root:noteName(l, acc), tones:tones.map(t => noteName(...t))};
  });
  return best;
}
const INTERVAL = Object.fromEntries(DATA.int.items.map(i => [i.id, 1]));
const CHORD = {dur:r => `${r}-Dur`, moll:r => `${r.toLowerCase()}-Moll`, dim:r => `${r} verm.`, aug:r => `${r} überm.`, sus4:r => `${r} sus4`,
  maj7:r => `${r}maj7`, dom7:r => `${r}7`, m7:r => `${r}m7`, m7b5:r => `${r}m7♭5`};
/* Name und Töne dessen, was in dieser Aufgabe erklingt, z. B. C-Dur und [E, G, C] (tiefster zuerst) */
function named(item, q) {
  const {root, tones} = spell(item, q.dir === 'down' ? q.start - item.semis.at(-1) : q.start);
  return {name: (CHORD[item.id] || CHORD[item.id.slice(0, -1)])?.(root) || item.big, tones};
}

/* Klaviere: id ist der Dateiname in klaviere/ */
const PIANOS = [['steinway','Steinway B','klar'], ['steinway-weich','Steinway B','weich'],
  ['yamaha-c3','Yamaha C3','räumlich'], ['yamaha-c5','Yamaha C5','Konzertflügel']];

/* Stimmlagen: id, Name, Umfang als Text, tiefster und höchster Ton (MIDI). Alle Aufgaben bleiben in diesem Umfang. */
const VOICES = [['sopran','Sopran','hoch, c′ bis g″',60,79], ['alt','Alt','mittelhoch, g bis d″',55,74],
  ['tenor','Tenor','mitteltief, c bis g′',48,67], ['bass','Bass','tief, F bis c′',41,60]];
const voice = () => VOICES.find(v => v[0] === cfg.voice);

/* ---------- Speicher ---------- */
const DEFAULTS = {cat:'int', mode:'hear', voice:'', piano:'steinway', phones:false, names:true, play:['up','down'], stats:{},
  on:{int:['k2','g2','k3','g3','r4','r5','k6','g6','r8'], tri:DATA.tri.items.map(i=>i.id), sev:DATA.sev.items.map(i=>i.id)}};
let cfg = structuredClone(DEFAULTS);
try { cfg = {...cfg, ...JSON.parse(localStorage.getItem('gehoer') || '{}')}; } catch {}
if (!PIANOS.some(p => p[0] === cfg.piano)) cfg.piano = DEFAULTS.piano;
if (!voice()) cfg.voice = '';      // noch nicht gewählt: zuerst danach fragen
const save = () => { try { localStorage.setItem('gehoer', JSON.stringify(cfg)); } catch {} };
const active = () => DATA[cfg.cat].items.filter(i => cfg.on[cfg.cat].includes(i.id));

const statKey = id => `${cfg.cat}/${cfg.mode}/${id}`;
const stat = id => cfg.stats[statKey(id)] || {right:0, total:0, err:.3};   // err: gleitende Fehlerquote
function record(id, ok, confusedWith) {
  const s = {...stat(id)};
  s.total++; if (ok) s.right++;
  s.err = .7*s.err + (ok ? 0 : .3);
  cfg.stats[statKey(id)] = s;
  if (confusedWith) { const c = {...stat(confusedWith)}; c.err = Math.min(1, c.err + .15); cfg.stats[statKey(confusedWith)] = c; }
  S.total++; if (ok) S.right++;
  save();
}
function pickItem(last) {
  const pool = active().map(i => ({i, w:(1 + 5*stat(i.id).err) * (i.id === last ? .25 : 1)}));
  let r = Math.random() * pool.reduce((a,p) => a + p.w, 0);
  return (pool.find(p => (r -= p.w) < 0) || pool[0]).i;
}

/* ---------- Ton ---------- */
let ctx, out, wave, piano, loading, sounding = [], quietAt = 0;
function setSession(type) { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch {} }
async function audio() {
  if (!ctx) {
    if (!mic.stream) setSession('playback');   // iPhone: Ton auch bei Stummschalter
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    out = ctx.createDynamicsCompressor(); out.connect(ctx.destination);
    out.threshold.value = -10; out.knee.value = 8; out.ratio.value = 4;   // nur Spitzen abfangen, Anschlag bleibt natürlich
    const amp = [0,1,.55,.32,.2,.1,.06,.03];
    loading = loadPiano();
    wave = ctx.createPeriodicWave(new Float32Array(amp.length), new Float32Array(amp));
  }
  if (ctx.state !== 'running') await ctx.resume();
  await loading;
}
/* Jedes Klavier ist eine eigene Datei und wird erst geladen, wenn es gewählt ist. Als <script>, damit es auch per Doppelklick geht. */
const KLAVIERE = {}, files = {};
function fetchPiano(id) {
  return files[id] ||= new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = `klaviere/${id}.js`;
    s.onload = ok; s.onerror = () => { delete files[id]; s.remove(); no(new Error(id)); };
    document.head.append(s); });
}
/* Schlägt das Laden fehl, bleibt der bisherige Klang (am Anfang der künstliche). Liefert, ob das gewählte Klavier spielt. */
async function loadPiano(id = cfg.piano) {
  try {
    await fetchPiano(id);
    const p = await Promise.all(Object.entries(KLAVIERE[id]).map(async ([m, b64]) =>
      ({m:+m, buf:await ctx.decodeAudioData(Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer)})));
    if (id === cfg.piano) piano = p;   // inzwischen anders gewählt? Dann verwerfen.
    return true;
  } catch { return false; }
}
fetchPiano(cfg.piano).catch(() => {});   // schon laden, bevor jemand auf Starten tippt
const hz = m => 440 * 2 ** ((m-69)/12);
function hush() {
  for (const {o,g} of sounding) { try { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0, ctx.currentTime, .02); o.stop(ctx.currentTime+.12); } catch {} }
  sounding = []; mark('');
}
/* groups: Liste von Tongruppen, die nacheinander klingen. Liefert die Dauer in ms. */
function play(groups, {step=.75, len=1, delay=.05, keep=false} = {}) {
  if (!keep) hush();
  const t0 = ctx.currentTime + delay;
  groups.forEach((notes, k) => notes.forEach(m => {
    const g = ctx.createGain(), t = t0 + k*step; let o;
    if (piano) {
      const s = piano.reduce((a,b) => Math.abs(b.m-m) < Math.abs(a.m-m) ? b : a), peak = .8/Math.sqrt(notes.length);
      o = ctx.createBufferSource(); o.buffer = s.buf; o.playbackRate.value = 2 ** ((m-s.m)/12);
      g.gain.setValueAtTime(peak, t); g.gain.setValueAtTime(peak, t+len-.3); g.gain.exponentialRampToValueAtTime(peak*.001, t+len);   // weich gedämpft
    } else {
      const peak = .32/Math.sqrt(notes.length);
      o = ctx.createOscillator(); o.setPeriodicWave(wave); o.frequency.value = hz(m);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t+.012);
      g.gain.exponentialRampToValueAtTime(peak*.3, t+len*.75); g.gain.linearRampToValueAtTime(0, t+len);
    }
    o.connect(g).connect(out); o.start(t); o.stop(t+len+.02);
    const n = {o,g}; sounding.push(n); o.onended = () => { sounding = sounding.filter(x => x !== n); };
  }));
  const ms = (delay + (groups.length-1)*step + len) * 1000;
  quietAt = performance.now() + ms + 200;
  return ms;
}
const notesOf = (item, q) => item.semis.map(s => q.dir === 'down' ? q.start - s : q.start + s);
/* kind: 'sim' alle Töne zusammen, 'seq' nacheinander */
function playAs(item, q, kind, delay, keep) {
  const n = notesOf(item, q), ms = kind === 'sim' ? play([n], {len:2.2, delay, keep}) : play(n.map(x => [x]), {delay, keep});
  mark(kind, ms); return ms;
}
const playItem = (item, q, delay, keep) => playAs(item, q, q.dir === 'sim' ? 'sim' : 'seq', delay, keep);
/* Hebt den Knopf hervor, dessen Klang gerade läuft. */
let marked = '', markTimer;
function mark(kind, ms) {
  marked = kind; clearTimeout(markTimer); if (kind) markTimer = setTimeout(mark, ms, '');
  document.querySelectorAll('#pair .btn').forEach(b => b.classList.toggle('on', b.dataset.id === (kind || (loopTimer && loopKind))));
}

/* ---------- Mikrofon ---------- */
const mic = {stream:null, src:null, an:null, buf:null};
const MIC = {echoCancellation:false, noiseSuppression:false, autoGainControl:false};
async function micOn() {
  if (mic.stream) return;
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('insecure');
  setSession('play-and-record');
  mic.stream = await navigator.mediaDevices.getUserMedia({audio:MIC});
  if (phones()) await useBuiltInMic();
  mic.stream.getAudioTracks()[0].onended = () => { if (mic.stream) { micOff(); reset(); } };
}
function micWire() {
  if (mic.src) return;
  mic.src = ctx.createMediaStreamSource(mic.stream);
  mic.an = ctx.createAnalyser(); mic.an.fftSize = 2048; mic.buf = new Float32Array(2048);
  const mute = ctx.createGain(); mute.gain.value = 0;
  mic.src.connect(mic.an).connect(mute).connect(ctx.destination);
}
function micOff() {
  const s = mic.stream; mic.stream = null;
  s?.getTracks().forEach(t => t.stop());
  mic.src?.disconnect(); mic.an?.disconnect(); mic.src = mic.an = null;
  setSession('playback');
}
/* Bluetooth-Kopfhörer klingen schlecht, solange ihr eigenes Mikrofon läuft. Am Computer darum das eingebaute nehmen.
   Auf iPhone und iPad entscheidet das System, weil ein Wechsel den Ton auf den Lautsprecher legen kann. */
async function useBuiltInMic() {
  if (/iPhone|iPad|Android/.test(navigator.userAgent) || navigator.maxTouchPoints > 1) return;
  try {
    const own = /built-?in|integriert|eingebaut|macbook|imac/i, now = mic.stream.getAudioTracks()[0];
    if (own.test(now.label)) return;
    const d = (await navigator.mediaDevices.enumerateDevices()).find(d => d.kind === 'audioinput' && own.test(d.label));
    if (!d) return;
    const s = await navigator.mediaDevices.getUserMedia({audio:{...MIC, deviceId:{exact:d.deviceId}}});
    now.stop(); mic.stream = s;
  } catch {}
}
/* Grundtonerkennung nach YIN. Liefert Hz oder null. */
function detectPitch(x, rate) {
  let sum = 0; for (const v of x) sum += v*v;
  if (Math.sqrt(sum/x.length) < .005) return null;
  const max = Math.min(Math.floor(rate/60), x.length >> 1), min = Math.floor(rate/1200), W = x.length - max;
  const d = new Float32Array(max+1); let run = 0; d[0] = 1;
  for (let t=1; t<=max; t++) {
    let s = 0; for (let i=0; i<W; i++) { const e = x[i]-x[i+t]; s += e*e; }
    run += s; d[t] = run ? s*t/run : 1;
  }
  for (let t=min; t<max; t++) if (d[t] < .15) {
    while (t+1 < max && d[t+1] < d[t]) t++;
    const a = d[t-1], b = d[t], c = d[t+1], q = a - 2*b + c;
    return rate / (t + (q ? (a-c)/(2*q) : 0));
  }
  return null;
}

/* ---------- Ablauf ---------- */
const TOL = .4, HOLD = 500, GAP = 160;       // Halbtöne, ms, ms
const S = {phase:'idle', q:null, picked:null, self:false, err:'', right:0, total:0};
let run = 0, timer = 0;
const isSing = () => cfg.mode !== 'hear';
const phones = () => cfg.phones && cfg.mode === 'echo';   // Klang läuft weiter, während gesungen wird

/* Wiederholt den ganzen Klang, bis alle Töne gesungen sind. */
let loopTimer = 0, loopKind = 'sim';
function loop(on, wait=0) {
  clearTimeout(loopTimer); loopTimer = 0;
  if (!on) return;
  const me = run, n = S.q.targets.length, seq = loopKind === 'seq', tick = () => {
    if (me !== run || S.phase !== 'sing') { loopTimer = 0; return; }
    if (seq) play(S.q.targets.map(x => [x]), {keep:true}); else play([S.q.targets], {len:2.9, keep:true});
    loopTimer = setTimeout(tick, seq ? n*750 + 600 : 2600);
  };
  loopTimer = setTimeout(tick, wait);
}

function reset() { run++; clearInterval(timer); loop(false); if (ctx) hush(); S.phase = 'idle'; S.q = null; S.picked = null; render(); }

async function start(self) {
  const me = ++run; S.err = ''; S.self = !!self;
  if (isSing() && !self) {
    try { await micOn(); }
    catch (e) {
      if (me !== run) return;
      setSession('playback');
      S.err = e.message === 'insecure' ? 'Das Mikrofon funktioniert nur über eine HTTPS-Adresse. Du kannst ohne Mikrofon üben.'
        : e.name === 'NotFoundError' ? 'Kein Mikrofon gefunden. Schliesse eines an oder übe ohne.'
        : 'Kein Zugriff auf das Mikrofon. Erlaube es in den Browser-Einstellungen oder übe ohne.';
      return render();
    }
    if (me !== run) { if (!isSing()) micOff(); return; }
  }
  await audio();
  if (me !== run) return;
  if (isSing() && !self) micWire();
  next();
}

function next() {
  run++; clearInterval(timer); loop(false);
  const item = pickItem(S.q?.item.id), top = item.semis.at(-1);
  let dir = 'sim';
  if (cfg.cat === 'int' && cfg.mode !== 'echo') {
    let d = cfg.play; if (cfg.mode === 'sing') { d = d.filter(x => x !== 'sim'); if (!d.length) d = ['up']; }
    dir = d[Math.floor(Math.random()*d.length)];
  }
  const [,,, from, to] = voice(), low = from + Math.floor(Math.random()*(to - top - from + 1));
  const q = {item, dir, start: dir === 'down' ? low+top : low};
  q.targets = notesOf(item, q);
  q.tones = q.targets.map(() => '');           // '' | 'ok' | 'help' (Lösung vorher gehört) | 'skip'
  Object.assign(q, {step:0, shift:null, heard:false, held:0, lastHit:0, hist:[]});
  Object.assign(S, {q, picked:null, phase: isSing() ? 'sing' : 'ask', solved:false});
  render(); replay();
  if (isSing() && !S.self) { let t = performance.now(); timer = setInterval(() => { const n = performance.now(); listen(n, n-t); t = n; }, 40); }
}

/* Erstes Abspielen einer neuen Aufgabe */
async function replay() {
  const me = run; await audio(); if (me !== run) return;
  const q = S.q; q.held = 0; q.hist = [];
  if (phones() && S.phase === 'sing') { loopKind = 'sim'; hush(); loop(true); return render(); }
  if (cfg.mode === 'sing' && S.phase === 'sing') play([[q.start]], {len:1.3});
  else playItem(q.item, q);
}
/* Die beiden festen Knöpfe «Zusammen» und «Nacheinander» */
async function hear(kind) {
  const me = run; await audio(); if (me !== run) return;
  const q = S.q; q.held = 0; q.hist = [];
  if (phones() && S.phase === 'sing') {            // Dauerklang: wechseln oder anhalten
    const stop = loopTimer && loopKind === kind;
    loop(false); hush(); loopKind = kind; if (!stop) loop(true); return render();
  }
  if (cfg.mode === 'sing' && S.phase === 'sing') { q.heard = true; if (S.self) render(); }
  playAs(S.phase === 'done' ? S.view : q.item, q, kind);
}

function listen(now, dt) {
  const q = S.q; if (S.phase !== 'sing' || !mic.an) return;
  if (!phones() && now < quietAt) { q.held = 0; q.hist = []; return showVoice(null, 'Hör zu …'); }
  mic.an.getFloatTimeDomainData(mic.buf);
  const f = detectPitch(mic.buf, ctx.sampleRate);
  if (f) { q.hist.push(69 + 12*Math.log2(f/440)); if (q.hist.length > 5) q.hist.shift(); q.lastSound = now; }
  else if (now - (q.lastSound || 0) > GAP) { q.hist = []; q.held = 0; return showVoice(null, 'Sing jetzt'); }
  if (!q.hist.length) return;
  const m = [...q.hist].sort((a,b) => a-b)[q.hist.length >> 1];
  let d = m - q.targets[q.step];
  const shift = q.shift ?? 12*Math.round(d/12);   // erster Ton legt die Oktave fest
  d -= shift;
  if (Math.abs(d) <= TOL) {
    if (f) q.held += dt; q.lastHit = now;
    if (q.held >= HOLD) { q.shift = shift; return advance('ok'); }
    return showVoice(d, 'Halten …', true);
  }
  if (now - q.lastHit > GAP) q.held = 0;
  const oct = Math.abs(Math.abs(d)-12) <= TOL ? 'Eine Oktave ' : Math.abs(d) < 1 ? 'Etwas ' : '';
  const word = d < 0 ? 'zu tief' : 'zu hoch';
  showVoice(d, oct ? oct + word : word[0].toUpperCase() + word.slice(1));
}

function advance(result) {
  const q = S.q;
  q.tones[q.step] = result === 'ok' && q.heard && q.step ? 'help' : result;
  Object.assign(q, {step:q.step+1, held:0, hist:[]});
  if (q.step >= q.targets.length) return sung();
  render();
}
function sung() {
  clearInterval(timer); loop(false);
  if (cfg.mode === 'echo') { S.phase = 'ask'; return render(); }
  finish(S.q.tones.every(t => t === 'ok'));
  playItem(S.q.item, S.q, .3);
}
function finish(ok) {
  S.phase = 'done'; S.solved = ok;
  record(S.q.item.id, ok, S.picked && S.picked !== S.q.item.id ? S.picked : null);
  render();
}

function answer(id) {
  const q = S.q, chosen = find(cfg.cat, id);
  if (S.phase === 'done') return audio().then(() => { playItem(chosen, q); drawItem(chosen, q); });
  S.picked = id;
  const right = id === q.item.id, sangAll = S.self || cfg.mode !== 'echo' || q.tones.every(t => t === 'ok');
  finish(right && sangAll);
  audio().then(() => {
    if (right) return playItem(q.item, q);
    const me = run, ms = playItem(chosen, q);           // erst deine Antwort, dann die richtige
    playItem(q.item, q, ms/1000 + .35, true);
    drawItem(chosen, q);
    setTimeout(() => { if (me === run && S.phase === 'done') drawItem(q.item, q); }, ms + 350);
  });
}

async function help() {           // nur den gesuchten Ton
  const me = run; await audio(); if (me !== run) return;
  S.q.held = 0; play([[S.q.targets[S.q.step]]], {len:1.2});
  if (loopTimer) loop(true, 1400);
}

/* ---------- Darstellung ---------- */
const pct = r => r/12*100 + '%';
function el(cls, style, text='') { const e = document.createElement('div'); e.className = cls; Object.assign(e.style, style); e.textContent = text; return e; }
function rungs() { const L = $('ladder'); L.replaceChildren(); for (let i=0;i<=12;i++) L.append(el('rung',{bottom:pct(i)})); return L; }
function drawItem(item, q) {
  const nm = named(item, q), other = item !== q.item; S.view = item;     // die beiden Knöpfe spielen, was gezeigt wird
  $('ladder').classList.toggle('other', other);
  $('live').textContent = other ? `Zum Vergleich: ${item.id in INTERVAL || !cfg.names ? item.name : nm.name + (ROOT[item.id] ? `, ${item.small}` : '')}` : cfg.mode === 'sing' ? '' : 'Tippe andere Antworten an, um zu vergleichen.';
  const L = rungs(), down = q.dir === 'down', at = s => down ? 12-s : s, top = item.semis.at(-1);
  L.append(el('span',{bottom:pct(Math.min(at(0),at(top))), height:pct(top)}));
  item.semis.forEach((s, i) => {
    L.append(el('dot',{bottom:pct(at(s))}));
    const step = s ? item.labels?.[s] || SHORT[s] : '';
    const l = el('lab',{bottom:pct(at(s))}, cfg.names ? nm.tones[down ? item.semis.length-1-i : i] : step || (q.dir === 'sim' ? '' : 'Start'));
    if (cfg.names && step) { const small = document.createElement('small'); small.textContent = step; l.append(small); }
    L.append(l);
  });
}
function drawTuner() {
  const L = rungs();
  L.append(el('target',{bottom:pct(6-TOL), height:pct(2*TOL), marginBottom:0}), el('lab',{bottom:'50%'},'Ziel'),
    el('lab soft',{bottom:'100%'},'zu hoch'), el('lab soft',{bottom:'0%'},'zu tief'));
  const v = el('',{bottom:'50%'}); v.id = 'voice'; v.hidden = true; L.append(v);
}
function showVoice(d, text, hit) {
  const v = $('voice'); if (!v) return;
  v.hidden = d === null; v.className = hit ? 'hit' : '';
  if (d !== null) v.style.bottom = pct(Math.max(0, Math.min(12, d+6)));
  if ($('live').textContent !== text) $('live').textContent = text;
}

function seg(box, entries, current, onPick) {
  box.replaceChildren(...entries.map(([id, label]) => {
    const b = document.createElement('button'); b.textContent = label; b.dataset.id = id;
    b.setAttribute('aria-pressed', id === current); b.onclick = () => onPick(id); return b;
  }));
}
function btn(label, fn, primary) {
  const b = document.createElement('button'); b.className = 'btn' + (primary ? ' primary' : ''); b.textContent = label; b.onclick = fn; return b;
}
const ARROW = {up:'aufwärts', down:'abwärts', sim:''};
const DOTS = {sim:[[10,4],[10,10],[10,16]], seq:[[4,16],[10,10],[16,4]]};
function playBtn(kind) {
  const looping = loopTimer && loopKind === kind, text = looping ? 'Anhalten' : kind === 'sim' ? 'Zusammen' : 'Nacheinander';
  const b = btn('', () => hear(kind)); b.dataset.id = kind; b.classList.toggle('on', !!looping || marked === kind);
  b.innerHTML = `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">${looping ? '<rect x="4" y="4" width="12" height="12" rx="2"/>'
    : DOTS[kind].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="2.7"/>`).join('')}</svg>${text}`;
  b.setAttribute('aria-label', looping ? 'Klang anhalten' : kind === 'sim' ? 'Alle Töne zusammen abspielen' : 'Töne nacheinander abspielen');
  return b;
}
function steps() {
  const what = cfg.cat === 'int' ? 'das Intervall' : 'den Akkord';
  return {hear:[`Hör dir ${what} an, so oft du willst.`, 'Tippe an, was es war.', 'Vergleiche mit der Lösung.'],
    echo:[`Hör dir ${what} an.`, 'Sing die Töne einzeln nach, vom tiefsten zum höchsten.', 'Tippe an, was es war.'],
    sing:['Du liest, welches Intervall gesucht ist, und hörst den Startton.', 'Sing den Startton nach.', 'Sing danach den Zielton.']}[cfg.mode];
}

function render() {
  const ask = !cfg.voice;                        // beim ersten Öffnen: zuerst die Stimmlage
  $('welcome').hidden = !ask; document.querySelectorAll('#app > :not(#welcome)').forEach(e => e.classList.toggle('off', ask));
  if (ask) return welcome();
  const {phase, q} = S, mode = cfg.mode, done = phase === 'done', focused = document.activeElement?.dataset?.id;
  seg($('cats'), Object.entries(DATA).map(([k,v]) => [k, v.title]), cfg.cat, id => {
    cfg.cat = id; if (!DATA[id].modes.includes(cfg.mode)) cfg.mode = 'echo'; changed(); });
  seg($('modes'), DATA[cfg.cat].modes.map(m => [m, MODES[m]]), mode, id => { cfg.mode = id; changed(); });

  const {which} = DATA[cfg.cat];
  let big, sub = '', verdict = '', hint = '', cap = '';
  if (phase === 'idle') {
    big = {hear:`${which} hörst du?`, echo:'Sing nach, was du hörst', sing:'Sing das Intervall ohne Vorlage'}[mode];
    if (isSing()) hint = S.err || 'Das Mikrofon prüft deine Töne. Nichts wird gespeichert oder verschickt.';
  } else if (phase === 'ask') {
    big = mode === 'hear' ? `${which} hörst du?` : `${which} hast du gesungen?`;
    sub = 'Tippe die Antwort an.';
  } else if (phase === 'sing') {
    if (mode === 'sing') {
      big = `${q.item.name[0].toUpperCase()}${q.item.name.slice(1)} ${ARROW[q.dir]}`;
      sub = S.self ? (q.heard ? 'Hast du den Zielton getroffen?' : 'Sing den Startton und den Zielton. Hör dir danach die Lösung an.') : q.step ? 'Sing jetzt den Zielton.' : 'Sing zuerst den Startton.';
      cap = S.self ? 'Lösung anhören' : 'Lösung anhören (zählt dann als Hilfe)';
    } else {
      big = S.self ? 'Sing alle Töne nach' : `Sing Ton ${q.step+1} von ${q.targets.length}`;
      sub = S.self || !q.step ? 'Beginne mit dem tiefsten. Deine Oktave ist egal.' : 'Der nächsthöhere Ton.';
    }
  } else {
    const nm = named(q.item, q), tones = (q.dir === 'down' ? [...nm.tones].reverse() : nm.tones).join('\u00A0– ');
    big = cfg.names ? nm.name : q.item.big; sub = `${cfg.cat === 'int' ? `${q.item.name}, ${q.item.semis[1]}\u00A0${q.item.semis[1] === 1 ? 'Halbton' : 'Halbtöne'}` : q.item.small}${cfg.names ? `: ${tones}` : ''}`;
    verdict = S.solved ? '✓ Richtig' : S.picked === q.item.id ? '✗ Richtig bestimmt, aber nicht alle Töne gesungen'
      : S.picked ? '✗ Leider falsch' : q.tones.includes('help') && !q.tones.includes('skip') ? 'Getroffen, aber mit Hilfe' : '✗ Nicht getroffen';
  }
  $('big').textContent = big; $('sub').textContent = sub; $('hint').textContent = hint; $('hint').hidden = !hint;
  $('verdict').textContent = verdict; $('verdict').className = S.solved ? 'good' : verdict[0] === '✗' ? 'bad' : '';
  $('score').textContent = S.total ? `${S.right} von ${S.total} richtig` : '';
  $('live').textContent = ''; $('live').hidden = !(phase === 'sing' && !S.self || done && mode !== 'sing');
  $('live').className = done ? 'cmp' : ''; $('ladder').classList.remove('other');

  $('steps').hidden = phase !== 'idle';
  $('steps').replaceChildren(...(phase === 'idle' ? steps().map(t => { const li = document.createElement('li'); li.textContent = t; return li; }) : []));
  const ladder = done || phase === 'sing' && !S.self;      // nur zeigen, wenn es etwas zu sehen gibt
  $('ladder').hidden = !ladder; $('stage').classList.toggle('solo', !ladder);

  const showTones = q && isSing() && !S.self && phase !== 'idle';
  $('tones').hidden = !showTones;
  $('tones').replaceChildren(...(showTones ? q.tones.map((t,i) => {
    const li = document.createElement('li'), now = phase === 'sing' && i === q.step;
    li.className = t === 'ok' ? 'ok' : now ? 'now' : ''; li.textContent = t === 'ok' ? '✓' : t ? '–' : i+1;
    li.setAttribute('aria-label', `Ton ${i+1}: ${t === 'ok' ? 'getroffen' : t === 'help' ? 'mit Hilfe' : t === 'skip' ? 'übersprungen' : 'offen'}`);
    return li; }) : []));

  if (done) drawItem(q.item, q); else if (phase === 'sing' && !S.self) drawTuner();

  const M = [], P = [];
  if (phase === 'idle') {
    M.push(btn(isSing() ? 'Mit Mikrofon starten' : 'Starten', () => start(false), true));
    if (isSing()) M.push(btn('Ohne Mikrofon', () => start(true)));
    if (mode === 'echo') P.push(phonesRow(() => { save(); if (mic.stream) micOff(); }));
  } else if (done) {
    M.push(btn('Nächste Aufgabe', async () => { const me = run; await audio(); if (me === run) next(); }, true));
  } else if (phase === 'sing') {
    if (mode === 'sing' && S.self && q.heard) M.push(btn('Nicht getroffen', () => finish(false)), btn('Getroffen', () => finish(true)));
    else if (mode === 'sing') M.push(btn('Startton hören', replay));
    else if (S.self) M.push(btn('Fertig gesungen', () => { loop(false); hush(); S.phase = 'ask'; render(); }, true));
    else M.push(btn('Nur diesen Ton hören', help));
    if (!S.self) M.push(btn('Überspringen', () => advance('skip')));
  }
  $('option').replaceChildren(...P); $('option').hidden = !P.length;
  $('more').replaceChildren(...M); $('more').hidden = !M.length;
  $('cap').textContent = cap; $('cap').hidden = !cap;
  $('pair').replaceChildren(...(q ? [playBtn('sim'), playBtn('seq')] : [])); $('pair').hidden = !q;

  const items = active(), showAns = mode !== 'sing' && (phase === 'ask' || done);
  $('answers').hidden = !showAns;
  $('answers').style.gridTemplateColumns = `repeat(${items.length <= 4 ? 2 : 3},minmax(0,1fr))`;
  $('answers').replaceChildren(...(showAns ? items.map(i => {
    const b = document.createElement('button'); b.className = 'ans'; b.dataset.id = i.id;
    let mark = '';
    if (done && i.id === q.item.id) { b.classList.add('good'); mark = '✓ '; }
    else if (done && i.id === S.picked) { b.classList.add('bad'); mark = '✗ '; }
    b.textContent = mark + i.big;
    if (i.small) { const s = document.createElement('small'); s.textContent = i.small; b.append(s); }
    b.setAttribute('aria-label', i.name + (mark === '✓ ' ? ', richtig' : mark ? ', deine Antwort' : ''));
    b.onclick = () => answer(i.id); return b; }) : []));
  if (focused) document.querySelector(`#app [data-id="${focused}"]`)?.focus({preventScroll:true});
}
function welcome() {
  if ($('voices').childElementCount) return;
  let id = '';
  const go = btn('Weiter', () => { cfg.voice = id; save(); if (ctx) hush(); render(); }, true); go.disabled = true;
  $('voices').replaceChildren(...voiceRows('', v => { id = v; go.disabled = false; }));
  $('voiceGo').replaceChildren(go);
}
function changed() { save(); S.err = ''; if (!isSing() && mic.stream) micOff(); S.right = S.total = 0; reset(); }

/* ---------- Einstellungen ---------- */
function check(type, name, label, note, on, fn) {
  const l = document.createElement('label'), s = document.createElement('span'), e = document.createElement('em'), i = document.createElement('input');
  s.textContent = label; e.textContent = note; i.type = type; i.name = name; i.checked = on; i.onchange = () => fn(i); l.append(s, e, i); return l;
}
const phonesRow = after => check('checkbox', 'phones', 'Ich trage Kopfhörer', 'Klang läuft mit', cfg.phones, box => { cfg.phones = box.checked; after(); });
function group(title, rows, note) {
  const f = document.createDocumentFragment(), h = document.createElement('h3'), d = document.createElement('div');
  h.textContent = title; d.className = 'list'; d.setAttribute('role','group'); d.setAttribute('aria-label', title); d.append(...rows); f.append(h, d);
  if (note) { const p = document.createElement('p'); p.className = 'note'; p.textContent = note; f.append(p); }
  return f;
}
const toggle = (list, id, on, min) => { const n = on ? [...list, id] : list.filter(x => x !== id); return n.length < min ? null : n; };
/* Auswahl der Stimmlage, mit tiefstem und höchstem Ton als Probe */
const voiceRows = (current, pick) => VOICES.map(([id, name, note, from, to]) => check('radio', 'voice', name, note, current === id, async () => {
  pick(id);
  const me = run; await audio();
  if (me === run && !loopTimer && document.querySelector(`input[name=voice]:checked`)?.value === id) play([[from],[to]], {step:1, len:1.4});
})).map((row, i) => { row.lastChild.value = VOICES[i][0]; return row; });
let dirty = false;
async function choosePiano(id) {
  cfg.piano = id; save();
  const note = t => { if (cfg.piano === id) $('pianoNote').textContent = t; };
  note('Wird geladen …');
  await audio();
  const ok = await (loading = loadPiano(id));
  note(ok ? 'Beim Auswählen hörst du einen Akkord als Probe.' : 'Dieses Klavier konnte nicht geladen werden. Es klingt weiter das bisherige.');
  if (ok && cfg.piano === id && $('sheet').open && !loopTimer) play([[60,64,67]], {len:2.2});   // läuft der Klang schon, wechselt er beim nächsten Anschlag
}
function openSheet() {
  dirty = false; $('sheetTitle').textContent = 'Einstellungen';
  const B = $('sheetBody'); B.replaceChildren();
  B.append(group(`Diese ${DATA[cfg.cat].title} übst du`, DATA[cfg.cat].items.map(i => {
    const s = stat(i.id);
    return check('checkbox', i.id, cfg.cat === 'int' ? `${i.id}, ${i.name}` : i.id.startsWith('m7') || i.id === 'maj7' ? `${i.big}, ${i.name}` : i.name,
      s.total ? `${Math.round(100*s.right/s.total)} % von ${s.total}` : '', cfg.on[cfg.cat].includes(i.id), box => {
        const n = toggle(cfg.on[cfg.cat], i.id, box.checked, 2);
        if (!n) { box.checked = true; return; }
        cfg.on[cfg.cat] = n; dirty = true; save(); });
  }), `Die Prozente zeigen deine Trefferquote bei «${MODES[cfg.mode]}». Was du oft verwechselst, kommt häufiger.`));
  if (cfg.cat === 'int') B.append(group('Neue Intervalle erklingen zuerst', [['up','Aufwärts'],['down','Abwärts'],['sim','Zusammen']].map(([id,l]) =>
    check('checkbox', id, l, id === 'sim' ? 'nur Erkennen' : '', cfg.play.includes(id), box => {
      const n = toggle(cfg.play, id, box.checked, 1); if (!n) { box.checked = true; return; } cfg.play = n; dirty = true; save(); })),
    'Danach kannst du jederzeit «Zusammen» oder «Nacheinander» antippen.'));
  if (cfg.mode === 'echo') B.append(group('Nachsingen', [phonesRow(() => { save(); if (mic.stream) micOff(); dirty = true; })],
    'Ohne Kopfhörer würde das Mikrofon das Klavier statt deiner Stimme hören.'));
  B.append(group('Lösung', [check('checkbox', 'names', 'Ton- und Akkordnamen', 'z. B. C-Dur', cfg.names, box => {
    cfg.names = box.checked; save(); if (S.phase === 'done') render(); })]));
  B.append(group('Deine Stimmlage', voiceRows(cfg.voice, id => { cfg.voice = id; dirty = true; save(); }),
    'Beim Auswählen hörst du den tiefsten und den höchsten Ton.'));
  B.append(group('Klavier', PIANOS.map(([id,l,n]) =>
    check('radio', 'piano', l, n, cfg.piano === id, () => choosePiano(id))), 'Beim Auswählen hörst du einen Akkord als Probe.'));
  B.lastChild.id = 'pianoNote'; B.lastChild.setAttribute('role', 'status');
  const r = btn('Fortschritt löschen', () => {
    if (!r.dataset.sure) { r.dataset.sure = 1; r.textContent = 'Wirklich alles löschen?'; return; }
    cfg.stats = {}; S.right = S.total = 0; save(); dirty = true; $('sheet').close(); });
  r.id = 'reset'; B.append(r);
  const c = document.createElement('p'); c.className = 'note';
  c.innerHTML = 'Klavieraufnahmen, gekürzt, gestimmt und angeglichen: Steinway B aus der <a href="https://github.com/sgossner/VCSL">Versilian Community Sample Library</a> (CC0). '
    + 'Yamaha C3: <a href="https://github.com/sfzinstruments/BengtNilsson.HeadroomPiano">Headroom Piano</a> von Bengt Nilsson, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. '
    + 'Yamaha C5: <a href="https://archive.org/details/SalamanderGrandPianoV3">Salamander Grand Piano</a> von Alexander Holm, <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>.';
  B.append(c);
  $('sheet').showModal(); $('sheetBody').scrollTop = 0;
}
$('gear').onclick = openSheet;
$('close').onclick = () => $('sheet').close();
$('sheet').onclick = e => { if (e.target === $('sheet')) $('sheet').close(); };
$('sheet').onclose = () => { if (dirty) reset(); };
document.addEventListener('visibilitychange', () => { if (document.hidden && mic.stream) { micOff(); reset(); } });

render();
