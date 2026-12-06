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
  function voiceProfile(vocal) {
    const texture = (vocal && vocal.texture) || "airy";
    const toneName = (vocal && vocal.tone) || "soft";
    return {
      type: { airy: "sine", warm: "triangle", bright: "square", raspy: "sawtooth" }[texture] || "sine",
      cutoff: { soft: 1200, neutral: 2200, powerful: 4800 }[toneName] || 1800,
      scoop: { soft: 0.4, neutral: 0.12, powerful: 0.6 }[toneName] || 0.15,
      peak: { airy: 0.16, warm: 0.15, bright: 0.075, raspy: 0.06 }[texture] || 0.14,
    };
  }
  function schedule(context, graph, arrangement, vocal, when, from) {
    const made = [];
    const genre = arrangement.genre;
    const drumMul = genre === "jazz" ? 0.5 : genre === "ballad" ? 0.62 : 1;
    const profile = voiceProfile(vocal);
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
      const dur = Math.max(0.08, note.dur - Math.max(0, from - note.time));
      const t = startOf(Math.max(note.time, from));
      made.push(tone(context, graph.bass, t, midiHz(note.midi), dur, "triangle", genre === "ballad" ? 0.2 : 0.18));
    });
    arrangement.chords.forEach((chord) => {
      if (chord.time + chord.dur < from) return;
      const dur = Math.max(0.12, chord.dur * 0.92 - Math.max(0, from - chord.time));
      const t = startOf(Math.max(chord.time, from));
      chord.tones.forEach((midi, index) => {
        made.push(tone(context, graph.pad, t, midiHz(midi), dur, "sine", index === 0 ? 0.05 : 0.035));
      });
    });
    arrangement.melody.forEach((note) => {
      if (note.time + note.dur < from) return;
      const dur = Math.max(0.09, note.dur - Math.max(0, from - note.time));
      const t = startOf(Math.max(note.time, from));
      const midi = IntempoMusic.voiceMidi(note.midi, vocal);
      const osc = tone(context, graph.melody, t, midiHz(midi), dur, profile.type, profile.peak, profile.cutoff, profile.scoop);
      made.push(osc);
      if (vocal && vocal.tone === "powerful") {
        const lfo = context.createOscillator();
        const depth = context.createGain();
        lfo.frequency.value = 5.1;
        depth.gain.value = 7;
        lfo.connect(depth);
        depth.connect(osc.frequency);
        lfo.start(t);
        lfo.stop(t + dur + 0.05);
        made.push(lfo);
      }
    });
    return made;
  }
  function midiHz(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }
  function stop() {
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
    const graph = makeGraph(context, opt.layer || "all");
    analyser = graph.analyser;
    offset = from;
    duration = arrangement.duration;
    startedAt = context.currentTime + 0.06;
    nodes = schedule(context, graph, arrangement, opt.vocal, startedAt, from);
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
