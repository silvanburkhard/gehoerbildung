'use strict';
const $ = id => document.getElementById(id);

/* ---------- Klänge ---------- */
const I = (id, n, name) => ({id, big:id, small:'', name, semis:[0,n]});
const C = (id, big, name, semis, small='', labels={}) => ({id, big, name, semis, small, labels});
const DATA = {
  int:{title:'Intervalle', ask:'Intervall?', modes:['hear','echo','sing'], items:[
    I('k2',1,'kleine Sekunde'), I('g2',2,'grosse Sekunde'), I('k3',3,'kleine Terz'), I('g3',4,'grosse Terz'),
    I('r4',5,'reine Quarte'), I('TT',6,'Tritonus'), I('r5',7,'reine Quinte'), I('k6',8,'kleine Sexte'),
    I('g6',9,'grosse Sexte'), I('k7',10,'kleine Septime'), I('g7',11,'grosse Septime'), I('r8',12,'reine Oktave')]},
  tri:{title:'Dreiklänge', ask:'Dreiklang?', modes:['hear','echo'], items:[
    C('dur0','Dur','Dur, Grundstellung',[0,4,7],''), C('dur1','Dur','Dur, 1. Umkehrung',[0,3,8],'1. Umk.'),
    C('dur2','Dur','Dur, 2. Umkehrung',[0,5,9],'2. Umk.'), C('moll0','Moll','Moll, Grundstellung',[0,3,7],''),
    C('moll1','Moll','Moll, 1. Umkehrung',[0,4,9],'1. Umk.'), C('moll2','Moll','Moll, 2. Umkehrung',[0,5,8],'2. Umk.'),
    C('dim','verm.','vermindert',[0,3,6],'',{6:'v5'}), C('aug','überm.','übermässig',[0,4,8],'',{8:'ü5'}), C('sus4','sus4','sus4',[0,5,7])]},
  sev:{title:'Vierklänge', ask:'Vierklang?', modes:['hear','echo'], items:[
    C('maj7','maj7','Major-Septakkord',[0,4,7,11]), C('dom7','Dominant7','Dominantseptakkord',[0,4,7,10]),
    C('m7','m7','Moll-Septakkord',[0,3,7,10]), C('m7b5','m7♭5','halbvermindert',[0,3,6,10],'',{6:'v5'})]}
};
const MODES = {learn:'Lernen', hear:'Erkennen', echo:'Nachsingen', sing:'Frei singen'};
const SHORT = Object.fromEntries(DATA.int.items.map(i => [i.semis[1], i.id]));
const find = (cat, id) => DATA[cat].items.find(i => i.id === id);

/* ---------- Lernhilfen ---------- */
/* Bekannte Stücke zu jedem Klang, «Titel|Stelle oder Komponist». * steht auf dem Arbeitsblatt der Schule: diese zuerst, sie erscheinen alle beim Üben.
   Ohne * erscheint dort nur das erste.
   Intervalle: [aufwärts, abwärts], der erste Sprung der Melodie ist das Intervall. Akkorde: eine Liste. */
const SONGS = {
  k2:[['*Dr Sidi Abdel Assar|Mani Matter','Der weisse Hai|Titelmelodie','White Christmas'], ['*Für Elise|Beethoven','Joy to the World']],
  g2:[['*Alle meine Entchen','Bruder Jakob','Stille Nacht'], ['Yesterday|Beatles','Mary Had a Little Lamb']],
  k3:[['*Cuéntame|que te pasó','*Greensleeves','Guten Abend, gut Nacht|Brahms','Smoke on the Water|Deep Purple'], ['Hey Jude|Beatles','Morgenstimmung|Grieg']],
  g3:[['*Oh When the Saints','*Tennessee Stud','Der Frühling|Vivaldi','Kumbaya'], ['*Pausenglocke','Swing Low, Sweet Chariot','5. Sinfonie|Beethoven','Summertime|Gershwin']],
  r4:[['*Du fragsch mi, wär i bi','*O Tannenbaum','Amazing Grace','Treulich geführt|Wagner, Brautchor'], ['Eine kleine Nachtmusik|Mozart','Herbei, o ihr Gläubigen']],
  TT:[['*Maria|West Side Story','Die Simpsons|Titelmelodie'], ['Black Sabbath|zweiter Sprung der Gitarre']],
  r5:[['*Schönster Abestärn','*Morgen kommt der Weihnachtsmann','Star Wars|Titelmelodie','Can’t Help Falling in Love|Elvis Presley'], ['Familie Feuerstein|Titelmelodie','What Shall We Do with the Drunken Sailor']],
  k6:[['*Manhã de Carnaval|Black Orpheus','*When Israel Was in Egypt’s Land|Go Down, Moses','The Entertainer|nach dem Auftakt'], ['Love Story|Filmmusik','Chega de Saudade|Jobim']],
  g6:[['*My Bonnie','*Jingle Bells|Strophe, bei «Dashing»','My Way|Frank Sinatra','Brindisi|La traviata'], ['Nobody Knows the Trouble I’ve Seen','Man in the Mirror|Refrain']],
  k7:[['*A Summer’s Over','Somewhere|West Side Story','The Winner Takes It All|Refrain','Star Trek|Titelmelodie'], ['Watermelon Man|Herbie Hancock']],
  g7:[['*Don’t Know Why|Norah Jones','*Take On Me|Refrain'], ['I Love You|Cole Porter']],
  r8:[['*Over the Rainbow','*Can You Feel the Love Tonight|Refrain','The Christmas Song','Starman|Refrain'], ['Willow Weep for Me|Ann Ronell']],
  dur0:['An der schönen blauen Donau|die Töne aufwärts am Anfang','Kumbaya|Anfang','Morning Has Broken|Anfang'],
  dur1:['The Star-Spangled Banner|bei «can you see»'],
  dur2:['Amazing Grace|die ersten drei Töne'],
  moll0:['What Shall We Do with the Drunken Sailor|die letzten drei Töne der ersten Zeile'],
  moll1:['Für Elise|die drei Töne aufwärts nach dem Anfangsmotiv'],
  moll2:['Mondscheinsonate|die ersten drei Töne'],
  dim:['Don’t Look Back in Anger|Oasis, in der Begleitung','Space Oddity|David Bowie, in der Begleitung'],
  aug:['Oh! Darling|Beatles, erster Akkord','Faust-Sinfonie|Liszt, Anfang'],
  sus4:['Pinball Wizard|The Who, Gitarre am Anfang','Crazy Little Thing Called Love|Queen, Gitarre am Anfang'],
  maj7:['Gymnopédie Nr. 1|Satie, die ersten zwei Akkorde','Colour My World|Chicago, erster Akkord'],
  dom7:['Twist and Shout|Beatles, die Stimmen bauen ihn bei «Ah» auf','I Saw Her Standing There|Beatles, erster Akkord'],
  m7:['Long Train Runnin’|Doobie Brothers, Gitarre am Anfang','Le Freak|Chic, Gitarre'],
  m7b5:['Tristan und Isolde|Wagner, erster Akkord','Scherzo Nr. 1|Chopin, erster Akkord','Autumn Leaves|in der Begleitung']};
