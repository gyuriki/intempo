/* Chord, arrangement, and MIDI export for Intempo sketches. */
const IntempoMusic = (() => {
  const KEYS = [
    { id: "C", pc: 0, minor: false },
    { id: "G", pc: 7, minor: false },
    { id: "D", pc: 2, minor: false },
    { id: "A", pc: 9, minor: false },
    { id: "F", pc: 5, minor: false },
    { id: "Am", pc: 9, minor: true },
    { id: "Em", pc: 4, minor: true },
  ];
  const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11];
  const MINOR_SCALE = [0, 2, 3, 5, 7, 8, 10];
  const MAJOR = {
    I: { degree: 0, qual: "maj" },
    ii: { degree: 1, qual: "min" },
    iii: { degree: 2, qual: "min" },
    IV: { degree: 3, qual: "maj" },
    V: { degree: 4, qual: "maj" },
    vi: { degree: 5, qual: "min" },
    vii: { degree: 6, qual: "dim" },
  };
  const MINOR = {
    i: { degree: 0, qual: "min" },
    ii: { degree: 1, qual: "dim" },
    III: { degree: 2, qual: "maj" },
    iv: { degree: 3, qual: "min" },
    v: { degree: 4, qual: "min" },
    V: { degree: 4, qual: "maj" },
    VI: { degree: 5, qual: "maj" },
    VII: { degree: 6, qual: "maj" },
  };
  const MAJOR_PROG = {
    pop: ["I", "V", "vi", "IV"],
    jazz: ["ii", "V", "I", "vi"],
    rnb: ["vi", "IV", "I", "V"],
    ballad: ["I", "vi", "IV", "V"],
    dance: ["vi", "IV", "I", "V"],
  };
  const MINOR_PROG = {
    pop: ["i", "VI", "III", "VII"],
    jazz: ["ii", "V", "i", "VI"],
    rnb: ["i", "VI", "iv", "VII"],
    ballad: ["i", "VI", "III", "VII"],
    dance: ["i", "VII", "VI", "VII"],
  };
  const INTERVALS = {
    maj: [0, 4, 7],
    min: [0, 3, 7],
    dim: [0, 3, 6],
    maj7: [0, 4, 7, 11],
    min7: [0, 3, 7, 10],
    dom7: [0, 4, 7, 10],
  };
  const SUFFIX = { maj: "", min: "m", dim: "dim", maj7: "maj7", min7: "m7", dom7: "7" };
  const SPELL = {
    C: ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"],
    G: ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"],
    D: ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"],
    A: ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"],
    F: ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"],
    Am: ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"],
    Em: ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"],
  };
  const LABEL = {
    intro: "인트로",
    verse1: "1절",
    pre: "프리코러스",
    chorus: "코러스",
    verse2: "2절",
    bridge: "브리지",
    outro: "아웃트로",
  };

  function keyOf(id) {
    return KEYS.find((key) => key.id === id) || KEYS[0];
  }
  function clamp(n, a, b) {
    return Math.max(a, Math.min(b, n));
  }
  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hasText(value) {
    return !!(value && String(value).trim());
  }
  function lyricLines(text) {
    return String(text || "")
      .split(/\n/)
      .map((s) => s.trim())
      .filter((s) => s && !/^\[.*\]$/.test(s));
  }
  function sequence(sections) {
    const out = [{ id: "intro", bars: 2, instrumental: true }];
    const v1 = hasText(sections.verse1);
    const v2 = hasText(sections.verse2);
    const pre = hasText(sections.pre);
    const ch = hasText(sections.chorus);
    const br = hasText(sections.bridge);
    const outro = hasText(sections.outro);
    if (v1) out.push({ id: "verse1", bars: 4 });
    if (pre) out.push({ id: "pre", bars: 2 });
    if (ch) out.push({ id: "chorus", bars: 4 });
    if (v2) out.push({ id: "verse2", bars: 4 });
    if (ch && (v1 || v2)) out.push({ id: "chorus", bars: 4, repeat: true });
    if (br) out.push({ id: "bridge", bars: 4 });
    if (ch && br) out.push({ id: "chorus", bars: 4, repeat: true });
    if (outro) out.push({ id: "outro", bars: 2 });
    else out.push({ id: "outro", bars: 2, instrumental: true });
    return out;
  }
  function motif(seed, chorus) {
    const penta = [0, 1, 2, 4, 5];
    if (chorus) {
      const shape = [0, 1, 2, 1, 4, 2, 1, 0, 0, 2, 3, 2, 1, 0, 2, 1];
      const shift = seed % penta.length;
      return shape.map((i) => penta[(i + shift) % penta.length]);
    }
    const rng = mulberry32(seed + 17);
    let i = 1;
    const out = [];
    for (let n = 0; n < 16; n++) {
      const step = [-1, -1, 0, 1, 1, 2][Math.floor(rng() * 6)];
      i = clamp(i + step, 0, penta.length - 1);
      out.push(penta[i]);
    }
    return out;
  }
  function degreeMidi(key, scale, degree, octave) {
    const semi = scale[degree % scale.length];
    return (octave + 1) * 12 + key.pc + semi;
  }
  function resolveChord(key, roman, genre) {
    const table = key.minor ? MINOR : MAJOR;
    const scale = key.minor ? MINOR_SCALE : MAJOR_SCALE;
    const spec = table[roman] || (key.minor ? table.i : table.I);
    const rootPc = (key.pc + scale[spec.degree]) % 12;
    let qual = spec.qual;
    if (genre === "jazz") {
      if (roman === "V") qual = "dom7";
      else if (qual === "maj") qual = "maj7";
      else if (qual === "min") qual = "min7";
    }
    const rootMidi = 48 + rootPc;
    const tones = INTERVALS[qual].map((interval) => rootMidi + interval);
    const name = (SPELL[key.id] || SPELL.C)[rootPc] + SUFFIX[qual];
    return { name, root: rootMidi - 12, tones, rootPc };
  }
  function drumPattern(genre) {
    if (genre === "dance") {
      const hits = [
        { beat: 0, kind: "kick" }, { beat: 1, kind: "kick" }, { beat: 2, kind: "kick" }, { beat: 3, kind: "kick" },
        { beat: 1, kind: "snare" }, { beat: 3, kind: "snare" },
      ];
      for (let i = 0; i < 8; i++) hits.push({ beat: i * 0.5, kind: "hat" });
      return hits;
    }
    if (genre === "ballad") {
      return [
        { beat: 0, kind: "kick" }, { beat: 2, kind: "snare" },
        { beat: 0.5, kind: "hat" }, { beat: 1.5, kind: "hat" }, { beat: 2.5, kind: "hat" }, { beat: 3.5, kind: "hat" },
      ];
    }
    if (genre === "jazz") {
      const hits = [
        { beat: 0, kind: "kick" }, { beat: 2.66, kind: "kick" },
        { beat: 1, kind: "snare" }, { beat: 3, kind: "snare" },
      ];
      for (let b = 0; b < 4; b++) {
        hits.push({ beat: b, kind: "hat" });
        hits.push({ beat: +(b + 0.66).toFixed(2), kind: "hat" });
      }
      return hits;
    }
    if (genre === "rnb") {
      const hits = [
        { beat: 0, kind: "kick" }, { beat: 1.75, kind: "kick" }, { beat: 2.5, kind: "kick" },
        { beat: 1, kind: "snare" }, { beat: 3, kind: "snare" },
      ];
      for (let i = 1; i < 8; i += 2) hits.push({ beat: i * 0.5, kind: "hat" });
      return hits;
    }
    const hits = [
      { beat: 0, kind: "kick" }, { beat: 2, kind: "kick" },
      { beat: 1, kind: "snare" }, { beat: 3, kind: "snare" },
    ];
    for (let i = 0; i < 8; i++) hits.push({ beat: i * 0.5, kind: "hat" });
    return hits;
  }
  function bassPattern(genre, chord) {
    const root = chord.root;
    const rel = chord.tones.map((tone) => tone - (root + 12));
    if (genre === "ballad") return [{ beat: 0, dur: 3.5, midi: root }];
    if (genre === "dance") return [0, 1, 2, 3].map((beat) => ({ beat, dur: 0.42, midi: root }));
    if (genre === "jazz") {
      return [0, 1, 2, 3].map((beat, i) => ({ beat, dur: 0.8, midi: root + rel[i % rel.length] }));
    }
    if (genre === "rnb") {
      return [
        { beat: 0, dur: 0.4, midi: root },
        { beat: 1.5, dur: 0.35, midi: root },
        { beat: 2.5, dur: 0.7, midi: root },
      ];
    }
    return [
      { beat: 0, dur: 1.95, midi: root },
      { beat: 2, dur: 1.95, midi: root },
    ];
  }
  function voiceShift(vocal) {
    const gender = vocal && vocal.gender;
    if (gender === "male") return -12;
    if (gender === "neutral") return -5;
    return 0;
  }
  function voiceMidi(midi, vocal) {
    let note = midi + voiceShift(vocal);
    while (note < 43) note += 12;
    while (note > 86) note -= 12;
    return note;
  }

  function build(song) {
    const source = song || {};
    const key = keyOf(source.key);
    const genre = MAJOR_PROG[source.genre] ? source.genre : "pop";
    const prog = (key.minor ? MINOR_PROG : MAJOR_PROG)[genre];
    const bpm = clamp(Number(source.bpm) || 100, 72, 150);
    const beat = 60 / bpm;
    const barDur = beat * 4;
    const sectionsIn = source.sections || {};
    const seq = sequence(sectionsIn);
    const seed = (Number(source.melodySeed) || 1) >>> 0;
    const chorusMotif = motif(seed, true);
    const verseMotif = motif(seed, false);
    const scale = key.minor ? MINOR_SCALE : MAJOR_SCALE;
    const spans = [];
    const lines = [];
    const melody = [];
    let bar = 0;
    seq.forEach((part) => {
      const start = bar * barDur;
      const dur = part.bars * barDur;
      spans.push({
        id: part.id,
        label: LABEL[part.id] || part.id,
        time: start,
        dur,
        repeat: !!part.repeat,
      });
      const text = part.instrumental ? "" : sectionsIn[part.id] || "";
      const lyric = lyricLines(text);
      if (lyric.length) {
        const weights = lyric.map((line) => Math.max(1, line.split(/\s+/).filter(Boolean).length));
        const total = weights.reduce((sum, n) => sum + n, 0);
        let cursor = start;
        const shape = part.id === "chorus" ? chorusMotif : verseMotif;
        let motifIndex = 0;
        lyric.forEach((line, index) => {
          const lineDur = dur * (weights[index] / total);
          const words = line.split(/\s+/).filter(Boolean);
          const step = lineDur / words.length;
          words.forEach((word, wordIndex) => {
            const last = wordIndex === words.length - 1;
            const degree = last ? 0 : shape[motifIndex % shape.length];
            if (!last) motifIndex += 1;
            melody.push({
              time: cursor + wordIndex * step,
              dur: Math.max(0.2, last ? step * 0.98 : step * 0.92),
              midi: degreeMidi(key, scale, degree, 4),
              section: part.id,
              word,
            });
          });
          lines.push({
            time: cursor,
            dur: lineDur,
            text: line,
            section: part.id,
            label: LABEL[part.id] || part.id,
          });
          cursor += lineDur;
        });
      }
      bar += part.bars;
    });
    const chords = [];
    const drums = [];
    const bass = [];
    const hits = drumPattern(genre);
    for (let i = 0; i < bar; i++) {
      const roman = prog[i % prog.length];
      const chord = resolveChord(key, roman, genre);
      const time = i * barDur;
      chords.push({ time, dur: barDur, name: chord.name, root: chord.root, tones: chord.tones });
      hits.forEach((hit) => drums.push({ time: time + hit.beat * beat, kind: hit.kind }));
      bassPattern(genre, chord).forEach((note) => {
        bass.push({ time: time + note.beat * beat, dur: note.dur * beat, midi: note.midi });
      });
    }
    const loop = prog.map((roman) => resolveChord(key, roman, genre).name);
    return {
      duration: bar * barDur,
      bpm,
      beat,
      barDur,
      key: key.id,
      genre,
      loop,
      chords,
      drums,
      bass,
      melody,
      lines,
      sections: spans,
    };
  }

  function vlq(n) {
    let value = Math.max(0, n | 0);
    const bytes = [value & 0x7f];
    value >>= 7;
    while (value > 0) {
      bytes.push((value & 0x7f) | 0x80);
      value >>= 7;
    }
    return bytes.reverse();
  }
  function toMidi(arrangement, vocal) {
    const ppq = 480;
    const tick = (sec) => Math.round(sec * ppq * arrangement.bpm / 60);
    const events = [
      { tick: 0, data: [0xff, 0x51, 0x03, ...tempoBytes(arrangement.bpm)] },
      { tick: 0, data: [0xc0, 80] },
      { tick: 0, data: [0xc1, 33] },
    ];
    function note(channel, midi, start, dur, vel) {
      const on = tick(start);
      const off = Math.max(on + 1, tick(start + dur) - 1);
      const pitch = clamp(Math.round(midi), 0, 127);
      events.push({ tick: on, data: [0x90 | channel, pitch, vel] });
      events.push({ tick: off, data: [0x80 | channel, pitch, 0], off: true });
    }
    arrangement.melody.forEach((item) => note(0, voiceMidi(item.midi, vocal), item.time, item.dur, 92));
    arrangement.bass.forEach((item) => note(1, item.midi, item.time, item.dur, 78));
    arrangement.chords.forEach((chord) => {
      chord.tones.forEach((tone) => note(1, tone, chord.time, Math.min(chord.dur * 0.92, 1.6), 46));
    });
    events.sort((a, b) => a.tick - b.tick || (a.off === b.off ? 0 : a.off ? -1 : 1));
    const track = [];
    let last = 0;
    events.forEach((event) => {
      track.push(...vlq(event.tick - last), ...event.data);
      last = event.tick;
    });
    track.push(...vlq(0), 0xff, 0x2f, 0x00);
    const header = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, 0x01, 0xe0];
    const len = track.length;
    const chunk = [0x4d, 0x54, 0x72, 0x6b, (len >>> 24) & 255, (len >>> 16) & 255, (len >>> 8) & 255, len & 255, ...track];
    return new Blob([new Uint8Array([...header, ...chunk])], { type: "audio/midi" });
  }
  function tempoBytes(bpm) {
    const us = Math.round(60000000 / bpm);
    return [(us >> 16) & 255, (us >> 8) & 255, us & 255];
  }

  return { KEYS, build, toMidi, voiceMidi, voiceShift, LABEL };
})();
