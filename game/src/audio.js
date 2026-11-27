// LAST GOBBLE's plucked, brushed, and breathy sound cues.
const VOLUME = 0.45;

export function createAudio() {
  let ctx;
  let master;
  let noise;
  let muted = false;
  let queuedStart = false;
  let lastStep = -Infinity;
  let lastSeen = -Infinity;

  async function unlock() {
    try {
      if (!ctx) {
        const host = typeof window === 'undefined' ? globalThis : window;
        const Context = host.AudioContext || host.webkitAudioContext;
        if (!Context) return;
        const audio = new Context();
        const gain = audio.createGain();
        gain.gain.value = muted ? 0 : VOLUME;
        gain.connect(audio.destination);
        ctx = audio;
        master = gain;
      }
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') await ctx.resume();
      if (queuedStart && ctx.state === 'running') play('start');
    } catch {
      // Audio is optional, even if the browser refuses to open or resume it.
    } finally {
      queuedStart = false;
    }
  }

  function toggleMute() {
    muted = !muted;
    if (muted) queuedStart = false;
    if (master) {
      const at = ctx.currentTime;
      master.gain.cancelScheduledValues(at);
      master.gain.setTargetAtTime(muted ? 0 : VOLUME, at, 0.006);
    }
    return muted;
  }

  function voice(source, at, length, level, filter) {
    const amp = ctx.createGain();
    const end = at + length;
    source.connect(filter || amp);
    if (filter) filter.connect(amp);
    amp.connect(master);
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(level, at + Math.min(0.012, length * 0.16));
    amp.gain.exponentialRampToValueAtTime(0.0001, end);
    source.onended = () => {
      source.disconnect();
      if (filter) filter.disconnect();
      amp.disconnect();
    };
    source.start(at);
    source.stop(end);
  }

  function tone(at, hz, length, level, endHz = hz, type = 'triangle') {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(hz, at);
    if (endHz !== hz) osc.frequency.exponentialRampToValueAtTime(endHz, at + length * 0.5);
    voice(osc, at, length, level);
  }

  function rustle(at, hz, length, level, endHz = hz) {
    if (!noise) {
      noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.35), ctx.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    const brush = ctx.createBufferSource();
    brush.buffer = noise;
    brush.playbackRate.value = 0.95 + Math.random() * 0.1;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.8;
    filter.frequency.setValueAtTime(hz, at);
    if (endHz !== hz) filter.frequency.exponentialRampToValueAtTime(endHz, at + length);
    voice(brush, at, length, level, filter);
  }

  function pluck(at, hz, length, level) {
    tone(at, hz, length, level);
    tone(at, hz * 2.01, length * 0.44, level * 0.3, hz * 2, 'sine');
  }

  function play(name) {
    if (!ctx || muted) return;
    if (ctx.state !== 'running') {
      // Keep the opening cue if play('start') follows unlock() in the same input event.
      if (name === 'start' && ctx.state !== 'closed') queuedStart = true;
      return;
    }
    const at = ctx.currentTime + 0.004;
    switch (name) {
      case 'start':
        queuedStart = false;
        pluck(at, 147, 0.34, 0.21);
        pluck(at + 0.07, 220, 0.29, 0.17);
        pluck(at + 0.14, 294, 0.38, 0.15);
        break;
      case 'step': {
        if (at - lastStep < 0.12) return;
        lastStep = at;
        const variation = 0.9 + Math.random() * 0.2;
        tone(at, 116 * variation, 0.08, 0.09, 61, 'sine');
        rustle(at + 0.007, 1250 * variation, 0.1, 0.22, 590);
        break;
      }
      case 'dash':
        rustle(at, 1780, 0.22, 0.3, 480);
        tone(at + 0.018, 154, 0.15, 0.17, 65);
        break;
      case 'seen':
        if (at - lastSeen < 0.33) return;
        lastSeen = at;
        tone(at, 98, 0.19, 0.19, 68);
        tone(at + 0.125, 91, 0.16, 0.12, 62);
        rustle(at, 310, 0.12, 0.12);
        break;
      case 'chase':
        tone(at, 236, 0.17, 0.23, 109);
        rustle(at, 1080, 0.16, 0.28, 520);
        tone(at + 0.13, 193, 0.13, 0.15, 88);
        rustle(at + 0.13, 800, 0.13, 0.18, 470);
        break;
      case 'search':
        rustle(at, 700, 0.18, 0.15, 360);
        pluck(at + 0.045, 196, 0.14, 0.12);
        pluck(at + 0.19, 147, 0.24, 0.09);
        break;
      case 'hit':
        rustle(at, 940, 0.12, 0.2, 570);
        tone(at, 155, 0.24, 0.27, 420);
        tone(at + 0.045, 263, 0.2, 0.13, 622, 'sine');
        break;
      case 'escape':
        pluck(at, 147, 0.56, 0.21);
        pluck(at + 0.07, 220, 0.48, 0.16);
        pluck(at + 0.14, 370, 0.56, 0.15);
        pluck(at + 0.23, 440, 0.58, 0.13);
        break;
      case 'oven':
        tone(at, 105, 0.27, 0.2, 49);
        rustle(at, 480, 0.29, 0.26, 820);
        rustle(at + 0.035, 1380, 0.15, 0.12, 850);
        break;
      case 'knife':
        rustle(at, 2470, 0.1, 0.24, 1250);
        tone(at + 0.012, 694, 0.15, 0.1, 530, 'sine');
        tone(at + 0.015, 1093, 0.1, 0.045, 890, 'sine');
        break;
      case 'bonus':
        pluck(at, 370, 0.22, 0.18);
        pluck(at + 0.065, 587, 0.32, 0.15);
        break;
    }
  }

  return { unlock, toggleMute, play };
}