const CHARACTER = {dur:'hell', moll:'dunkel', dim:'eng und gespannt', aug:'schwebend', sus4:'offen', maj7:'weich und hell', dom7:'gespannt, will weiter', m7:'weich und dunkel', m7b5:'dunkel und gespannt'};
const semi = n => `${n} ${n === 1 ? 'Halbton' : 'Halbtöne'}`;
const gaps = item => item.semis.slice(1).map((s, i) => s - item.semis[i]);      // Abstände von Ton zu Ton
function tip(item, dir) {
  if (item.semis.length === 2) {
    const like = down => { const all = SONGS[item.id][+down], own = all.filter(x => x[0] === '*');
      return `${down ? 'Abwärts' : 'Aufwärts'} wie ${(own.length ? own : all.slice(0, 1)).map(x => { const [song, where] = x.replace('*', '').split('|'); return `«${song}»${where ? ` (${where})` : ''}`; }).join(' oder ')}`; };
    if (dir === 'down') return like(true);
    return like(false) + (dir === 'sim' && SONGS[item.id][1][0][0] === '*' ? `. ${like(true)}` : '');
  }
  const g = gaps(item), root = ROOT[item.id], where = !root ? '' : root === item.semis.at(-1) ? ', Grundton oben' : ', Grundton in der Mitte';
  return `${g.join(' + ')} Halbtöne (${g.map(n => SHORT[n]).join(' + ')})${where}. Klingt ${CHARACTER[item.id] || CHARACTER[item.id.slice(0, -1)]}.`;
}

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
/* In der gewählten Schreibweise: deutsch Fis, B, H oder englisch F♯, B♭, B */
const write = (letter, acc) => cfg.lang === 'en' ? 'CDEFGAB'[letter] + (acc < 0 ? '♭' : '♯').repeat(Math.abs(acc)) : noteName(letter, acc);
/* Schreibt die Töne so, dass möglichst wenige Vorzeichen nötig sind. low: tiefster Ton (MIDI) */
function spell(item, low) {
  const isInt = item.semis.length === 2, off = ROOT[item.id] || 0, root = (low + off) % 12;
  const rel = item.semis.map(s => isInt ? s : (s - off + 12) % 12), steps = isInt ? STEP_INT : STEP;
  let best;
  LETTERS.forEach(([, pc], l) => {
    const diff = (a, b) => ((a - b + 18) % 12) - 6;                    // Vorzeichen, −6 bis 5
    const acc = diff(root, pc); if (Math.abs(acc) > 1) return;
    const tones = rel.map(x => { const k = (l + steps[x]) % 7; return [k, diff(root + x, LETTERS[k][1])]; });
    const cost = tones.reduce((c, [, a]) => c + Math.abs(a) + (Math.abs(a) > 1 ? 5 : 0), 0) + (acc === (root === 6 ? -1 : 1) ? .5 : 0)
      + (['Ces','Fes','Eis','His'].includes(noteName(l, acc)) ? 10 : 0);       // diese Grundtöne liest niemand gern
    if (!best || cost < best.cost) best = {cost, root:write(l, acc), tones:tones.map(t => write(...t))};
  });
  return best;
}
const CHORD = {dur:r => `${r}-Dur`, moll:r => `${r.toLowerCase()}-Moll`, dim:r => `${r} verm.`, aug:r => `${r} überm.`, sus4:r => `${r} sus4`,
  maj7:r => `${r}maj7`, dom7:r => `${r}7`, m7:r => `${r}m7`, m7b5:r => `${r}m7♭5`};
const CHORD_EN = {...CHORD, dur:r => `${r} major`, moll:r => `${r} minor`, dim:r => `${r} dim`, aug:r => `${r} aug`};
/* Name und Töne dessen, was in dieser Aufgabe erklingt, z. B. C-Dur und [E, G, C] (tiefster zuerst) */
function named(item, q) {
  const {root, tones} = spell(item, q.dir === 'down' ? q.start - item.semis.at(-1) : q.start), chord = cfg.lang === 'en' ? CHORD_EN : CHORD;
  return {name: (chord[item.id] || chord[item.id.slice(0, -1)])?.(root) || item.big, tones};
}

/* Klaviere: id ist der Dateiname in klaviere/ */
const PIANOS = [['steinway','Steinway B','klar'], ['steinway-weich','Steinway B','weich'],
  ['yamaha-c3','Yamaha C3','räumlich'], ['yamaha-c5','Yamaha C5','Konzertflügel']];

/* Stimmlagen: id, Name, Umfang als Text, tiefster und höchster Ton (MIDI). Alle Aufgaben bleiben in diesem Umfang. */
const VOICES = [['sopran','Sopran','hoch, c′ bis g″',60,79], ['alt','Alt','mittelhoch, g bis d″',55,74],
  ['tenor','Tenor','mitteltief, c bis g′',48,67], ['bass','Bass','tief, F bis c′',41,60]];
const voice = () => VOICES.find(v => v[0] === cfg.voice);

/* ---------- Speicher ---------- */
const DEFAULTS = {cat:'int', mode:'hear', voice:'', piano:'steinway', phones:false, nomic:false, ding:true, names:true, lang:'de', stats:{},
  on:{int:['k2','g2','k3','g3','r4','r5','k6','g6','r8'], tri:DATA.tri.items.map(i=>i.id), sev:DATA.sev.items.map(i=>i.id)}};
let cfg = structuredClone(DEFAULTS);
try { cfg = {...cfg, ...JSON.parse(localStorage.getItem('gehoer') || '{}')}; } catch {}
if (!PIANOS.some(p => p[0] === cfg.piano)) cfg.piano = DEFAULTS.piano;
if (!voice()) cfg.voice = '';      // noch nicht gewählt: zuerst danach fragen
const save = () => { try { localStorage.setItem('gehoer', JSON.stringify(cfg)); } catch {} };
const active = () => DATA[cfg.cat].items.filter(i => cfg.on[cfg.cat].includes(i.id));

const statMode = () => DATA[cfg.cat].modes.includes(cfg.mode) ? cfg.mode : 'hear';   // «Lernen» zählt nichts
const statKey = id => `${cfg.cat}/${statMode()}/${id}`;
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
let ctx, wave, piano, loading, sounding = [], quietAt = 0;
function setSession(type) { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch {} }
async function audio() {
  if (!ctx) {
    if (!mic.stream) setSession('playback');   // iPhone: Ton auch bei Stummschalter
    ctx = new (window.AudioContext || window.webkitAudioContext)({latencyHint:'playback'});      // grösserer Puffer, damit nichts knackst
    loading = patient(loadPiano());
    const amp = [0,1,.55,.32,.2,.1,.06,.03];      // Ersatzklang, falls kein Klavier lädt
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
const busy = {};         // lädt gerade: nicht doppelt beginnen
const loadPiano = (id = cfg.piano) => busy[id] ||= decodePiano(id).finally(() => { delete busy[id]; });
/* Wie weit eine Aufnahme vom Sollton abweicht, in Halbtönen. Nicht jede Saite war genau gestimmt, das stört in Akkorden. */
function offPitch(buf, m) {
  const x = buf.getChannelData(0), rate = buf.sampleRate, found = [.3,.5,.7,.9,1.1].map(t => detectPitch(x.subarray(t*rate, t*rate + 4096), rate)).filter(Boolean)
    .map(f => { const e = 69 + 12*Math.log2(f/440) - m; return e - 12*Math.round(e/12); }).sort((a,b) => a-b);
  const d = found[found.length >> 1] || 0;      // mittlerer Wert, Ausreisser zählen nicht
  return Math.abs(d) < .5 ? d : 0;
}
async function decodePiano(id) {
  try {
    await fetchPiano(id);
    const p = await Promise.all(Object.entries(KLAVIERE[id]).map(async ([m, b64]) => {
      const buf = await ctx.decodeAudioData(Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer); return {buf, m:+m + offPitch(buf, +m)}; }));
    if (id === cfg.piano) piano = Object.assign(p, {id});   // inzwischen anders gewählt? Dann verwerfen.
    return true;
  } catch { return false; }
}
/* Höchstens 8 Sekunden warten, danach geht es mit dem bisherigen Klang los. Das Klavier übernimmt, sobald es geladen ist. */
const patient = p => Promise.race([p, new Promise(ok => setTimeout(ok, 8000))]);
fetchPiano(cfg.piano).catch(() => {});   // schon laden, bevor jemand auf Starten tippt
const hz = m => 440 * 2 ** ((m-69)/12);
function hush() {
  for (const {o,g} of sounding) { try { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0, ctx.currentTime, .02); o.stop(ctx.currentTime+.12); } catch {} }
  sounding = []; mark('');
}
/* groups: Liste von Tongruppen, die nacheinander klingen. Liefert die Dauer in ms. */
function play(groups, {step=.75, len=1, delay=.05, keep=false, vol=1} = {}) {
  if (!keep) hush();
  const t0 = ctx.currentTime + delay;
  groups.forEach((notes, k) => notes.forEach(m => {
    const g = ctx.createGain(), t = t0 + k*step; let o, end = t + len + .02;
    if (piano) {
      const s = piano.reduce((a,b) => Math.abs(b.m-m) < Math.abs(a.m-m) ? b : a), peak = vol*.8/Math.sqrt(notes.length);
      o = ctx.createBufferSource(); o.buffer = s.buf; o.playbackRate.value = 2 ** ((m-s.m)/12);
      end = t + len + .5;
      g.gain.setValueAtTime(peak, t); g.gain.setTargetAtTime(0, t+len-.3, .12);   // klingt weich aus, wie mit dem Dämpfer
    } else {
      const peak = vol*.32/Math.sqrt(notes.length);
      o = ctx.createOscillator(); o.setPeriodicWave(wave); o.frequency.value = hz(m);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t+.012);
      g.gain.exponentialRampToValueAtTime(peak*.3, t+len*.75); g.gain.linearRampToValueAtTime(0, t+len);
    }
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(end);
    const n = {o,g}; sounding.push(n); o.onended = () => { sounding = sounding.filter(x => x !== n); };
  }));
  const ms = (delay + (groups.length-1)*step + len) * 1000;
  quietAt = performance.now() + ms + 200;
  return ms;
}
/* Signal bei einem Treffer: derselbe Ton zweimal sehr hoch, damit es nicht vom Gesuchten ablenkt. Liefert die Dauer in ms. */
function ding(m) {
  if (!cfg.ding) return 0;
  const high = 84 + m % 12;
  [high, high+12].forEach((n, k) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + .01 + k*.09;
    o.frequency.value = hz(n); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t+.006); g.gain.exponentialRampToValueAtTime(.0005, t+.3);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t+.32);
  });
  return 420;
}
const notesOf = (item, q) => item.semis.map(s => q.dir === 'down' ? q.start - s : q.start + s);
/* kind: 'sim' alle Töne zusammen, 'seq' nacheinander */
function playAs(item, q, kind, delay, keep) {
  const n = notesOf(item, q), ms = kind === 'sim' ? play([n], {len:2.2, delay, keep}) : play(n.map(x => [x]), {delay, keep});
  mark(kind, ms); return ms;
}
const playItem = (item, q, delay, keep) => playAs(item, q, 'sim', delay, keep);      // von selbst immer zuerst alle zusammen
/* Hebt den Knopf hervor, dessen Klang gerade läuft. */
let marked = '', markTimer;
function mark(kind, ms) {
  marked = kind; clearTimeout(markTimer); if (kind) markTimer = setTimeout(mark, ms, '');
  const art = $('art'); delete art.dataset.play;
  if (kind) { void art.offsetWidth; art.dataset.play = kind; }      // Scheiben pulsieren mit
  document.querySelectorAll('#pair .btn').forEach(b => b.classList.toggle('on', b.dataset.id === (kind || (loopTimer && loopKind))));
}

