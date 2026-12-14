import type { renderBass } from "@/lib/activity/bass";

// Resume on the click itself for mobile audio policies. Only the first play
// starts a worker. Seeking and replay reuse the same stereo buffer.
export function createPlayback(
  counts: number[],
  update: (seconds: number | null, playing: boolean) => void,
  unavailable: () => void
) {
  let context: AudioContext | undefined;
  let worker: Worker | undefined;
  let audio: Promise<AudioBuffer> | undefined;
  let source: AudioBufferSourceNode | undefined;
  let gain: GainNode;
  let frame = 0;
  let idle = 0;
  let position = 0;
  let epoch = 0;
  let playing = false;
  let revision = 0;

  function prepare(ctx: AudioContext) {
    const task = new Worker(new URL("./bass.worker.ts", import.meta.url), {
      type: "module",
    });
    worker = task;
    return new Promise<ReturnType<typeof renderBass>>((resolve, reject) => {
      task.onmessage = (event) => resolve(event.data);
      task.onerror = reject;
      task.postMessage(counts);
    })
      .finally(() => {
        task.terminate();
        worker = undefined;
      })
      .then(({ left, right, sampleRate }) => {
        const buffer = ctx.createBuffer(2, left.length, sampleRate);
        buffer.copyToChannel(left, 0);
        buffer.copyToChannel(right, 1);
        return buffer;
      })
      .catch((error: unknown) => {
        audio = undefined;
        throw error;
      });
  }

  function stopSource() {
    if (!source) {
      return;
    }
    cancelAnimationFrame(frame);
    const now = source.context.currentTime;
    source.onended = null;
    // Fade across seeks so an interrupted string doesn't click.
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(0, now, 0.003);
    source.stop(now + 0.019);
    source = undefined;
  }

  function pause(reset = false) {
    revision++;
    if (source) {
      position = source.context.currentTime - epoch;
    }
    stopSource();
    if (reset) {
      position = 0;
    }
    playing = false;
    update(reset ? null : position, false);
    window.clearTimeout(idle);
    idle = window.setTimeout(() => context?.suspend(), 1200);
  }

  function paint() {
    if (!source) {
      return;
    }
    update(source.context.currentTime - epoch, true);
    frame = requestAnimationFrame(paint);
  }

  function start(ctx: AudioContext, buffer: AudioBuffer) {
    stopSource();
    source = ctx.createBufferSource();
    source.buffer = buffer;
    gain = ctx.createGain();
    source.connect(gain).connect(ctx.destination);
    epoch = ctx.currentTime - position;
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.006);
    source.onended = () => pause(true);
    source.start(0, position);
    paint();
  }

  async function toggle() {
    if (playing) {
      return pause();
    }
    const request = ++revision;
    window.clearTimeout(idle);
    playing = true;
    update(position, true);
    try {
      context ??= new AudioContext();
      audio ??= prepare(context);
      const [buffer] = await Promise.all([audio, context.resume()]);
      if (request === revision) {
        start(context, buffer);
      }
    } catch {
      if (request !== revision) {
        return;
      }
      pause(true);
      context?.close();
      context = undefined;
      unavailable();
    }
  }

  return {
    toggle,
    pause,
    seek(seconds: number) {
      position = seconds;
      if (source?.buffer && context) {
        start(context, source.buffer);
      } else {
        update(position, playing);
      }
    },
    dispose() {
      revision++;
      window.clearTimeout(idle);
      stopSource();
      worker?.terminate();
      context?.close();
    },
  };
}
