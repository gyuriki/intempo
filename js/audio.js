/* Web Audio sketch player, WAV render, mic pitch helper. */
const IntempoAudio = (() => {
  let ctx = null;
  let playing = false;
  let startedAt = 0;
  let offset = 0;
  let duration = 0;
  let nodes = [];
  let analyser = null;
  const noiseCache = new WeakMap();

  function ensure() {
    if (!ctx) ctx = new AudioContext();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function noise(context) {
    if (noiseCache.has(context)) return noiseCache.get(context);
    const length = context.sampleRate;
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    noiseCache.set(context, buffer);
    return buffer;
  }
  function makeGraph(context, layer) {
    const master = context.createGain();
    master.gain.value = 0.86;
    const comp = context.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 18;
    comp.ratio.value = 3.2;
    comp.attack.value = 0.006;
    comp.release.value = 0.2;
    const meter = context.createAnalyser();
    meter.fftSize = 256;
    master.connect(comp);
    comp.connect(meter);
    meter.connect(context.destination);
    const drums = context.createGain();
    const bass = context.createGain();
    const pad = context.createGain();
    const melody = context.createGain();
    drums.gain.value = layer === "vocal" ? 0 : 1;
    bass.gain.value = layer === "vocal" ? 0 : 1;
    pad.gain.value = layer === "vocal" ? 0 : 1;
    melody.gain.value = layer === "inst" ? 0 : 1;
    drums.connect(master);
    bass.connect(master);
    pad.connect(master);
    melody.connect(master);
    return { master, analyser: meter, drums, bass, pad, melody };
  }
  function env(context, dest, time, dur, peak) {
    const gain = context.createGain();
    gain.connect(dest);
    const attack = Math.min(0.03, dur * 0.25);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, peak), time + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(0.06, dur));
    return gain;
  }
  function tone(context, dest, time, freq, dur, type, peak, filterFreq, scoop) {
    const osc = context.createOscillator();
    const gain = env(context, dest, time, dur, peak);
    osc.type = type;
    const f0 = Math.max(46, freq);
    if (scoop) {
      osc.frequency.setValueAtTime(f0 * Math.pow(2, -scoop / 12), time);
      osc.frequency.exponentialRampToValueAtTime(f0, time + Math.min(0.09, dur * 0.45));
    } else {
      osc.frequency.setValueAtTime(f0, time);
    }
    if (filterFreq) {
      const filter = context.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(filterFreq, time);
      filter.Q.value = 0.7;
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }
    osc.start(time);
    osc.stop(time + dur + 0.06);
    return osc;
  }
  function held(context, dest, time, freq, dur, type, peak, filterFreq) {
    const osc = context.createOscillator();
    const gain = context.createGain();
    gain.connect(dest);
    const attack = Math.min(0.05, Math.max(0.02, dur * 0.12));
    const release = Math.min(0.12, Math.max(0.04, dur * 0.18));
    const level = Math.max(0.001, peak);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(level, time + attack);
    const releaseAt = time + Math.max(attack + 0.03, dur - release);
    gain.gain.setValueAtTime(level * 0.9, releaseAt);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freq), time);
    if (filterFreq) {
      const filter = context.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(filterFreq, time);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }
    osc.start(time);
    osc.stop(time + dur + 0.05);
    return osc;
  }
  function kick(context, dest, time, mul) {
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(156, time);
    osc.frequency.exponentialRampToValueAtTime(46, time + 0.12);
    gain.gain.setValueAtTime(0.72 * mul, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + 0.26);
    return osc;
  }
  function noiseHit(context, dest, time, dur, peak, type, freq) {
    const src = context.createBufferSource();
    src.buffer = noise(context);
    const filter = context.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    const gain = context.createGain();
    gain.gain.setValueAtTime(peak, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    const offset = Math.random() * 0.4;
    src.start(time, offset);
    src.stop(time + dur + 0.02);
    return src;
  }
  function schedule(context, graph, arrangement, vocal, when, from) {
    const made = [];
    const genre = arrangement.genre;
    const drumMul = genre === "jazz" ? 0.5 : genre === "ballad" ? 0.62 : 1;
    const startOf = (time) => when + (time - from);
    arrangement.drums.forEach((hit) => {
      if (hit.time < from) return;
      const t = startOf(hit.time);
      if (hit.kind === "kick") made.push(kick(context, graph.drums, t, drumMul));
      if (hit.kind === "snare") {
        made.push(noiseHit(context, graph.drums, t, 0.16, 0.28 * drumMul, "bandpass", 1800));
        made.push(tone(context, graph.drums, t, 186, 0.09, "triangle", 0.12 * drumMul));
      }
      if (hit.kind === "hat") made.push(noiseHit(context, graph.drums, t, 0.045, 0.07 * drumMul, "highpass", 7000));
    });
    arrangement.bass.forEach((note) => {
      if (note.time + note.dur < from) return;
      const dur = Math.max(0.12, note.dur - Math.max(0, from - note.time));
      const t = startOf(Math.max(note.time, from));
      const freq = midiHz(note.midi);
      made.push(held(context, graph.bass, t, freq, dur, "sine", genre === "ballad" ? 0.24 : 0.2, 280));
      made.push(held(context, graph.bass, t, freq * 2, dur * 0.92, "triangle", 0.045, 520));
    });
    const beat = arrangement.beat || 0.5;
    arrangement.chords.forEach((chord) => {
      if (chord.time + chord.dur < from) return;
      const hold = Math.max(0.3, chord.dur + 0.12 - Math.max(0, from - chord.time));
      const padAt = startOf(Math.max(chord.time, from));
      chord.tones.forEach((midi, index) => {
        made.push(held(context, graph.pad, padAt, midiHz(midi), hold, "sine", index === 0 ? 0.1 : 0.06, 1600));
      });
      [0, 2].forEach((step) => {
        const at = chord.time + step * beat;
        if (at < from || at > chord.time + chord.dur - 0.05) return;
        chord.tones.forEach((midi, toneIndex) => {
          piano(context, graph.pad, startOf(at), midiHz(midi), Math.min(beat * 2, 1.4), (toneIndex === 0 ? 0.07 : 0.04), made);
        });
      });
    });
    singPhrases(context, graph.melody, arrangement, vocal, when, from, made);
    return made;
  }
  function piano(context, dest, time, freq, dur, peak, made) {
    [[1, 1], [2, 0.28], [3.01, 0.12]].forEach(([partial, amp]) => {
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(Math.max(40, freq * partial), time);
      const decay = Math.max(0.18, Math.min(dur, 0.85));
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001, peak * amp), time + 0.012);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, peak * amp * 0.32), time + 0.16);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + decay);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(time);
      osc.stop(time + decay + 0.03);
      made.push(osc);
    });
  }
  function holdGain(gain, t0, t1, peak) {
    const span = Math.max(0.12, t1 - t0);
    const attack = Math.min(0.05, span * 0.2);
    const release = Math.min(0.09, span * 0.25);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(peak, t0 + attack);
    const holdAt = t1 - release;
    if (holdAt > t0 + attack + 0.02) gain.gain.setValueAtTime(peak * 0.92, holdAt);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + span);
  }
  function singPhrases(context, dest, arrangement, vocal, when, from, made) {
    const notes = (arrangement.melody || []).filter((note) => note.time + note.dur >= from);
    const phrases = [];
    notes.forEach((note) => {
      const prev = phrases[phrases.length - 1];
      const last = prev && prev[prev.length - 1];
      if (!last || note.time > last.time + last.dur + 0.08) phrases.push([note]);
      else prev.push(note);
    });
    phrases.forEach((phrase) => {
      const start = Math.max(phrase[0].time, from);
      const end = phrase[phrase.length - 1].time + phrase[phrase.length - 1].dur;
      const t0 = when + (start - from);
      const t1 = when + (end - from);
      if (t1 <= t0 + 0.05) return;
      const bus = context.createGain();
      holdGain(bus, t0, t1, 0.62);
      bus.connect(dest);
      const osc = context.createOscillator();
      const body = context.createOscillator();
      osc.type = "sawtooth";
      body.type = "sine";
      const filter = context.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = vocal && vocal.gender === "male" ? 1100 : 1600;
      filter.Q.value = 0.6;
      const toneGain = context.createGain();
      toneGain.gain.value = 0.22;
      const bodyGain = context.createGain();
      bodyGain.gain.value = 0.48;
      osc.connect(filter);
      filter.connect(toneGain);
      toneGain.connect(bus);
      body.connect(bodyGain);
      bodyGain.connect(bus);
      const lfo = context.createOscillator();
      const depth = context.createGain();
      lfo.frequency.value = 5;
      const firstMidi = IntempoMusic.voiceMidi(phrase[0].midi, vocal);
      depth.gain.value = midiHz(firstMidi) * 0.012;
      lfo.connect(depth);
      depth.connect(osc.frequency);
      depth.connect(body.frequency);
      let lastT = t0;
      phrase.forEach((note, index) => {
        const freq = Math.max(80, midiHz(IntempoMusic.voiceMidi(note.midi, vocal)));
        if (index === 0) {
          osc.frequency.setValueAtTime(freq, t0);
          body.frequency.setValueAtTime(freq, t0);
          return;
        }
        const land = Math.max(lastT + 0.04, Math.min(when + (note.time - from) + 0.09, t1 - 0.03));
        osc.frequency.exponentialRampToValueAtTime(freq, land);
        body.frequency.exponentialRampToValueAtTime(freq, land);
        lastT = land;
      });
      lfo.start(t0);
      lfo.stop(t1 + 0.04);
      osc.start(t0);
      body.start(t0);
      osc.stop(t1 + 0.04);
      body.stop(t1 + 0.04);
      made.push(lfo, osc, body);
    });
  }
  let talkTimers = [];
  function stopTalk() {
    talkTimers.forEach((id) => clearTimeout(id));
    talkTimers = [];
    if (window.speechSynthesis) speechSynthesis.cancel();
  }
  function pickVoice() {
    if (!window.speechSynthesis) return null;
    const list = speechSynthesis.getVoices();
    return list.find((voice) => /en[-_]US/i.test(voice.lang) && /google|natural|neural|aria|jenny|guy|sonia/i.test(voice.name))
      || list.find((voice) => /^en/i.test(voice.lang))
      || list[0]
      || null;
  }
  function speakLines(context, arrangement, vocal, when, from, layer) {
    stopTalk();
    if (layer === "inst" || !window.speechSynthesis) return;
    const voice = pickVoice();
    (arrangement.lines || []).forEach((line) => {
      const text = String(line.text || "").trim();
      if (!text || line.time + line.dur < from) return;
      const fire = when + (Math.max(line.time, from) - from);
      const wait = Math.max(0, (fire - context.currentTime) * 1000);
      const timer = setTimeout(() => {
        const utterance = new SpeechSynthesisUtterance(text);
        if (voice) utterance.voice = voice;
        utterance.lang = voice && voice.lang ? voice.lang : "en-US";
        const notes = (arrangement.melody || []).filter((note) => note.time >= line.time - 0.05 && note.time < line.time + line.dur);
        const midi = notes.length ? IntempoMusic.voiceMidi(notes[0].midi, vocal) : 67;
        utterance.pitch = Math.max(0.6, Math.min(1.7, Math.pow(2, (midi - 64) / 12)));
        const words = text.split(/\s+/).filter(Boolean).length || 1;
        const span = Math.max(0.8, line.dur - Math.max(0, from - line.time));
        utterance.rate = Math.max(0.82, Math.min(1.15, (words * 0.48) / span));
        utterance.volume = 1;
        speechSynthesis.cancel();
        speechSynthesis.resume();
        speechSynthesis.speak(utterance);
      }, wait);
      talkTimers.push(timer);
    });
  }
  function midiHz(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }
  function stop() {
    stopTalk();
    nodes.forEach((node) => {
      try { node.stop(); } catch (err) { /* already stopped */ }
    });
    nodes = [];
    playing = false;
  }
  function play(arrangement, options) {
    const opt = options || {};
    const context = ensure();
    stop();
    const from = Math.max(0, opt.from || 0);
    const layer = opt.layer || "all";
    const graph = makeGraph(context, layer);
    analyser = graph.analyser;
    offset = from;
    duration = arrangement.duration;
    startedAt = context.currentTime + 0.06;
    nodes = schedule(context, graph, arrangement, opt.vocal, startedAt, from);
    speakLines(context, arrangement, opt.vocal, startedAt, from, layer);
    playing = true;
    return duration;
  }
  function currentTime() {
    if (!playing || !ctx) return offset;
    const time = offset + (ctx.currentTime - startedAt);
    if (time >= duration) {
      stop();
      return duration;
    }
    return Math.max(0, time);
  }
  function isPlaying() {
    return playing;
  }
  function getAnalyser() {
    return analyser;
  }
  async function renderWav(arrangement, vocal, layer) {
    const sampleRate = 44100;
    const length = Math.ceil((arrangement.duration + 0.35) * sampleRate);
    const context = new OfflineAudioContext(2, length, sampleRate);
    const graph = makeGraph(context, layer || "inst");
    schedule(context, graph, arrangement, vocal, 0, 0);
    const audio = await context.startRendering();
    return encodeWav(audio);
  }
  function encodeWav(audio) {
    const channels = audio.numberOfChannels;
    const rate = audio.sampleRate;
    const frames = audio.length;
    const buffer = new ArrayBuffer(44 + frames * channels * 2);
    const view = new DataView(buffer);
    writeStr(view, 0, "RIFF");
    view.setUint32(4, 36 + frames * channels * 2, true);
    writeStr(view, 8, "WAVE");
    writeStr(view, 12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, channels, true);
    view.setUint32(24, rate, true);
    view.setUint32(28, rate * channels * 2, true);
    view.setUint16(32, channels * 2, true);
    view.setUint16(34, 16, true);
    writeStr(view, 36, "data");
    view.setUint32(40, frames * channels * 2, true);
    const data = [];
    for (let c = 0; c < channels; c++) data.push(audio.getChannelData(c));
    let pos = 44;
    for (let i = 0; i < frames; i++) {
      for (let c = 0; c < channels; c++) {
        const sample = Math.max(-1, Math.min(1, data[c][i]));
        view.setInt16(pos, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
        pos += 2;
      }
    }
    return new Blob([buffer], { type: "audio/wav" });
  }
  function writeStr(view, offsetAt, text) {
    for (let i = 0; i < text.length; i++) view.setUint8(offsetAt + i, text.charCodeAt(i));
  }
  function countIn(bpm, onBeat) {
    const context = ensure();
    const beat = 60 / Math.max(60, bpm);
    const timers = [];
    for (let i = 0; i < 4; i++) {
      const t = context.currentTime + 0.05 + i * beat;
      tone(context, context.destination, t, i === 3 ? 1320 : 880, 0.07, "square", 0.12, 2400, 0);
      timers.push(setTimeout(() => onBeat(i + 1), i * beat * 1000));
    }
    return new Promise((resolve) => {
      timers.push(setTimeout(resolve, beat * 4 * 1000));
    });
  }
  async function openMic() {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true },
    });
    const context = ensure();
    const source = context.createMediaStreamSource(stream);
    const meter = context.createAnalyser();
    meter.fftSize = 2048;
    source.connect(meter);
    return { stream, analyser: meter, source };
  }
  function detectPitch(analyserNode) {
    if (!analyserNode || !ctx) return null;
    const buf = new Float32Array(analyserNode.fftSize);
    analyserNode.getFloatTimeDomainData(buf);
    let energy = 0;
    for (let i = 0; i < buf.length; i++) energy += buf[i] * buf[i];
    const rms = Math.sqrt(energy / buf.length);
    if (rms < 0.02) return { rms, freq: null };
    const rate = ctx.sampleRate;
    const minLag = Math.floor(rate / 700);
    const maxLag = Math.floor(rate / 90);
    let best = 0;
    let bestLag = -1;
    for (let lag = minLag; lag <= maxLag; lag++) {
      let sum = 0;
      for (let i = 0; i < buf.length - lag; i += 2) sum += buf[i] * buf[i + lag];
      if (sum > best) {
        best = sum;
        bestLag = lag;
      }
    }
    if (bestLag < 0) return { rms, freq: null };
    return { rms, freq: rate / bestLag };
  }

  return {
    play, stop, currentTime, isPlaying, getAnalyser, renderWav, countIn, openMic, detectPitch, ensure, midiHz,
  };
})();