/* ---------- Mikrofon ---------- */
const mic = {stream:null, src:null, an:null, buf:null};
const MIC = {echoCancellation:false, noiseSuppression:false, autoGainControl:false};
function useMic(s) { mic.stream = s; s.getAudioTracks()[0].onended = () => { if (mic.stream !== s) return; leave(); S.err = 'Das Mikrofon wurde getrennt.'; render(); }; }
async function micOn() {
  if (mic.stream) return;
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('insecure');
  setSession('play-and-record');
  const me = run, media = navigator.mediaDevices, stop = s => s.getTracks().forEach(t => t.stop());
  const open = id => media.getUserMedia({audio:id ? {...MIC, deviceId:{exact:id}} : MIC}), known = await betterMic();
  let s = await (known ? open(known).catch(() => open()) : open());
  const id = known ? '' : await betterMic(s.getAudioTracks()[0].label);      // beim ersten Mal verrät der Browser die Namen erst nach der Erlaubnis
  if (id && me === run) {
    const first = s; s = await open(id).catch(() => first);
    if (s !== first) { stop(first); await new Promise(ok => setTimeout(ok, 1500)); }      // bis die Kopfhörer wieder gut klingen
  }
  if (me !== run) return stop(s);      // inzwischen überholt: gleich wieder schliessen
  useMic(s);
}
/* Bluetooth-Kopfhörer klingen schlecht, solange ihr eigenes Mikrofon läuft. Am Computer darum das eingebaute nehmen. Ein USB-Mikrofon bleibt.
   Auf iPhone und iPad entscheidet das System, weil ein Wechsel den Ton auf den Lautsprecher legen kann. */
function pickMic(devices, label) {
  const own = /built-?in|integriert|eingebaut|macbook|imac|array/i, usb = /usb|\([0-9a-f]{4}:[0-9a-f]{4}\)/i, mics = devices.filter(d => d.kind === 'audioinput');
  label ||= (mics.find(d => d.deviceId === 'default') || mics[0])?.label;
  return !label || own.test(label) || usb.test(label) ? '' : mics.find(d => own.test(d.label))?.deviceId || '';
}
async function betterMic(label) {
  if (/iPhone|iPad|Android/.test(navigator.userAgent) || navigator.maxTouchPoints > 1) return '';
  try { return pickMic(await navigator.mediaDevices.enumerateDevices(), label); } catch { return ''; }
}
const samples = rate => rate > 50000 ? 4096 : 2048;      // genug Zeit für die tiefsten Töne, auch bei 96 000 Hz
function micWire() {
  if (mic.src) return;
  mic.src = ctx.createMediaStreamSource(mic.stream);
  mic.an = ctx.createAnalyser(); mic.an.fftSize = samples(ctx.sampleRate); mic.buf = new Float32Array(mic.an.fftSize);
  const mute = ctx.createGain(); mute.gain.value = 0;
  mic.src.connect(mic.an).connect(mute).connect(ctx.destination);
}
function micOff() {
  const s = mic.stream; mic.stream = null;
  s?.getTracks().forEach(t => t.stop());
  mic.src?.disconnect(); mic.an?.disconnect(); mic.src = mic.an = null;
  setSession('playback');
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
const S = {phase:'idle', q:null, picked:null, self:false, err:'', right:0, total:0, color:0};
let run = 0, timer = 0;
const isSing = () => cfg.mode === 'echo' || cfg.mode === 'sing';
const phones = () => cfg.phones && isSing();      // Klang läuft weiter, während gesungen wird

/* Kopfhörer: wiederholt den ganzen Klang (bei «Frei singen» nur den Startton), bis alle Töne gesungen sind. Einmal normal laut, danach leise, damit man sich selbst hört. */
let loopTimer = 0, loopKind = 'sim';      // 'sim', 'seq' oder 'start'
function loop(on, wait=0, vol=1) {
  clearTimeout(loopTimer); loopTimer = 0;
  if (!on) return;
  const me = run, n = S.q.targets.length, seq = loopKind === 'seq', tick = () => {
    if (me !== run || S.phase !== 'sing') { loopTimer = 0; return; }
    if (seq) play(S.q.targets.map(x => [x]), {keep:true, vol}); else play([loopKind === 'start' ? [S.q.start] : S.q.targets], {len:2.9, keep:true, vol});
    vol = .35;
    loopTimer = setTimeout(tick, seq ? n*750 + 600 : 2600);
  };
  loopTimer = setTimeout(tick, wait);
}

function reset() { run++; clearInterval(timer); loop(false); clearTimeout(backTimer); backTimer = 0; if (ctx) hush(); S.phase = 'idle'; S.q = null; S.picked = null; render(); }

async function start(self) {
  const me = ++run; S.err = ''; S.self = !!self;
  const useMicNow = isSing() && !self;
  try {
    if (useMicNow) { await micOn(); if (me !== run) return; }
    if (ctx && piano?.id !== cfg.piano && !busy[cfg.piano]) loading = patient(loadPiano());      // beim letzten Mal fehlgeschlagen: nochmals versuchen
    await audio();
    if (me !== run) return;
    if (useMicNow) micWire();
  } catch (e) {            // was auch schiefgeht: Mikrofon aus, Startseite wieder frei, Meldung zeigen
    if (me !== run) return;
    micOff();
    S.err = e.message === 'insecure' ? 'Das Mikrofon braucht eine HTTPS-Adresse.'
      : e.name === 'NotFoundError' ? 'Kein Mikrofon gefunden.'
      : e.name === 'NotAllowedError' ? 'Das Mikrofon ist blockiert. Erlaube es im Browser.'
      : useMicNow ? 'Das Mikrofon lässt sich nicht starten. Lade die Seite neu.' : 'Der Ton lässt sich nicht starten. Lade die Seite neu.';
    return render();
  }
  next();
}

function next() {
  run++; clearInterval(timer); loop(false); clearTimeout(backTimer); backTimer = 0;
  if (cfg.mode === 'learn') return show(DATA[cfg.cat].items[0]);
  if (S.q) S.color = (S.color + 1 + Math.floor(Math.random()*(COLORS-1))) % COLORS;   // nächstes Plakat, andere Farbe
  const item = pickItem(S.q?.item.id), top = item.semis.at(-1);
  const dir = cfg.mode !== 'sing' ? 'sim' : Math.random() < .5 ? 'up' : 'down';
  const [,,, from, to] = voice(), low = from + Math.floor(Math.random()*(to - top - from + 1));
  const q = {item, dir, start: dir === 'down' ? low+top : low};
  q.targets = notesOf(item, q);
  q.tones = q.targets.map(() => '');           // '' | 'ok' | 'help' (Lösung vorher gehört) | 'skip'
  Object.assign(q, {step:0, shift:null, heard:false, held:0, lastHit:0, hist:[]});
  Object.assign(S, {q, picked:null, phase: isSing() ? 'sing' : 'ask', solved:false});
  render(); replay();
  if (isSing() && !S.self) { let t = performance.now(); timer = setInterval(() => { const n = performance.now(); listen(n, n-t); t = n; }, 40); }
}

/* «Lernen»: einen Klang zeigen und spielen. Ohne start bleibt der tiefste Ton gleich, damit man vergleichen kann. */
function show(item, start = S.q?.start) {
  const [,,, from, to] = voice(), top = to - item.semis.at(-1), q = {item, dir: cfg.cat === 'int' ? 'up' : 'sim', tones:[]};
  q.start = Math.min(start ?? from + Math.floor((top - from)/2), top); q.targets = notesOf(item, q);
  Object.assign(S, {q, picked:null, phase:'learn', color:(MODE_COLOR.learn + DATA[cfg.cat].items.indexOf(item)) % COLORS});
  render(); replay();
}
function otherStart() {
  const [,,, from, to] = voice(), n = to - S.q.item.semis.at(-1) - from + 1;
  show(S.q.item, from + (S.q.start - from + 1 + Math.floor(Math.random()*(n-1))) % n);
}

/* Erstes Abspielen einer neuen Aufgabe */
async function replay() {
  const me = run; await audio(); if (me !== run) return;
  const q = S.q; q.held = 0; q.hist = [];
  if (phones() && S.phase === 'sing') { loopKind = cfg.mode === 'sing' ? 'start' : 'sim'; hush(); loop(true); return render(); }
  if (cfg.mode === 'sing' && S.phase === 'sing') play([[q.start]], {len:1.3});
  else playItem(q.item, q);
}
/* Die beiden festen Knöpfe «Zusammen» und «Nacheinander» */
async function hear(kind) {
  const me = run; await audio(); if (me !== run) return;
  const q = S.q; q.held = 0; q.hist = [];
  if (phones() && S.phase === 'sing' && cfg.mode === 'echo') {            // Dauerklang: wählen, was sich wiederholt
    hush(); loopKind = kind; loop(true); return render();
  }
  if (cfg.mode === 'sing' && S.phase === 'sing') { q.heard = true; if (S.self) render(); }
  if (backTimer) { clearTimeout(backTimer); backTimer = 0; drawItem(q.item, q); }      // mitten in «erst deine, dann die richtige»: gleich zur Lösung
  loop(false);
  const ms = playAs(S.phase === 'done' ? S.view : q.item, q, kind);
  if (phones() && S.phase === 'sing') loop(true, ms, .35);      // nach der Lösung läuft der Startton weiter
}

function listen(now, dt) {
  const q = S.q; if (S.phase !== 'sing' || !mic.an) return;
  if ($('sheet').open) { q.held = 0; q.hist = []; return; }      // in den Einstellungen zählt nichts
  if (now < q.hitTo) return showVoice(null, 'Getroffen!');      // das eigene Signal nicht mithören
  if (now < (phones() ? S.q.deafTo : quietAt)) { q.held = 0; q.hist = []; return showVoice(null, 'Hör zu …'); }
  mic.an.getFloatTimeDomainData(mic.buf);
  const f = detectPitch(mic.buf, ctx.sampleRate);
  if (f) { q.hist.push(69 + 12*Math.log2(f/440)); if (q.hist.length > 5) q.hist.shift(); q.lastSound = now; }
  else if (now - (q.lastSound || 0) > GAP) { q.hist = []; q.held = 0; return showVoice(null, phones() && cfg.mode === 'echo' ? 'Sing mit' : 'Sing jetzt'); }
  if (!q.hist.length) return;
  const m = [...q.hist].sort((a,b) => a-b)[q.hist.length >> 1];
  let d = m - q.targets[q.step];
  const shift = q.shift ?? 12*Math.round(d/12);   // erster Ton legt die Oktave fest
  d -= shift;
  if (Math.abs(d) <= TOL) {
    if (f) q.held += Math.min(dt, 80);      // stockt das Gerät, zählt die Pause nicht als gehalten
    q.lastHit = now;
    if (q.held >= HOLD) { q.shift = shift; return advance('ok'); }
    return showVoice(d, 'Halten …', true);
  }
  if (now - q.lastHit > GAP) q.held = 0;
  const n = Math.round(Math.abs(d));
  showVoice(d, `${n === 12 ? 'Eine Oktave' : Math.abs(d) < 1 ? 'Etwas' : semi(n)} ${d < 0 ? 'zu tief' : 'zu hoch'}`);
}

function advance(result) {
  const q = S.q;
  q.tones[q.step] = result === 'ok' && q.heard && q.step ? 'help' : result;
  if (result === 'ok') q.hitTo = performance.now() + ding(q.targets[q.step]);
  Object.assign(q, {step:q.step+1, held:0, hist:[]});
  if (q.step >= q.targets.length) return sung();
  render();
}
function sung() {
  clearInterval(timer); loop(false);
  if (cfg.mode === 'echo') { S.phase = 'ask'; return render(); }
  finish(S.q.tones.every(t => t === 'ok'));
  playItem(S.q.item, S.q, .5);
}
function finish(ok) {
  loop(false); S.phase = 'done'; S.solved = ok;
  record(S.q.item.id, ok, S.picked && S.picked !== S.q.item.id ? S.picked : null);
  render();
}

let backTimer = 0;       // läuft, solange nach einer falschen Antwort noch diese gezeigt wird
function answer(id) {
  const me = run, q = S.q, chosen = find(cfg.cat, id);
  if (S.phase === 'learn') return show(chosen);
  clearTimeout(backTimer); backTimer = 0;
  if (S.phase === 'done') return audio().then(() => { if (me !== run) return; playItem(chosen, q); drawItem(chosen, q); });
  S.picked = id;
  const right = id === q.item.id, sangAll = S.self || cfg.mode !== 'echo' || q.tones.every(t => t === 'ok');
  finish(right && sangAll);
  audio().then(() => {
    if (me !== run) return;      // inzwischen geschlossen
    if (right) return playItem(q.item, q);
    const ms = playItem(chosen, q);           // erst deine Antwort, dann die richtige
    playItem(q.item, q, ms/1000 + .35, true);
    drawItem(chosen, q);
    backTimer = setTimeout(() => { backTimer = 0; if (me === run && S.phase === 'done') drawItem(q.item, q); }, ms + 350);
  });
}

async function help() {           // nur den gesuchten Ton
  const me = run; await audio(); if (me !== run) return;
  play([[S.q.targets[S.q.step]]], {len:1.2}); S.q.deafTo = quietAt;      // der Lautsprecher darf nicht als Gesang zählen
  if (loopTimer) loop(true, 1400, .35);
}

/* ---------- Darstellung ---------- */
const COLORS = 6, MODE_COLOR = {learn:4, hear:0, echo:1, sing:2};
const discs = [...document.querySelectorAll('.disc')];
/* ♯ und ♭ fehlen in unseren Schriften. Als eigene Zeichnung haben sie auf jedem Gerät dieselbe Form und denselben Abstand. */
const ACC = {'♯':['Kreuz', '0 0 10 16', 'M2.2 1.6H4V15.6H2.2ZM6 .4H7.8V14.4H6ZM.4 5.6L9.6 3.4V5.9L.4 8.1ZM.4 10.6L9.6 8.4V10.9L.4 13.1Z'],
  '♭':['b', '0 0 9 16', 'M.4 0H2.5V6.6C3.3 5.8 4.4 5.3 5.5 5.3C7.5 5.3 8.8 6.7 8.8 8.6C8.8 11.6 5.6 13.2 .4 16ZM2.5 8.5V12.7C4.9 11.4 6.2 10.2 6.2 8.9C6.2 8 5.6 7.4 4.7 7.4C3.9 7.4 3.1 7.8 2.5 8.5Z']};
function glyphs(text) {
  return text.split(/([♯♭])/).filter(Boolean).map(t => {
    if (!ACC[t]) return t;
    const [label, box, path] = ACC[t], e = document.createElement('span'); e.className = 'acc';
    e.innerHTML = `<svg viewBox="${box}" role="img" aria-label="${label}"><path fill-rule="${t === '♭' ? 'evenodd' : 'nonzero'}" d="${path}"/></svg>`;
    return e; });
}
function title(text) {           // Schrift so gross, wie das Plakat es zulässt
  const words = text.split(' ');
  $('big').replaceChildren(...glyphs(text));
  $('big').style.setProperty('--len', Math.max(4, ...words.map(w => w.length)));
  $('big').style.setProperty('--lines', words.length);
}
/* Halbtonleiter: 13 Linien für eine Oktave. Die Punkte auf dem Weg sind die Halbtöne zwischen den Tönen. */
for (let i = 0; i <= 12; i++) { const l = document.createElement('i'); l.className = 'line'; l.style.setProperty('--y', i/12); $('art').prepend(l); }
function drawPath(points) {
  document.querySelectorAll('.dot').forEach(e => e.remove());
  points.slice(1).forEach(([x, s], i) => { const [x0, s0] = points[i], n = Math.abs(s - s0);
    for (let k = 1; k < n; k++) { const e = document.createElement('i'); e.className = 'dot'; e.style.cssText = `--x:${x0 + (x-x0)*k/n};--y:${(s0 + (s-s0)*k/n)/12}`; $('art').querySelector('.disc').before(e); } });
}
/* Verborgen: ein Haufen Scheiben, der nur die Anzahl der Töne zeigt */
function drawHidden(n) {
  $('art').className = 'hide'; drawPath([]);
  discs.forEach((d, i) => { d.hidden = i >= n; d.textContent = ''; d.style.cssText = `--n:${i};--x:${.5 + (i-(n-1)/2)*.28};--y:.5`; });
}
/* Lösung oder Vergleich: Scheiben auf ihrer Tonhöhe */
function drawItem(item, q) {
  const nm = named(item, q), other = item !== q.item, n = item.semis.length, down = q.dir === 'down';
  S.view = item;                 // die beiden Knöpfe spielen, was gezeigt wird
  $('poster').classList.toggle('other', other); $('art').className = down ? 'down' : '';
  title(cfg.names ? nm.name : item.big);
  $('sub').textContent = cfg.cat === 'int' ? `${item.name}, ${semi(item.semis[1])}` : item.small.replace('Umk.', 'Umkehrung')
    || (item.name.endsWith('Grundstellung') || item.name === item.big ? '' : item.name);
  $('tip').textContent = tip(item, S.phase === 'learn' ? 'sim' : q.dir);
  $('live').textContent = other ? 'Vergleich' : ''; $('verdict').hidden = other;
  discs.forEach((d, i) => {
    d.hidden = i >= n; if (i >= n) return;
    const s = item.semis[i], step = s ? item.labels?.[s] || SHORT[s] : '';
    const t = document.createElement('span'); t.append(...glyphs(cfg.names ? nm.tones[down ? n-1-i : i] : step)); d.replaceChildren(t);
    if (cfg.names && step) { const e = document.createElement('small'); e.textContent = step; d.append(e); }
    if (i) { const e = document.createElement('b'); e.textContent = `+${gaps(item)[i-1]}`.replace('+', down ? '−' : '+'); d.append(e); }
    d.style.cssText = `--n:${i};--x:${i/(n-1)};--y:${(down ? 12-s : s)/12}`;
  });
  drawPath(item.semis.map((s, i) => [i/(n-1), down ? 12-s : s]));
}
function drawTuner() { $('art').className = 'tune'; drawPath([]); discs.forEach(d => { d.hidden = true; }); }
function showVoice(d, text, hit) {
  const v = $('voice');
  v.hidden = d === null; v.className = hit ? 'hit' : '';
  if (d !== null) v.style.bottom = Math.max(0, Math.min(12, d+6))/12*100 + '%';
  if ($('live').textContent !== text) $('live').textContent = text;
}

function btn(label, fn, primary) {
  const b = document.createElement('button'); b.className = 'btn' + (primary ? ' primary' : ''); b.textContent = label; b.onclick = fn; return b;
}
const ARROW = {up:'↑', down:'↓'};
const DOTS = {sim:[[10,4],[10,10],[10,16]], seq:[[4,16],[10,10],[16,4]]};
function playBtn(kind) {
  const text = kind === 'sim' ? 'Zusammen' : 'Nacheinander';
  const b = btn('', () => hear(kind)); b.dataset.id = kind; b.classList.toggle('on', kind === (marked || (loopTimer && loopKind)));
  b.innerHTML = `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">${DOTS[kind].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="2.7"/>`).join('')}</svg>${text}<kbd>${kind === 'sim' ? 'Leertaste' : 'N'}</kbd>`;
  b.setAttribute('aria-label', kind === 'sim' ? 'Alle Töne zusammen abspielen' : 'Töne nacheinander abspielen');
  return b;
}
const CARD = {learn:'Anhören, vergleichen', hear:'Hören, antippen', echo:'Hören, nachsingen', sing:'Ohne Vorlage singen'};
function drawHome() {
  $('cats').replaceChildren(...Object.entries(DATA).map(([id, d]) => {
    const b = document.createElement('button'); b.textContent = d.title; b.dataset.id = id; b.setAttribute('aria-pressed', id === cfg.cat);
    b.onclick = () => { cfg.cat = id; S.err = ''; save(); render(); }; return b; }));
  $('cards').replaceChildren(...['learn', ...DATA[cfg.cat].modes].map(m => {
    const b = document.createElement('button'); b.className = `card p${MODE_COLOR[m]}`; b.dataset.id = m;
    b.innerHTML = `<i></i><i></i><i></i><b>${MODES[m]}</b><span>${CARD[m]}</span>`;
    b.onclick = () => { b.classList.add('busy'); begin(m, cfg.nomic); }; return b; }));
  $('error').replaceChildren(...(S.err ? [S.err, btn(isSing() ? 'Ohne Mikrofon weiter' : 'Nochmals versuchen', () => begin(cfg.mode, true), true)] : []));
}
function begin(mode, self) { cfg.mode = mode; save(); S.right = S.total = 0; S.color = MODE_COLOR[mode];
  $('home').inert = true;                         // bis der Start fertig ist: kein zweiter Tipp, kein zweites Mikrofon
  start(self); }

/* Falsche Antwort bei Intervallen: gleich sagen, wie weit sie daneben lag */
function wrong(q) {
  const d = cfg.cat === 'int' ? find('int', S.picked).semis[1] - q.item.semis[1] : 0;
  return d ? `✗ Falsch, ${S.picked} hat ${semi(Math.abs(d))} ${d > 0 ? 'mehr' : 'weniger'}` : '✗ Falsch';
}
function render() {
  const ask = !cfg.voice && S.phase !== 'tour';                        // beim ersten Öffnen: zuerst die Stimmlage
  $('welcome').hidden = !ask; document.querySelectorAll('#app > :not(#welcome)').forEach(e => e.classList.toggle('off', ask));
  if (ask) return welcome();
  const {phase, q} = S, mode = cfg.mode, home = phase === 'idle' || touring(), done = phase === 'done', learn = phase === 'learn', focused = document.activeElement?.dataset?.id;
  $('home').hidden = $('logo').hidden = $('songsOpen').hidden = !home; $('task').hidden = $('exit').hidden = $('score').hidden = home;
  $('phones').hidden = !(isSing() && phase === 'sing'); $('phones').setAttribute('aria-pressed', cfg.phones);
  $('home').inert = false; $('gear').hidden = phase === 'tour' && !home; $('pair').hidden = false;
  if (phase === 'tour' && !home) return drawTour();
  if (home) { drawHome(); if (focused) document.querySelector(`#home [data-id="${focused}"]`)?.focus({preventScroll:true}); if (touring()) drawGuide(); return; }

  let big = '', sub = '', verdict = '';
  if (phase === 'ask') big = DATA[cfg.cat].ask;
  else if (phase === 'sing' && mode === 'sing') {
    big = `${q.item.name[0].toUpperCase()}${q.item.name.slice(1)}\u00a0${ARROW[q.dir]}`;      // geschützter Abstand: der Pfeil steht nie allein
    sub = S.self ? (q.heard ? 'Getroffen?' : 'Singen, dann Lösung hören') : q.step ? 'Sing den Zielton' : 'Sing den Startton';
  } else if (phase === 'sing') {
    big = S.self ? 'Sing nach' : q.step ? 'Nächster Ton' : 'Tiefster Ton'; sub = S.self ? 'Vom tiefsten zum höchsten Ton' : '';
  } else if (done) verdict = S.solved ? '✓ Richtig' : S.picked === q.item.id ? '✓ Erkannt, aber nicht alles gesungen'
      : S.picked ? wrong(q) : q.tones.includes('help') && !q.tones.includes('skip') ? 'Mit Hilfe' : '✗ Daneben';
  $('poster').className = `p${S.color}`;
  title(big); $('sub').textContent = sub; $('verdict').textContent = verdict; $('live').textContent = $('tip').textContent = '';
  $('score').textContent = S.total ? `${S.right}/${S.total}` : ''; $('score').setAttribute('aria-label', `${S.right} von ${S.total} richtig`);

  const showTones = isSing() && !S.self;
  $('tones').hidden = !showTones;
  $('tones').replaceChildren(...(showTones ? q.tones.map((t,i) => {
    const li = document.createElement('li'), now = phase === 'sing' && i === q.step;
    li.className = t === 'ok' ? 'ok' : now ? 'now' : ''; li.textContent = t === 'ok' ? '✓' : t ? '–' : i+1;
    li.setAttribute('aria-label', `Ton ${i+1}: ${t === 'ok' ? 'getroffen' : t === 'help' ? 'mit Hilfe' : t === 'skip' ? 'übersprungen' : 'offen'}`);
    return li; }) : []));

  const tuner = phase === 'sing' && !S.self;
  $('voice').hidden = true; document.querySelector('.ring').hidden = !tuner;
  if (done || learn) drawItem(q.item, q); else if (tuner) drawTuner(); else drawHidden(q.targets.length);

  const M = [];
  if (done) M.push(btn('Weiter', async () => { const me = run; await audio(); if (me === run) next(); }, true));
  else if (learn) M.push(btn('Anderer Startton', otherStart));
  else if (phase === 'sing') {
    if (mode === 'sing' && S.self && q.heard) M.push(btn('Nein', () => finish(false)), btn('Ja', () => finish(true)));
    else if (mode === 'sing') M.push(btn('Startton', replay));
    else if (S.self) M.push(btn('Fertig', () => { loop(false); hush(); S.phase = 'ask'; render(); }, true));
    else M.push(btn('Ton hören', help));
    if (!S.self) M.push(btn('Überspringen', () => advance('skip')));
  }
  $('more').replaceChildren(...M); $('more').hidden = !M.length;
  $('pair').replaceChildren(playBtn('sim'), playBtn('seq'));

  const items = learn ? DATA[cfg.cat].items : active(), showAns = mode !== 'sing' && phase !== 'sing';
  $('answers').hidden = !showAns;
  const cols = items.length <= 4 ? 2 : 3;
  $('answers').style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`; $('answers').style.setProperty('--rows', Math.ceil(items.length/cols));
  $('answers').replaceChildren(...(showAns ? items.map(i => {
    const b = document.createElement('button'); b.className = 'ans'; b.dataset.id = i.id;
    let mark = '';
    if (done && i.id === q.item.id) { b.classList.add('good'); mark = '✓ '; }
    else if (done && i.id === S.picked) { b.classList.add('bad'); mark = '✗ '; }
    if (learn) b.setAttribute('aria-pressed', i === q.item);
    b.replaceChildren(...glyphs(mark + i.big));
    if (i.small) { const s = document.createElement('small'); s.textContent = i.small; b.append(s); }
    b.setAttribute('aria-label', i.name + (mark === '✓ ' ? ', richtig' : mark ? ', deine Antwort' : ''));
    b.onclick = () => answer(i.id); return b; }) : []));
  if (focused) document.querySelector(`#task [data-id="${focused}"]`)?.focus({preventScroll:true});
}
/* Tutorial: vier Plakate zum Ausprobieren, dann ein Rundgang auf der echten Startseite. Kommt beim ersten Öffnen
   (solange keine Stimmlage gewählt ist) und über die Einstellungen. [Titel, Text, Farbe, gezeigte Stelle] */
const TOUR = [
  ['Hör zu', 'Zwei Töne bilden ein Intervall. Klingt es eng oder weit, hell oder dunkel? Rate, welches es ist.', 0],
  ['Zähl mit', 'Das ist eine grosse Terz (g3), also 4 Halbtöne. Jede Linie ist einer. Merk sie dir mit einem Lied:', 4],
  ['Bau auf', 'Zwei Terzen übereinander ergeben einen Dreiklang. Vergleiche Dur und Moll: Nur die Reihenfolge der Terzen ändert sich.', 5],
  ['Sing los', 'Der Punkt zeigt, wie hoch du singst. Bring ihn in den Ring und halte den Ton kurz. Eine Oktave höher oder tiefer zählt auch. Dafür braucht die App dein Mikrofon.', 1],
  ['Wähl aus', 'Intervalle haben zwei Töne, Dreiklänge drei und Vierklänge vier. Bei den Dreiklängen übst du auch Umkehrungen: Dort liegt der Grundton nicht unten.', 0, '#cats'],
  ['Fang an', 'Vergleiche zuerst ähnliche Klänge bei «Lernen». Dann teste dich: Was du oft verwechselst, kommt häufiger. Mit ✕ kommst du zurück.', 1, '.card'],
  ['Merk dir', 'Unter «Lieder» findest du zu jedem Intervall und Akkord bekannte Stücke. Kennst du den Anfang eines Liedes, erkennst du auch den Klang schneller.', 5, '#songsOpen'],
  ['Stell ein', 'Hier bestimmst du, welche Klänge vorkommen. Beginne mit wenigen und nimm dann schwierigere dazu. Auch Stimme, Klavier und das Tutorial findest du hier.', 4, '#gear']];
const touring = () => S.phase === 'tour' && TOUR[S.tour][3];      // Rundgang auf der Startseite
/* pick: beim zweiten Plakat die geratene Antwort, beim dritten der gezeigte Dreiklang */
function tour(i, pick) {
  run++; clearInterval(timer); loop(false); if (ctx) hush();
  const item = i === 2 ? find('tri', pick || 'dur0') : find('int','g3'), q = {item, dir: i === 2 ? 'sim' : 'up', start:60, tones:[]};
  q.targets = notesOf(item, q);
  Object.assign(S, {phase:'tour', tour:i, picked:pick, err:'', color:TOUR[i][2], q});
  render();
}
/* Rückmeldung zur geratenen Antwort */
function guessed() {
  const d = S.picked ? find('int', S.picked).semis[1] - 4 : null;
  return d === null ? '' : d ? `Nicht ganz, ${S.picked} ist ${semi(Math.abs(d))} ${d > 0 ? 'weiter' : 'enger'}. ` : 'Richtig! ';
}
function tourButtons() {
  const last = S.tour === TOUR.length-1, end = () => $('guide').open ? $('guide').close() : leave();
  return [...(last ? [] : [btn('Überspringen', end)]), btn(last && cfg.voice ? 'Fertig' : 'Weiter', last ? end : () => tour(S.tour+1), true)];
}
function drawTour() {
  const [big, text] = TOUR[S.tour], step = S.tour, {item} = S.q, shown = step === 1 || step === 2;
  $('poster').className = `p${S.color}`;
  if (step === 0) drawHidden(2); else if (shown) drawItem(item, S.q); else { drawTuner(); $('art').classList.add('demo'); }
  title(big); $('sub').textContent = (step === 1 ? guessed() : '') + text; $('verdict').textContent = $('live').textContent = '';
  if (!shown) $('tip').textContent = '';
  $('score').textContent = `${step+1}/${TOUR.length}`; $('score').setAttribute('aria-label', `Schritt ${step+1} von ${TOUR.length}`);
  $('voice').hidden = document.querySelector('.ring').hidden = step !== 3; $('voice').className = ''; $('voice').style.bottom = '';
  $('more').replaceChildren(...tourButtons()); $('more').hidden = false;
  $('pair').replaceChildren(playBtn('sim'), playBtn('seq')); $('pair').hidden = step === 3;
  const ids = [['k3','g3','r5'], [], ['dur0','moll0'], []][step];
  $('answers').hidden = !ids.length; $('answers').style.gridTemplateColumns = `repeat(${ids.length},minmax(0,1fr))`; $('answers').style.setProperty('--rows', 1);
  $('answers').replaceChildren(...ids.map(id => {
    const it = find(step ? 'tri' : 'int', id), b = btn(it.big, () => { tour(step || 1, id); if (step) hear('sim'); }); b.className = 'ans';
    if (step) b.setAttribute('aria-pressed', it === item); else { const n = document.createElement('small'); n.textContent = it.name; b.append(n); }
    return b; }));
  $('tones').hidden = true;
  if (tabbing) (step === 2 && S.picked ? $('answers').querySelector('[aria-pressed=true]') : $('more').lastChild).focus({preventScroll:true});
}
/* Rahmen um die gezeigte Stelle, Erklärung darunter oder, wo kein Platz ist, daneben */
function drawGuide() {
  const [big, text, color, where] = TOUR[S.tour], hint = $('hint'), h = document.createElement('h2'), p = document.createElement('p'), row = document.createElement('div');
  h.textContent = big; p.textContent = text; row.className = 'row'; row.append(...tourButtons());
  const n = document.createElement('small'); n.textContent = `${S.tour+1}/${TOUR.length}`; n.setAttribute('aria-label', `Schritt ${S.tour+1} von ${TOUR.length}`);
  hint.className = `p${color}`; hint.replaceChildren(n, h, p, row);
  if (!$('guide').open) $('guide').showModal();
  scrollTo(0, 0);
  const gap = 6, W = innerWidth, H = innerHeight, w = hint.offsetWidth, tall = hint.offsetHeight, place = () => document.querySelector(where).getBoundingClientRect();
  let r = place();
  if (r.bottom + tall + 28 > H && r.right + w + 36 > W) { scrollTo(0, r.top - 14); r = place(); }      // weder darunter noch daneben Platz: gezeigte Stelle nach oben
  const box = {left:r.left-gap, top:r.top-gap, width:r.width+2*gap, height:r.height+2*gap};
  for (const k in box) $('spot').style[k] = box[k] + 'px';
  const below = r.bottom + 2*gap + 8, fits = below + tall <= H - 8;
  hint.style.left = Math.max(16, Math.min(W - w - 16, fits ? r.left : r.right + 2*gap + 8)) + 'px';
  hint.style.top = Math.max(8, Math.min(H - tall - 8, fits ? below : r.top)) + 'px';
  row.lastChild.focus({preventScroll:true});
}
/* Beim ersten Öffnen: zuerst die Stimmlage, dann das Klavier. Gespeichert wird die Stimme erst am Schluss, sie zeigt auch, dass alles gewählt ist. */
function welcome() {
  if ($('voices').childElementCount) return;
  let id = '';
  const step = (title, label, text, rows, ...buttons) => {
    run++; if (ctx) hush(); $('info').open = false;
    $('askTitle').textContent = title; $('voices').setAttribute('aria-label', label); $('askText').textContent = text;
    $('voices').replaceChildren(...rows); $('voiceGo').replaceChildren(...buttons); scrollTo(0, 0);
  };
  const askVoice = () => {
    const go = btn('Weiter', askPiano, true); go.disabled = !id;
    step('Deine Stimme?', 'Stimmlage', 'Tippe eine Stimme an und sing die zwei Töne mit. Nimm die, bei der sich beide bequem anfühlen.', voiceRows(id, v => { id = v; go.disabled = false; }), go);
    $('voices').querySelector(':checked')?.focus({preventScroll:true});
  };
  const askPiano = () => {
    step('Dein Klavier?', 'Klavier', 'Tippe ein Klavier an, um es zu hören. Stimme und Klavier kannst du später in den Einstellungen ändern.', pianoRows(),
      btn('Zurück', askVoice), btn('Fertig', () => { run++; cfg.voice = id; save(); if (ctx) hush(); $('voices').replaceChildren(); location.replace('#'); render(); }, true));
    $('voices').querySelector(':checked').focus({preventScroll:true});
    choosePiano(cfg.piano);      // gleich vorspielen: das gewählte lässt sich nicht nochmals antippen
  };
  askVoice();
}
/* Zurück zur Auswahl; das Mikrofon geht dabei aus */
function leave() { if (S.phase === 'tour' && !cfg.voice) location.replace('#start'); if (mic.stream) micOff(); S.err = ''; reset(); }
function togglePhones() {
  cfg.phones = !cfg.phones; save(); loop(false); hush(); S.q.held = 0; S.q.hist = [];
  replay(); render();
}

/* ---------- Einstellungen ---------- */
function check(type, name, label, note, on, fn) {
  const l = document.createElement('label'), s = document.createElement('span'), e = document.createElement('em'), i = document.createElement('input');
  s.append(...glyphs(label)); e.append(...glyphs(note)); i.type = type; i.name = name; i.checked = on; i.onchange = () => fn(i); l.append(s, e, i); return l;
}
function group(title, rows) {
  const f = document.createElement('section'), h = document.createElement('h3'), d = document.createElement('div');
  h.textContent = title; d.className = 'list'; d.setAttribute('role','group'); d.setAttribute('aria-label', title); d.append(...rows); f.append(h, d); return f;
}
/* Aufklappbare Zeile: zugeklappt zeigt sie, was gerade gewählt ist */
function fold(title, value, rows) {
  const d = document.createElement('details'), s = document.createElement('summary'), t = document.createElement('span'), e = document.createElement('em');
  const update = () => { e.textContent = value(); };
  t.textContent = title; s.append(t, e); d.append(s, ...rows); d.addEventListener('change', update); update(); return d;
}
const flip = (...args) => { const l = check('checkbox', ...args); l.lastChild.className = 'switch'; l.lastChild.setAttribute('role', 'switch'); return l; };
const toggle = (list, id, on, min) => { const n = on ? [...list, id] : list.filter(x => x !== id); return n.length < min ? null : n; };
/* Auswahl der Stimmlage, mit tiefstem und höchstem Ton als Probe */
const voiceRows = (current, pick) => VOICES.map(([id, name, note, from, to]) => check('radio', 'voice', name, note, current === id, async () => {
  pick(id);
  const me = run; await audio();
  if (me === run && !loopTimer && document.querySelector(`input[name=voice]:checked`)?.value === id) play([[from],[to]], {step:1, len:1.4});
})).map((row, i) => { row.lastChild.value = VOICES[i][0]; return row; });
/* Auswahl des Klaviers. Der Ladestand steht in der Zeile selbst, damit sich nichts verschiebt. */
const pianoRows = () => PIANOS.map(([id,l,n]) => {
  const row = check('radio', 'piano', l, n, cfg.piano === id, () => choosePiano(id)); row.lastChild.value = id; row.children[1].setAttribute('role', 'status'); return row; });
let dirty = false;
async function choosePiano(id) {
  cfg.piano = id; save();
  const note = t => { const row = document.querySelector(`input[name=piano][value=${id}]`)?.parentNode; if (row) row.children[1].textContent = t || PIANOS.find(p => p[0] === id)[2]; };
  note('Wird geladen …');
  const on = audio(), p = loadPiano(id); loading = patient(p);
  await on; const ok = await p;
  note(ok ? '' : 'Laden fehlgeschlagen');
  if (ok && cfg.piano === id && ($('sheet').open || $('voices').querySelector('[name=piano]')) && !loopTimer) play([[60,64,67]], {len:2.2});   // läuft der Klang schon, wechselt er beim nächsten Anschlag
}
function openSheet() {
  dirty = false;
  const items = DATA[cfg.cat].items, redraw = () => { save(); if (S.phase === 'done' || S.phase === 'learn') render(); };
  let few = false;               // letzter Klang liess sich nicht abwählen
  const choice = fold(DATA[cfg.cat].title, () => few ? 'mindestens 2' : `${cfg.on[cfg.cat].length} von ${items.length}`, items.map(i => {
    const s = stat(i.id);
    return check('checkbox', i.id, cfg.cat === 'int' ? `${i.id}, ${i.name}` : i.id.startsWith('m7') || i.id === 'maj7' ? `${i.big}, ${i.name}` : i.name,
      s.total ? `${Math.round(100*s.right/s.total)} % richtig` : '', cfg.on[cfg.cat].includes(i.id), box => {
        const n = toggle(cfg.on[cfg.cat], i.id, box.checked, 2);
        few = !n; if (few) { box.checked = true; return; }
        cfg.on[cfg.cat] = n; dirty = true; save(); });
  }));
  const piano = fold('Klavier', () => PIANOS.find(p => p[0] === cfg.piano).slice(1).join(', '), pianoRows());
  const spelling = fold('Schreibweise', () => cfg.lang === 'de' ? 'Deutsch' : 'Englisch', [['de','Deutsch','fis-Moll, H, B'], ['en','Englisch','F♯ minor, B, B♭']].map(([id, l, n]) =>
    check('radio', 'lang', l, n, cfg.lang === id, () => { cfg.lang = id; redraw(); })));

  const t = btn('Tutorial ansehen', () => { dirty = false; $('sheet').close(); leave(); tour(0); }); t.id = 'again'; t.className = 'item';
  const r = btn('Fortschritt löschen', () => {
    if (!r.dataset.sure) { r.dataset.sure = 1; r.textContent = 'Wirklich löschen?'; return; }
    cfg.stats = {}; S.right = S.total = 0; save(); dirty = true; $('sheet').close(); });
  r.id = 'reset'; r.className = 'item';
  const l = document.createElement('a'); l.className = 'item'; l.href = 'rechtliches.html'; l.textContent = 'Impressum, Datenschutz, Quellen';

  $('sheetBody').replaceChildren(
    group('Üben', [choice, piano, flip('names', 'Ton- und Akkordnamen', '', cfg.names, box => { cfg.names = box.checked; redraw(); }), spelling]),
    group('Singen', [
      fold('Stimme', () => voice()[1], voiceRows(cfg.voice, id => { cfg.voice = id; dirty = true; save(); })),
      flip('phones', 'Kopfhörer', 'Klang läuft mit', cfg.phones, box => { cfg.phones = box.checked; dirty ||= isSing(); save(); }),
      flip('ding', 'Signal bei Treffer', '', cfg.ding, box => { cfg.ding = box.checked; save(); if (box.checked) audio().then(() => ding(72)); }),
      flip('nomic', 'Ohne Mikrofon', '', cfg.nomic, box => { cfg.nomic = box.checked; dirty ||= isSing(); save(); })]),
    group('Mehr', [t, l, r]));
  $('sheet').showModal();
}

/* ---------- Lieder zum Merken ---------- */
/* Eine Zeile spielt den Klang, der zu ihren Liedern gehört */
function songRow(item, dir, songs) {
  songs = songs.map(x => x.replace('*', ''));
  const b = document.createElement('button'), list = document.createElement('span'), what = {up:'aufwärts', down:'abwärts'}[dir];
  const icon = {up:'M6 18L18 6M9 6h9v9', down:'M6 6l12 12M18 9v9H9', sim:'M8 5l11 7-11 7z'}[dir];
  b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icon}"/></svg>`;
  for (const song of songs) {
    const [title, where] = song.split('|'), p = document.createElement('span'); p.textContent = title;
    if (where) { const w = document.createElement('small'); w.textContent = where; p.append(' ', w); }
    list.append(p);
  }
  b.append(list); b.setAttribute('aria-label', `${item.name}${what ? ' ' + what : ''} anhören. ${songs.map(x => x.replace('|', ', ')).join('; ')}`);
  b.onclick = async () => {
    const me = ++run; await audio(); if (me !== run || !$('songs').open) return;
    const n = notesOf(item, {dir, start:dir === 'down' ? 72 : 60}), one = n.map(x => [x]);
    const ms = play(dir === 'sim' ? [...one, n] : one, {step:.6, len:1.2});
    $('songs').querySelector('.on')?.classList.remove('on'); b.classList.add('on');
    setTimeout(() => { if (me === run) b.classList.remove('on'); }, ms);
  };
  return b;
}
function drawSongs(cat) {
  $('songCats').replaceChildren(...Object.entries(DATA).map(([id, d]) => {
    const b = btn(d.title, () => { run++; if (ctx) hush(); drawSongs(id); $('songs').scrollTop = 0; $('songCats').querySelector('[aria-pressed=true]').focus(); });
    b.className = ''; b.setAttribute('aria-pressed', id === cat); return b; }));
  $('songNote').textContent = `Tippe auf eine Zeile, um den Klang zu hören. ${cat === 'int' ? 'Sing danach den Anfang des Liedes.' : 'Hör dir danach die genannte Stelle im Stück an.'}`;
  $('songList').replaceChildren(...DATA[cat].items.map((item, i) => {
    const a = document.createElement('article'), h = document.createElement('h3'), p = document.createElement('p'), s = SONGS[item.id];
    a.className = `p${i % COLORS}`; h.append(...glyphs(cat === 'int' ? item.id : item.big));
    if (item.small && cat !== 'int') { const u = document.createElement('small'); u.textContent = item.small; h.append(' ', u); }
    p.textContent = cat === 'int' ? `${item.name}, ${semi(item.semis[1])}` : tip(item);
    a.append(h, p, ...(cat === 'int' ? [songRow(item, 'up', s[0]), songRow(item, 'down', s[1])] : [songRow(item, 'sim', s)])); return a; }));
}
$('songsOpen').onclick = () => { leave(); drawSongs(cfg.cat); $('songs').showModal(); $('songs').scrollTop = 0; };
$('songsClose').onclick = () => $('songs').close();
$('songs').onclose = () => { run++; if (ctx) hush(); };

new ResizeObserver(([e]) => $('poster').style.setProperty('--ph', e.contentRect.height + 'px')).observe($('poster'));   // für die Schriftgrösse
$('gear').onclick = openSheet;
$('close').onclick = () => $('sheet').close();
$('exit').onclick = leave;
$('phones').onclick = togglePhones;
$('guide').onclose = leave;      // auch mit Esc
addEventListener('resize', () => { if (touring()) drawGuide(); });
$('sheet').onclose = () => { if (dirty) leave(); };
/* Tastatur am Computer: Leertaste zusammen, N nacheinander, Enter weiter, Esc zurück. Wer mit Tab navigiert, bedient die Knöpfe wie gewohnt. */
let tabbing = false;
document.addEventListener('pointerdown', e => { tabbing = false; if (!$('info').contains(e.target)) $('info').open = false; });
document.addEventListener('keydown', e => {
  if (e.key === 'Tab') tabbing = true;
  if (S.phase === 'idle' || $('sheet').open || $('songs').open || $('guide').open || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (tabbing && (e.key === ' ' || e.key === 'Enter')) return;
  const act = {' ':() => hear('sim'), n:() => hear('seq'), Enter:() => document.querySelector('#more .primary')?.click(), Escape:leave}[e.key.length === 1 ? e.key.toLowerCase() : e.key];
  if (!act || $('pair').hidden && ' n'.includes(e.key.toLowerCase())) return;      // ohne Abspielknöpfe auch keine Tasten dafür
  e.preventDefault(); document.activeElement?.blur(); act();
});
document.addEventListener('visibilitychange', () => { if (document.hidden && (mic.stream || loopTimer)) leave(); });
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });      // nach «Alle Daten löschen» nichts Altes aus dem Speicher holen
/* Ein anderes Fenster hat gespeichert: Fortschritt und Einstellungen übernehmen, sonst überschreiben sie sich. Thema und Übung bleiben. Alles gelöscht? Dann neu beginnen. */
addEventListener('storage', e => {
  if (e.key && e.key !== 'gehoer') return;
  if (!e.newValue) return location.reload();
  const {cat, mode, phones} = cfg;
  try { cfg = {...cfg, ...JSON.parse(e.newValue), cat, mode}; } catch {}
  if (cfg.phones !== phones && S.phase === 'sing') leave();      // der Dauerklang passt nicht mehr
});
/* #start: Tutorial schon gesehen, aber noch keine Stimme gewählt (zum Beispiel zurück vom Datenschutz). Danach weg damit, sonst fehlt es beim Teilen der Adresse. */
if (cfg.voice && location.hash) location.replace('#');
if (cfg.voice || location.hash === '#start') render(); else tour(0);
